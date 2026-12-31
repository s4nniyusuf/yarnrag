"""API request and response models that define and validate the data sent and returned."""

from typing import Annotated, Literal

from pydantic import BaseModel, Field, SecretStr, StringConstraints


class HistoryMessage(BaseModel):
    """An earlier chat message, used to understand follow-up questions."""

    role: Literal["user", "assistant"]
    content: Annotated[str, StringConstraints(max_length=10_000)]


class ChatRequest(BaseModel):
    """Chat request data that carries the user's message and the conversation so far."""

    message: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=1000)]
    history: list[HistoryMessage] = []


class Source(BaseModel):
    """Details of a discussion used to answer the user's message."""

    title: str | None = None
    category: str | None = None
    source: str | None = None
    link: str | None = None
    document_type: str | None = None


class ChatResponse(BaseModel):
    """Chat response data that carries the answer and the discussions it came from."""

    answer: str
    sources: list[Source]


class ApiKeyRequest(BaseModel):
    """API key request data that carries the user's chosen provider, model, and key."""

    provider: str
    model: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
    api_key: Annotated[SecretStr, Field(min_length=1, max_length=500)]


class Provider(BaseModel):
    """An AI provider the user can choose."""

    id: str
    label: str


class UserModelInfo(BaseModel):
    """The provider and model a user chose. The API key is never included."""

    provider: str
    model: str


class AccessResponse(BaseModel):
    """Access response data that shows the free questions left and whether the user's own key is in use."""

    free_limit: int
    free_remaining: int
    user_model: UserModelInfo | None
    key_expired: bool
    providers: list[Provider]
