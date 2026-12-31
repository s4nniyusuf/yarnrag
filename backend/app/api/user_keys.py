"""Bring your own key support that checks users' API keys and remembers them for a short time.

Keys are kept only in the server's memory. The browser gets a random session ID in a cookie, never the key.
"""

import logging
import secrets
import time
from contextlib import contextmanager
from dataclasses import dataclass, field
from importlib.util import find_spec
from threading import Lock

from fastapi import HTTPException, status
from langchain.chat_models import init_chat_model
from langchain_core.language_models import BaseChatModel
from sqlalchemy.exc import SQLAlchemyError

from app.rag.rag_chain import check_llm


logger = logging.getLogger(__name__)

SESSION_COOKIE = "yarnrag_session"
SESSION_SECONDS = 12 * 60 * 60

# Each provider's LangChain name, display name, and the package it needs.
PROVIDERS = {
    "openrouter": ("OpenRouter", "langchain_openrouter"),
    "openai": ("OpenAI", "langchain_openai"),
    "anthropic": ("Anthropic", "langchain_anthropic"),
    "google_genai": ("Google Gemini", "langchain_google_genai"),
    "groq": ("Groq", "langchain_groq"),
}

# Only providers whose package is installed are offered to users.
available_providers = {
    provider: label for provider, (label, package) in PROVIDERS.items() if find_spec(package)
}


@dataclass
class UserModel:
    """A user's chosen model, already set up with their API key."""

    provider: str
    model: str
    llm: BaseChatModel = field(repr=False)
    expires_at: float


user_models: dict[str, UserModel] = {}
user_models_lock = Lock()


@contextmanager
def user_key_errors():
    """Turn failures with a user's key into short, safe messages.

    Only the error's type and status are logged, because provider messages can contain part of the key.
    """
    try:
        yield
    except (HTTPException, SQLAlchemyError):
        raise
    except Exception as error:
        # Google keeps the status on the original error instead.
        code = getattr(error, "status_code", None) or getattr(error.__cause__, "code", None)
        logger.error("A request with a user's API key failed: %s (status %s)", type(error).__name__, code)

        if code == 401:
            status_code = status.HTTP_400_BAD_REQUEST
            detail = "The provider rejected your API key. Check that it is correct and active."
        elif code == 403:
            status_code = status.HTTP_400_BAD_REQUEST
            detail = "Your provider didn't allow this request. Check your account with them, and that your key can use this model."
        elif code in (402, 429):
            status_code = status.HTTP_429_TOO_MANY_REQUESTS
            detail = "Your API key has reached its credit or usage limit with the provider."
        elif code in (400, 404, 422):
            status_code = status.HTTP_400_BAD_REQUEST
            detail = "The provider couldn't accept this request. Check your API key and model name, and choose a model that supports tool calling."
        else:
            status_code = status.HTTP_502_BAD_GATEWAY
            detail = "Your AI provider couldn't complete the request. Please try again, or try another model."

        raise HTTPException(status_code=status_code, detail=detail) from None


def save_user_model(provider: str, model: str, api_key: str) -> str:
    """Check a user's API key and model with a small test request, then remember them.

    Returns:
        A new random session ID that identifies the user's saved model.
    """
    if provider not in available_providers:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This provider isn't supported. Please choose another.",
        )

    with user_key_errors():
        # Without retries, a provider problem is reported straight away.
        llm = init_chat_model(f"{provider}:{model}", api_key=api_key, max_retries=0)
        check_llm(llm)

    session_id = secrets.token_urlsafe(32)
    now = time.monotonic()
    with user_models_lock:
        for old_id in [key for key, saved in user_models.items() if saved.expires_at <= now]:
            del user_models[old_id]
        user_models[session_id] = UserModel(provider, model, llm, now + SESSION_SECONDS)

    return session_id


def get_user_model(session_id: str | None) -> UserModel | None:
    """Find a user's saved model, or None if there isn't one or it has expired."""
    with user_models_lock:
        saved = user_models.get(session_id)
    return saved if saved and saved.expires_at > time.monotonic() else None


def delete_user_model(session_id: str | None) -> None:
    """Forget a user's API key and model."""
    with user_models_lock:
        user_models.pop(session_id, None)
