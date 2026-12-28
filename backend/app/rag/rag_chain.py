"""RAG chain that finds relevant discussions and answers a question with their sources."""

from typing import Literal

from langchain_core.output_parsers import StrOutputParser
from pydantic import BaseModel

from app.rag.llm import llm
from app.rag.prompt import answer_prompt, route_prompt
from app.rag.retriever import retriever
from app.rag.utils import format_documents, get_sources


class Route(BaseModel):
    """The kind of message a user sent, used to decide whether to search the discussions."""

    kind: Literal["greeting", "off_topic", "nigeria"]


router = route_prompt | llm.with_structured_output(Route)
answer_chain = answer_prompt | llm | StrOutputParser()

# Tells the answer step which kind of message it is when no discussions are searched.
no_search_notes = {
    "greeting": "None searched. This message is a greeting or question about you.",
    "off_topic": "None searched. This message is a question unrelated to Nigeria.",
}


def answer_question(question: str) -> dict:
    """Answer a question and return the answer with the discussions it came from.

    Greetings and questions unrelated to Nigeria are answered without searching,
    so they come back with no sources.

    Args:
        question: The user's question.

    Returns:
        A dictionary with the answer text and a list of source details.
    """
    route = router.invoke({"question": question})

    if route and route.kind != "nigeria":
        answer = answer_chain.invoke({
            "context": no_search_notes[route.kind],
            "question": question,
        })
        return {"answer": answer, "sources": []}

    documents = retriever.invoke(question)
    answer = answer_chain.invoke({
        "context": format_documents(documents),
        "question": question,
    })

    return {"answer": answer, "sources": get_sources(documents)}
