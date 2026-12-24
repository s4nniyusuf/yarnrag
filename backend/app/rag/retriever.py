"""Multi-query retriever that searches stored chunks using several versions of a question."""

from langchain_classic.retrievers.multi_query import MultiQueryRetriever

from app.rag.config import TOP_K
from app.rag.llm import llm
from app.rag.prompt import query_prompt
from app.rag.vector_store import vector_store


base_retriever = vector_store.as_retriever(
    search_kwargs={"k": TOP_K}
)

retriever = MultiQueryRetriever.from_llm(
    retriever=base_retriever,
    llm=llm,
    prompt=query_prompt,
    include_original=True,
)
