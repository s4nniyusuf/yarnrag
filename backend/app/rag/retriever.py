"""RAG retrieval configuration that searches stored chunks by semantic similarity."""

from app.rag.vector_store import vector_store
from app.rag.config import TOP_K


retriever = vector_store.as_retriever(
    search_kwargs = {"k": TOP_K}
)

