# Ask page backend requirements

The Ask page is presentation-only until the backend supplies real contracts. The repository currently has placeholder directories under `backend/app` and `backend/rag`; the RAG flow exists in a notebook and returns answer text through `rag_chain.invoke()`. There is no FastAPI question endpoint, Pydantic API schema, streaming response, structured source response, visitor session, free-usage tracking, or API-key validation endpoint.

To connect this page without inventing client behavior, the backend needs to define:

- A question submission request and an authoritative accepted/success response.
- A response containing the generated answer and the retrieved sources it used. Source metadata available in the notebook includes title, category (currently stored under the misspelled key `catgrory`), source, link, document type, and chunk text; the API must define which fields it returns and their names.
- A server-side visitor identity/session policy and an authoritative usage snapshot that provides the remaining allowance. The backend must define when a question consumes an allowance. The frontend must never decrement it optimistically.
- The three-free-question rule and exhausted response, plus the BYOK handoff policy.
- API-key validation behavior for the separate API Key page.
- Error response formats and allowed frontend origins for CORS.

The notebook uses an `invoke()` chain and does not expose streaming. The frontend therefore does not render a streaming state. If streaming is added later, the backend must specify its transport and event format first.
