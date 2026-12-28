"""API request and response models that define and validate the data sent and returned."""

from typing import Annotated, Literal

from pydantic import BaseModel, StringConstraints


class HistoryMessage(BaseModel):
    """An earlier chat message, used to understand follow-up questions."""

    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    """Chat request data that carries the user's message and the conversation so far."""

    message: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2)]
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
