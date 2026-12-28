# Ask page backend requirements

The Ask page posts a question to `POST /chat` as `{ "message": string, "history": { "role": "user" | "assistant", "content": string }[] }`, where `history` holds up to the last 6 chat messages so follow-up questions can be understood. The endpoint runs the RAG chain and returns `{ "answer": string, "sources": Source[] }`, where each source has `title`, `category`, `source`, `link` and `document_type`. The page shows the answer and links to its sources.

To complete the product flow, the backend still needs to define:

- A server-side visitor identity/session policy and an authoritative usage snapshot that provides the remaining allowance. The backend must define when a question consumes an allowance. The frontend must never decrement it optimistically.
- The three-free-question rule and exhausted response, plus the BYOK handoff policy.
- API-key validation behavior for the separate API Key page.
- Error response formats and allowed frontend origins for CORS.

The chain uses `invoke()` and does not expose streaming. The frontend therefore does not render a streaming state. If streaming is added later, the backend must specify its transport and event format first.
