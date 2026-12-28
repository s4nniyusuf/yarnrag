"""The main YarnRAG web app, which sets up the server and the routes people can call."""

import logging
import os
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from openrouter.errors import (
    OpenRouterError,
    PaymentRequiredResponseError,
    TooManyRequestsResponseError,
)
from sqlalchemy.exc import SQLAlchemyError

from app.api.schemas import ChatRequest, ChatResponse
from app.logging_config import setup_logging
from app.rag.rag_chain import answer_question


load_dotenv()


allow_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ALLOW_ORIGIN", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]


# setup logging
setup_logging()
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifecycle handler that logs server startup and shutdown."""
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
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health", status_code=status.HTTP_200_OK)
async def health():
    """Health endpoint that confirms the API is running."""
    return {"message": "ok"}


@app.post("/chat", response_model=ChatResponse, status_code=status.HTTP_200_OK)
def chat(request: ChatRequest):
    """Chat endpoint that answers a user's message using the stored discussions.

    Args:
        request: Request model containing the user's message and the conversation so far.
    """
    logger.info("Answering chat message")
    history = [message.model_dump() for message in request.history]

    # Failures are logged in full here and sent to the user as a short, safe message.
    try:
        return answer_question(request.message, history)
    except (TooManyRequestsResponseError, PaymentRequiredResponseError):
        logger.exception("The AI service usage limit was reached")
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="YarnRAG has hit its usage limit for now. Please try again later.",
        )
    except (OpenRouterError, httpx.HTTPError):
        logger.exception("The AI service failed")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The AI service is having trouble right now. Please try again shortly.",
        )
    except SQLAlchemyError:
        logger.exception("The database failed")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="YarnRAG can't reach its database right now. Please try again shortly.",
        )
    except Exception:
        logger.exception("Answering the chat message failed")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Something went wrong while answering. Please try again.",
        )