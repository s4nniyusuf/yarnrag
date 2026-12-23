"""Vector store configuration that saves document chunks and searches by meaning."""

from langchain_postgres import PGVector

from app.rag.embeddings import embeddings
from app.rag.config import collection_name, DATABASE_URL


vector_store = PGVector(
    embeddings=embeddings,
    collection_name=collection_name,
    connection=DATABASE_URL,
    use_jsonb=True
)
