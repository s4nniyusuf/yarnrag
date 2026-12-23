"""API request models that define and validate incoming data."""

from pydantic import BaseModel


class ChatRequest(BaseModel):
    """Chat request data that carries the user's message."""

    message: str
