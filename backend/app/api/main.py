import os
from pathlib import Path

from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from .schemas import ChatRequest


load_dotenv(Path(__file__).resolve().parents[3] / ".env")
allow_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ALLOW_ORIGIN", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]


app = FastAPI(
    title="YarnRAG API",
    description="YarnRAG API - A Retrieval-Augmented Generation API built on Nigerian online discussions from Nairaland.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.get("/health", status_code=status.HTTP_200_OK)
async def health():
    return {"message": "ok"}


@app.post("/chat", status_code=status.HTTP_200_OK)
async def chat(question: ChatRequest):
    return {"message": "App building in progress"}
