"""RAG settings that configure the database, embedding model, and collection."""

import os

from dotenv import load_dotenv


load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
embedding_model = "baai/bge-m3"
collection_name = "yarnrag_bge_m3"

TOP_K = 5
HISTORY_LIMIT = 6

LLM_MODEL_NAME = "openrouter:anthropic/claude-haiku-5.5"
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")