"""The main YarnRAG web app, which sets up the server and the routes people can call."""

import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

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
    return answer_question(request.message, history)
