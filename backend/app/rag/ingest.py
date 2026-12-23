"""Split cleaned threads into text chunks and save them as JSONL."""

import json
from pathlib import Path

from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter


cleaned_threads_path = Path(__file__).resolve().parents[2] / "data" / "cleaned_data" / "cleaned_threads.json"
chunks_dir = Path(__file__).resolve().parents[2] / "data" / "chunks"


def load_cleaned_threads():
    """Load cleaned thread records from the JSON dataset."""
    with open(cleaned_threads_path, "r", encoding="utf-8") as file:
        cleaned_threads = json.load(file)

    return cleaned_threads


def convert_to_langchain_docs(cleaned_threads):
    """Convert cleaned thread records into LangChain documents."""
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
    """Split documents into overlapping text chunks."""
    splitter = RecursiveCharacterTextSplitter.from_tiktoken_encoder(
        chunk_size=1000,
        chunk_overlap=500,
        strip_whitespace=True
    )

    chunks = splitter.split_documents(documents)

    return chunks


def convert_chunks_to_dictionary(chunks):
    """Convert LangChain chunks into JSON-serializable dictionaries."""

    return  [
                {
                    "id": i,
                    "content": chunk.page_content,
                    "metadata": chunk.metadata
                }
                for i, chunk in enumerate(chunks)
            ]


def save_chunks(chunk_dicts):
    """Write chunk dictionaries to the JSONL output file."""
    chunks_dir.mkdir(parents=True, exist_ok=True)
    chunks_path = chunks_dir / "chunks.jsonl"

    with open(chunks_path, "w", encoding="utf-8") as file:
        for chunk_dict in chunk_dicts:
            file.write(json.dumps(chunk_dict, ensure_ascii=False) + "\n")
    
    print(f"Saved {len(chunk_dicts)} chunks to {chunks_path}")


def main():
    """Run the full thread loading, chunking, and saving pipeline."""
    cleaned_threads = load_cleaned_threads()
    documents = convert_to_langchain_docs(cleaned_threads)
    chunks = chunk_docs(documents)
    chunk_dicts = convert_chunks_to_dictionary(chunks)
    save_chunks(chunk_dicts)
    

if __name__ == "__main__":
    main()
