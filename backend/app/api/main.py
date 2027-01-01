"""The main YarnRAG web app, which sets up the server and the routes people can call."""

import logging
import os
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI, HTTPException, Request, Response, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from openrouter.errors import (
    OpenRouterError,
    PaymentRequiredResponseError,
    TooManyRequestsResponseError,
    UnauthorizedResponseError,
)
from sqlalchemy.exc import SQLAlchemyError

from app.api.schemas import AccessResponse, ApiKeyRequest, ChatRequest, ChatResponse
from app.api.trials import (
    FREE_QUESTION_LIMIT,
    count_remaining,
    free_question,
    get_visitor,
)
from app.api.user_keys import (
    SESSION_COOKIE,
    SESSION_SECONDS,
    available_providers,
    delete_user_model,
    get_user_model,
    save_user_model,
    user_key_errors,
)
from app.api.database import Base, engine
from app.logging_config import setup_logging
from app.rag.llm import default_llm
from app.rag.rag_chain import answer_question


load_dotenv()


# Only needed on your own computer. Online, vercel.json makes the frontend and backend look like one site.
allow_origins = ["http://localhost:5173", "http://127.0.0.1:5173"]

# Cookies are only sent over HTTPS (or localhost), and only with requests from YarnRAG's own site.
cookie_settings = {
    "httponly": True,
    "secure": True,
    "samesite": "lax",
}


# setup logging
setup_logging()
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifecycle handler that logs server startup and shutdown."""
    Base.metadata.create_all(engine)
    logger.info("Hi from YarnRAG")
    yield
    logger.info("Application close")


app = FastAPI(
    title="YarnRAG API",
    description="YarnRAG API - A Retrieval-Augmented Generation API built on Nigerian online discussions from Nairaland.",
    version="0.1.0",
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"],
)


PROXY_SECRET = os.getenv("PROXY_SECRET")


@app.middleware("http")
async def only_allow_vercel(request: Request, call_next):
    """Refuse requests that skip Vercel, because they can fake their IP address."""
    sent_secret = request.headers.get("x-proxy-secret")
    is_health_check = request.url.path == "/health"

    if PROXY_SECRET and not is_health_check and sent_secret != PROXY_SECRET:
        return JSONResponse(
            status_code=status.HTTP_403_FORBIDDEN,
            content={"detail": "Please use YarnRAG through its website."},
        )

    return await call_next(request)


@app.exception_handler(RequestValidationError)
async def invalid_request(request: Request, error: RequestValidationError):
    """Explain what was wrong with a request without repeating what was sent, which may include an API key."""
    details = [{key: item[key] for key in ("type", "loc", "msg")} for item in error.errors()]
    return JSONResponse(status_code=status.HTTP_422_UNPROCESSABLE_CONTENT, content={"detail": details})


@app.exception_handler(SQLAlchemyError)
async def database_failed(request: Request, error: SQLAlchemyError):
    """Log a database failure in full and send the user a short, safe message."""
    logger.error("The database failed", exc_info=error)
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={"detail": "YarnRAG can't reach its database right now. Please try again shortly."},
    )


@app.get("/health", status_code=status.HTTP_200_OK)
async def health():
    """Health endpoint that confirms the API is running."""
    return {"message": "ok"}


def describe_access(request: Request, session_id: str | None) -> dict:
    """Describe the visitor's free questions and saved model, without their API key."""
    user_model = get_user_model(session_id)
    return {
        "free_limit": FREE_QUESTION_LIMIT,
        "free_remaining": count_remaining(get_visitor(request.client.host)),
        "user_model": user_model and {"provider": user_model.provider, "model": user_model.model},
        "key_expired": session_id is not None and user_model is None,
        "providers": [{"id": id, "label": label} for id, label in available_providers.items()],
    }


@app.get("/access", response_model=AccessResponse, status_code=status.HTTP_200_OK)
def get_access(request: Request):
    """Access endpoint that shows the free questions left and the user's chosen model."""
    return describe_access(request, request.cookies.get(SESSION_COOKIE))


@app.put("/api-key", response_model=AccessResponse, status_code=status.HTTP_200_OK)
def save_api_key(key_request: ApiKeyRequest, request: Request, response: Response):
    """API key endpoint that checks a user's key and uses it for their next questions.

    Args:
        key_request: Request model containing the chosen provider, model, and API key.
    """
    session_id = save_user_model(
        key_request.provider, key_request.model, key_request.api_key.get_secret_value()
    )
    delete_user_model(request.cookies.get(SESSION_COOKIE))
    response.set_cookie(SESSION_COOKIE, session_id, max_age=SESSION_SECONDS, **cookie_settings)
    return describe_access(request, session_id)


@app.delete("/api-key", response_model=AccessResponse, status_code=status.HTTP_200_OK)
def delete_api_key(request: Request, response: Response):
    """API key endpoint that forgets the user's key."""
    delete_user_model(request.cookies.get(SESSION_COOKIE))
    response.delete_cookie(SESSION_COOKIE, **cookie_settings)
    return describe_access(request, None)


@app.post("/chat", response_model=ChatResponse, status_code=status.HTTP_200_OK)
def chat(chat_request: ChatRequest, request: Request):
    """Chat endpoint that answers a user's message using the stored discussions.

    Uses the user's own API key if they added one, or one of their free questions if not.

    Args:
        chat_request: Request model containing the user's message and the conversation so far.
    """
    logger.info("Answering chat message")
    history = [message.model_dump() for message in chat_request.history]

    session_id = request.cookies.get(SESSION_COOKIE)
    user_model = get_user_model(session_id)
    if session_id and not user_model:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Your API key session has ended. Please add your key again.",
        )

    # Failures are logged in full here and sent to the user as a short, safe message.
    try:
        if user_model:
            with user_key_errors():
                return answer_question(chat_request.message, user_model.llm, history)

        with free_question(get_visitor(request.client.host)):
            return answer_question(chat_request.message, default_llm, history)
    except (HTTPException, SQLAlchemyError):
        # These get their safe message elsewhere.
        raise
    except (PaymentRequiredResponseError, UnauthorizedResponseError):
        logger.exception("YarnRAG's OpenRouter key has expired or run out of credit")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Free questions aren't available right now. Add your own API key to continue.",
        )
    except TooManyRequestsResponseError:
        logger.exception("The AI service is receiving too many requests")
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="YarnRAG is busy right now. Please try again in a minute.",
        )
    except (OpenRouterError, httpx.HTTPError):
        logger.exception("The AI service failed")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The AI service is having trouble right now. Please try again shortly.",
        )
    except Exception:
        logger.exception("Answering the chat message failed")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Something went wrong while answering. Please try again.",
        )