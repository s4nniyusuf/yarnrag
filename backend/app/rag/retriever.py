"""RAG retrieval configuration that searches stored chunks by semantic similarity."""

from app.rag.vector_store import vector_store


retriever = vector_store.as_retriever(
    search_kwargs = {"k": 5}
)
