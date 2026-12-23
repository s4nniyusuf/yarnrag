"""Embedding configuration"""

from langchain_huggingface import HuggingFaceEmbeddings

from app.rag.config import embedding_model


embeddings = HuggingFaceEmbeddings(
    model_name=embedding_model,
    encode_kwargs={"normalize_embeddings": True},
)
