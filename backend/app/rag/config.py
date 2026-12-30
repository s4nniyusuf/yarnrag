"""RAG settings that configure the database, embedding model, and collection."""

import os

from dotenv import load_dotenv


load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
embedding_model = "BAAI/bge-small-en-v1.5"
collection_name = "yarnrag_documents"

TOP_K = 5
HISTORY_LIMIT = 6

LLM_MODEL_NAME = "openrouter:nvidia/nemotron-3.5-super-vl:free"
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")