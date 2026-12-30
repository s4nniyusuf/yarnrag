"""Language model configuration that writes search questions and final answers."""

from langchain.chat_models import init_chat_model

from app.rag.config import LLM_MODEL_NAME


# YarnRAG's own model, used for free questions. Its key is read from OPENROUTER_API_KEY.
default_llm = init_chat_model(LLM_MODEL_NAME, temperature=0)
