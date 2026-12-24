"""RAG chain that finds relevant discussions and answers a question with their sources."""

from langchain_core.output_parsers import StrOutputParser

from app.rag.llm import llm
from app.rag.prompt import answer_prompt
from app.rag.retriever import retriever
from app.rag.utils import format_documents, get_sources


answer_chain = answer_prompt | llm | StrOutputParser()


def answer_question(question: str) -> dict:
    """Answer a question and return the answer with the discussions it came from.

    Args:
        question: The user's question.

    Returns:
        A dictionary with the answer text and a list of source details.
    """
    documents = retriever.invoke(question)
    answer = answer_chain.invoke({
        "context": format_documents(documents),
        "question": question,
    })

    return {"answer": answer, "sources": get_sources(documents)}
