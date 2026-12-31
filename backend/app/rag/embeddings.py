"""Embedding configuration"""

import logging

from fastapi import HTTPException, status
from langchain_openai import OpenAIEmbeddings

from app.rag.config import OPENROUTER_API_KEY, embedding_model


logger = logging.getLogger(__name__)


class QuestionEmbeddings(OpenAIEmbeddings):
    """Embeddings that send a short, safe message when a question can't be embedded."""

    def embed_query(self, text: str, **kwargs) -> list[float]:
        """Turn a question into a vector for searching."""
        try:
            return super().embed_query(text, **kwargs)
        except Exception as error:
            logger.exception("Embedding the question failed")
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="YarnRAG can't search its discussions right now. Please try again later.",
            ) from error


embeddings = QuestionEmbeddings(
    model=embedding_model,
    api_key=OPENROUTER_API_KEY,
    base_url="https://openrouter.ai/api/v1",
    check_embedding_ctx_length=False,
)