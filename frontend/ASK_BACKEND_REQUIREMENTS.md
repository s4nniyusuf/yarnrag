# Ask page backend requirements

The Ask page posts a question to `POST /chat` as `{ "message": string, "history": { "role": "user" | "assistant", "content": string }[] }`, where `history` holds up to the last 6 chat messages so follow-up questions can be understood. The endpoint runs the RAG chain and returns `{ "answer": string, "sources": Source[] }`, where each source has `title`, `category`, `source`, `link` and `document_type`. The page shows the answer and links to its sources.

Requests include a session cookie, so `fetch` must use `credentials: "include"`.

- `GET /access` returns `{ free_limit, free_remaining, user_model, key_expired, providers }`. The backend keeps the count; the frontend only displays it.
- `PUT /api-key` takes `{ provider, model, api_key }`, tests the key with one small request, and returns the same data as `GET /access`. The key itself is never returned.
- `DELETE /api-key` forgets the key.
- `POST /chat` uses the visitor's own key if they added one. Otherwise it uses one of 3 free questions, and gives it back if answering fails. It returns `403` when none are left and `401` when a saved key's session has ended.
- Errors return `{ "detail": string }` with a message that is safe to show. Invalid input returns `422`.

The chain uses `invoke()` and does not expose streaming. The frontend therefore does not render a streaming state. If streaming is added later, the backend must specify its transport and event format first.
