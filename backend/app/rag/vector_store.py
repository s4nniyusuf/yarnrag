"""Vector store configuration that saves document chunks and searches by meaning."""

from langchain_postgres import PGVector

from app.api.database import engine
from app.rag.config import collection_name
from app.rag.embeddings import embeddings


vector_store = PGVector(
    embeddings=embeddings,
    collection_name=collection_name,
    connection=engine,
    use_jsonb=True
)