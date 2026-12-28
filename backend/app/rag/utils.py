"""Helper functions that prepare retrieved chunks for the RAG chain."""

from langchain_core.documents import Document


def format_documents(documents: list[Document]) -> str:
    """Turn retrieved chunks and their details into text the language model can read."""
    return "\n\n---\n\n".join(
        f"Title: {document.metadata.get('title')}\n"
        f"Category: {document.metadata.get('category')}\n"
        f"Source: {document.metadata.get('source')}\n"
        f"Link: {document.metadata.get('link')}\n"
        f"Content: {document.page_content}"
        for document in documents
    )


def get_sources(documents: list[Document]) -> list[dict]:
    """Collect the details of each discussion used, listing each link only once."""
    sources = {}

    for document in documents:
        link = document.metadata.get("link")
        if link not in sources:
            sources[link] = document.metadata

    return list(sources.values())


def format_history(history: list[dict]) -> str:
    """Turn earlier chat messages into text the language model can read."""
    if not history:
        return "None"

    speakers = {"user": "User", "assistant": "YarnRAG"}
    return "\n".join(
        f"{speakers.get(message['role'], message['role'])}: {message['content']}"
        for message in history
    )