"""Thread ingestion utilities that turn cleaned records into stored vector chunks."""

import json
import uuid
from pathlib import Path

from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.rag.config import collection_name
from app.rag.vector_store import vector_store

cleaned_threads_path = Path(__file__).resolve().parents[3] / "data" / "cleaned_data" / "cleaned_threads.json"


def load_cleaned_threads():
    """Load the cleaned thread records used as input to ingestion."""
    with open(cleaned_threads_path, "r", encoding="utf-8") as file:
        cleaned_threads = json.load(file)

    return cleaned_threads


def convert_to_langchain_docs(cleaned_threads):
    """Convert cleaned thread records into documents with searchable metadata."""
    documents = [
              Document(
                  page_content=thread["main_content"],
                  metadata={
                            "source": thread["source"],
                            "title": thread["title"],
                            "category": thread["category"],
                            "link": thread["link"],
                            "document_type": thread["document_type"]
                            }
                  )
              for thread in cleaned_threads
            ]

    return documents


def chunk_docs(documents):
    """Split documents into overlapping chunks for retrieval."""
    splitter = RecursiveCharacterTextSplitter.from_tiktoken_encoder(
        chunk_size=1000,
        chunk_overlap=200,
        strip_whitespace=True
    )

    chunks = splitter.split_documents(documents)

    return chunks


def ingest(chunks):
    """Store text chunks in the vector store with stable IDs."""
    chunk_ids = [
        str(
            uuid.uuid5(
                uuid.NAMESPACE_URL,
                f"{collection_name}:{chunk.metadata.get("link", "unknown")}:{i}"
            )
        )
        for i, chunk in enumerate(chunks)
    ]

    vector_store.add_documents(documents=chunks, ids=chunk_ids)


def main():
    """Run the thread loading, conversion, chunking, and storage pipeline."""
    cleaned_threads = load_cleaned_threads()
    documents = convert_to_langchain_docs(cleaned_threads)
    chunks = chunk_docs(documents)
    ingest(chunks)
    print(f"Successfully saved {len(chunks)} to database")

if __name__ == "__main__":
    main()