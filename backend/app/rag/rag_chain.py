"""RAG chain that finds relevant discussions and answers a question with their sources."""

import logging
from typing import Literal

from langchain_core.language_models import BaseChatModel
from langchain_core.output_parsers import StrOutputParser
from pydantic import BaseModel, Field

from app.rag.config import HISTORY_LIMIT
from app.rag.prompt import answer_prompt, route_prompt
from app.rag.retriever import create_retriever
from app.rag.utils import format_documents, format_history, get_sources


logger = logging.getLogger(__name__)


class Route(BaseModel):
    """The kind of message a user sent and a standalone version of it, used to decide what to search."""

    kind: Literal["greeting", "off_topic", "nigeria"]
    standalone_question: str = Field(
        description="The message rewritten so it makes sense without the conversation."
    )


# Tells the answer step which kind of message it is when no discussions are searched.
no_search_notes = {
    "greeting": "None searched. This message is a greeting or question about you.",
    "off_topic": "None searched. This message is a question unrelated to Nigerian discussions.",
}


def create_router(llm: BaseChatModel):
    """Set up the step that sorts messages and rewrites follow-up questions."""
    return route_prompt | llm.with_structured_output(Route)


def check_llm(llm: BaseChatModel) -> None:
    """Send a small test message to confirm a model and its API key work with YarnRAG."""
    router = create_router(llm)
    router.invoke({"question": "Hello", "history": "None"})


def answer_question(question: str, llm: BaseChatModel, history: list[dict] | None = None) -> dict:
    """Answer a question and return the answer with the discussions it came from.

    Follow-up questions are rewritten using the conversation so far before searching.
    Greetings and questions unrelated to Nigeria are answered without searching,
    so they come back with no sources.

    Args:
        question: The user's question.
        llm: The language model that answers the question.
        history: Earlier messages in the chat, each with a role and content.

    Returns:
        A dictionary with the answer text and a list of source details.
    """
    router = create_router(llm)
    answer_chain = answer_prompt | llm | StrOutputParser()

    recent_history = format_history((history or [])[-HISTORY_LIMIT:])
    
    route = router.invoke({"question": question, "history": recent_history})

    if route and route.kind != "nigeria":
        logger.info("Answering without search: %s", route.kind)
        answer = answer_chain.invoke({
            "context": no_search_notes[route.kind],
            "history": recent_history,
            "question": question,
        })
        return {"answer": answer, "sources": []}

    # Search with the rewritten question for follow-ups; use the original if the router gave nothing back.
    search_question = route.standalone_question if route else question
    logger.info("Searching with: %s", search_question)

    retriever = create_retriever(llm)
    documents = retriever.invoke(search_question)

    answer = answer_chain.invoke({
        "context": format_documents(documents),
        "history": recent_history,
        "question": question,
    })
    sources = get_sources(documents)

    return {"answer": answer, "sources": sources}
