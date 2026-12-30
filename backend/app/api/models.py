"""Database tables that store the app's own data."""

from sqlalchemy import Text
from sqlalchemy.orm import Mapped, mapped_column

from app.api.database import Base


class FreeQuestionUsage(Base):
    """How many free questions each visitor has used."""

    __tablename__ = "free_question_usage"

    visitor: Mapped[str] = mapped_column(Text, primary_key=True)
    used: Mapped[int]
