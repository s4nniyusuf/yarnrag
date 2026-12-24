"""Language model configuration that writes search questions and final answers."""

from langchain_openrouter import ChatOpenRouter

from app.rag.config import llm_model


llm = ChatOpenRouter(
    model=llm_model,
    temperature=0,
)
