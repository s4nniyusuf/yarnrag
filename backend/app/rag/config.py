"""RAG settings that configure the database, embedding model, and collection."""

import os

from dotenv import load_dotenv


load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
embedding_model = "BAAI/bge-small-en-v1.5"
collection_name = "yarnrag_documents"

TOP_K = 5

LLM_MODEL_NAME = "nvidia/nemotron-3-ultra-550b-a55b:free"
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
llm_model = os.getenv("LLM_MODEL", "openai/gpt-4o-mini")
