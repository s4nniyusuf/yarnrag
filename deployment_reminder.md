# Deployment reminder

Things to check before putting YarnRAG online.

## Decide first
- [ ] **Backend host:** it must be one always-on process, because users' API keys are kept in memory and are lost when it restarts.
- [ ] **Web addresses:** using your own domain for both is best, such as `yarnrag.com` (frontend) and `api.yarnrag.com` (backend). Otherwise Safari and some other browsers will block the cookie, and saved API keys won't work.

## Backend settings
- [ ] `DATABASE_URL`: a hosted PostgreSQL database with the pgvector extension.
- [ ] `OPENROUTER_API_KEY`: the key used to answer free questions.
- [ ] `CORS_ALLOW_ORIGIN`: the exact frontend address, with no `/` at the end. Example: `https://your-app.vercel.app`
- [ ] `COOKIE_SAMESITE`: `none` if the frontend stays on a `vercel.app` address. Keep `lax` if both use the same domain, as in the example above.
- [ ] `FORWARDED_ALLOW_IPS`: the address of the host's proxy. Without it, all visitors may share the same 3 free questions. Avoid `*` unless visitors can only reach the backend through the proxy, or they could fake their address.
- [ ] Use HTTPS, or browsers will refuse the cookie.
- [ ] Load the discussions into the hosted database, from the `backend` folder:

  ```sh
  uv run python -m app.rag.ingest
  ```

## Frontend settings (Vercel)
- [ ] Set the **Root Directory** to `frontend`.
- [ ] `VITE_API_BASE_URL`: the backend's HTTPS address. Redeploy after changing it.
- [ ] Create `frontend/vercel.json`, so refreshing `/api-key` doesn't show a 404:

  ```json
  {
    "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
  }
  ```

## Check once it is online
- [ ] Ask 3 free questions. The 4th should ask for an API key.
- [ ] Open the site on a different network. It should have its own 3 questions.
- [ ] Add an API key, ask a question, then remove the key. Try this in Safari too.
- [ ] Refresh the `/api-key` and `/limits-about` pages.

## Consider before sharing it widely
- [ ] Limit the length of messages, so one question can't use too much of your key.
- [ ] Limit how often someone can submit an API key to be checked.
