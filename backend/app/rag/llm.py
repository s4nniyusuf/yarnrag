"""Language model configuration that writes search questions and final answers."""

from langchain_openrouter import ChatOpenRouter

from app.rag.config import LLM_MODEL_NAME


llm = ChatOpenRouter(
    model=LLM_MODEL_NAME,
    temperature=0,
)
