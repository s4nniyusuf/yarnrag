"""RAG settings that configure the database, embedding model, and collection."""

import os

from dotenv import load_dotenv


load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
embedding_model = "BAAI/bge-small-en-v1.5"
collection_name = "yarnrag_documents"
TOP_K = 5