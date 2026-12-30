"""Multi-query retriever that searches stored chunks using several versions of a question."""

from langchain_classic.retrievers.multi_query import MultiQueryRetriever
from langchain_core.language_models import BaseChatModel

from app.rag.config import TOP_K
from app.rag.prompt import query_prompt
from app.rag.vector_store import vector_store


base_retriever = vector_store.as_retriever(
    search_kwargs={"k": TOP_K}
)


def create_retriever(llm: BaseChatModel) -> MultiQueryRetriever:
    """Set up a retriever that uses the given model to reword questions."""
    return MultiQueryRetriever.from_llm(
        retriever=base_retriever,
        llm=llm,
        prompt=query_prompt,
        include_original=True,
    )
