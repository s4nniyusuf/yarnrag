# YarnRAG
Last year, i came across [`Llama3-8b-Naija_v1`](https://github.com/saheedniyi02/Llama3-8b-Naija_v1), a project that finetuned Llama3 model on Nairaland dataset producing a model that responded like a Nigerian with the funny humour and banter in its response. 

When i started exploring RAG, i wanted to experiment and see if it could capture some of that same conversational flavour.

Then i built YarnRAG,

a RAG app built on scraped nigerian online discussions on Nairaland, designed to answer questions with responses that reflect the viewpoints, humour, and lived experiences expressed in those conversations. 

![The YarnRAG Ask page](assets/ask-page.png)

![LangChain](https://img.shields.io/badge/LangChain-1C3C3C?style=for-the-badge&logo=langchain&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
[![How to run it](https://img.shields.io/badge/How_to_run_it-2088FF?style=for-the-badge&logo=readthedocs&logoColor=white)](#how-to-run-it-locally)
[![Live link](https://img.shields.io/badge/Live_link-008751?style=for-the-badge&logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIj48cGF0aCBkPSJNMTAgMTNhNSA1IDAgMCAwIDcuNS41bDMtM2E1IDUgMCAwIDAtNy03TDExLjggNS4yTTE0IDExYTUgNSAwIDAgMC03LjUtLjVsLTMgM2E1IDUgMCAwIDAgNyA3bDEuNy0xLjciLz48L3N2Zz4%3D)](https://yarnrag.vercel.app)


## Architecture

### App

![YarnRAG app architecture: a visitor's question goes from the web app through the access gate to the answer engine, which uses PostgreSQL and an AI provider](assets/app-diagram.png)

### RAG pipeline

![YarnRAG RAG pipeline: Nairaland threads are scraped, cleaned and stored as vectors, then searched to answer live questions](assets/rag-diagram.png)


## Tech Stack

- **Scraping:** Python, Requests, Beautiful Soup (HTML parser)
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Lucide React, React Router
- **Backend:** Python, FastAPI
- **Database:** PostgreSQL with pgvector (vector store for embeddings)
- **RAG:** LangChain (PGVector), OpenRouter (Claude Haiku 5.5, bge-m3), tiktoken


## Data coverage

I scraped 10 pages each from Nairaland’s Politics, Education, Sports, Jokes, Romance and Tech categories.

After cleaning and the first embedding with BAAI/bge-small-en-v1.5, which took hours on my computer, I narrowed the dataset to 600 discussions, 100 from each category. Later, I used an online embedding model, which made it possible to use more, so I now keep every thread with 3 or more comments.

So YarnRAG has 2,784 discussions to work with.


## Scraping

**Requirements:** Python 3.12 or later and `uv`.

### 1. Discover thread links

```bash
cd scrapers
uv sync
uv run python -m discover_threads
```

This visits the configured category pages and saves discovered links to [`data/raw_data/thread_links.csv`](data/raw_data/thread_links.csv)

Categories and page counts are configured near the top of [`scrapers/discover_threads.py`](scrapers/discover_threads.py).

### 2. Scrape thread posts and comments

```bash
uv run python -m scrape_threads
```

This reads [`data/raw_data/thread_links.csv`](data/raw_data/thread_links.csv) and appends one JSON object per successfully scraped thread to [`data/raw_data/thread_data.jsonl`](data/raw_data/thread_data.jsonl)


## Cleaning

[`notebooks/threads_cleaning.ipynb`](notebooks/threads_cleaning.ipynb) prepares the scraped threads for RAG. It:
- removes spam, very short text and duplicate comments
- replaces links, emails, phone numbers and @usernames with placeholders
- skips repeated threads and keeps only those with 3 or more comments

The result is [`data/cleaned_data/cleaned_threads.json`](data/cleaned_data/cleaned_threads.json). The notebook was made for Google Colab, so change its file path before running it.


## RAG

**Preparing the data:** [`ingest.py`](backend/app/rag/ingest.py) splits the cleaned threads into chunks of up to 1,000 tokens with a 200-token overlap, then stores them as vectors in PostgreSQL using pgvector.

**Answering a question:** [`rag_chain.py`](backend/app/rag/rag_chain.py) does this in four steps:
1. **Sort** the message as a greeting, off-topic, or about Nigeria. Only questions about Nigeria are searched.
2. **Rewrite** follow-up questions so they make sense on their own.
3. **Search** with the question and 2 reworded versions of it, getting up to 5 chunks for each.
4. **Answer** using the discussions found, and list them as sources.

**Embedding model:** BAAI/bge-m3 through OpenRouter. I started with BAAI/bge-small-en-v1.5 on my computer because it was faster on my CPU, then switched because bge-m3 is multilingual, reads longer chunks, and keeps the backend light enough for cheap hosting.

**Why Claude Haiku 5.5?** I tested a few models, including DeepSeek, Gemma and Nemotron, and their responses were quite different. Haiku sounded the most Nigerian. It costs a bit more than DeepSeek and Gemma, but the answers were worth it.

Settings are in [`config.py`](backend/app/rag/config.py).


## Frontend
AI-Assisted coding guided by clear and structured prompts helped got it done


## Backend

<details>
<summary><b>How API keys work in YarnRAG</b></summary>

<br>

**Free questions (database)**

There's a table, [`FreeQuestionUsage`](backend/app/api/models.py). The user's IP is saved as `visitor`, and `used` counts how many free questions they've used. The limit is 3.

**API key (server memory)**

There's a [`user_models`](backend/app/api/user_keys.py) dict in the server's memory. It holds each user's provider, model name, and `llm`, the ready-to-use chat model with their API key inside. The key arrives as a `SecretStr` and is tested before it's saved.

Users can use a key from OpenRouter, OpenAI, Anthropic, Google Gemini or Groq.

It works for 12 hours, then expires. It isn't deleted at that moment. It's removed when:
- anyone saves a key after it has expired
- the user removes or replaces their key
- the server restarts

**Session ID (links the browser to the key)**

When a user saves an API key, the server creates a random session ID. It stores their model under that ID in `user_models`, and sends the ID to the browser as a cookie.

**Cookie (user's browser)**

The cookie's name is `yarnrag_session`. It holds only the session ID, never the API key or model. The browser sends it back with each request.

**When a user sends a chat request**

The server reads the session ID from the cookie and looks it up in `user_models`:
- **Found and not expired:** use their own model and key.
- **No cookie:** use a free question. If none are left, return `403`.
- **Not found or expired:** return `401`, and they must add their key again.

</details>


## How to run it (locally)

<details>
<summary><b>Repository layout and local setup</b></summary>

<br>

YarnRAG is maintained in one Git repository. The frontend, backend and scrapers live in separate folders, and the frontend and backend run as local processes during development.

| Folder | Contents | Local address |
| --- | --- | --- |
| [`frontend`](./frontend) | React and Vite user interface | http://localhost:5173 |
| [`backend`](./backend) | FastAPI application and RAG API routes | http://127.0.0.1:8000 |
| [`scrapers`](./scrapers) | Nairaland thread discovery and scraping scripts | — |
| [`data`](./data) | Scraped thread links and thread data | — |

Clone the repository, install the frontend and backend dependencies, then start both services from the repository root:

```sh
git clone https://github.com/s4nniyusuf/yarnrag.git
cd yarnrag
npm install
npm --prefix frontend install
cd backend
uv sync
cd ..
cp .env.example .env
npm run dev
```

The development setup requires Node.js 20.19+ (or 22.12+) with npm, Python 3.12+, and [uv](https://docs.astral.sh/uv/). `npm run dev` starts the Vite frontend and FastAPI backend together.

The backend reads its settings from the `.env` file in the repository root:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection URL for the pgvector store |
| `OPENROUTER_API_KEY` | OpenRouter key YarnRAG uses for embeddings and to answer free questions |
| `PROXY_SECRET` | Online only: a password Vercel sends with each request, so the backend can refuse requests that skip it |

The `.env` file is ignored by Git and should not be committed.

#### Database setup

YarnRAG stores its embeddings in PostgreSQL with the [pgvector](https://github.com/pgvector/pgvector) extension, so install both before running the backend.

1. **Create a database** named `yarnrag`. The easiest way is with a GUI such as [pgAdmin](https://www.pgadmin.org/): right-click **Databases** → **Create** → **Database…**, enter `yarnrag` and save. No SQL needed.

2. **Enable pgvector** in that database. In pgAdmin, select the `yarnrag` database, open **Tools** → **Query Tool** and run:

   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   ```

3. **Set `DATABASE_URL`** in `.env` with your Postgres password:

   ```
   DATABASE_URL=postgresql+psycopg://postgres:<password>@localhost:5432/yarnrag
   ```

4. **Ingest the data** into the vector store (this embeds every chunk through OpenRouter, so set `OPENROUTER_API_KEY` first. It costs about 6 cents):

   ```sh
   cd backend
   uv run python -m app.rag.ingest
   ```

LangChain creates the tables it needs on the first run, so you don't have to create any.

To collect fresh data, see [Scraping](#scraping). Each folder has its own dependencies and commands; the repository itself is a single Git checkout.

</details>



## Honest limits
YarnRAG is a learning project. Its answers may be incomplete or inaccurate.


---

<div align="center">

**Like YarnRAG? A star helps more developers find it**

[![Star YarnRAG on GitHub](https://img.shields.io/badge/%E2%98%85_Star_YarnRAG_on_GitHub-008751?style=for-the-badge&logo=github&logoColor=FFFEF9)](https://github.com/s4nniyusuf/YarnRAG/stargazers)

</div>

---

## License
MIT [MIT License](LICENSE).