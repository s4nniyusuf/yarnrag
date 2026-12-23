# YarnRAG
Last year, i came across [`Llama3-8b-Naija_v1`](https://github.com/saheedniyi02/Llama3-8b-Naija_v1), a project that finetuned Llama3 model on Nairaland dataset producing a model that responded like a Nigerian with the funny humour and banter in its response. 

When i started exploring RAG, i wanted to experiment and see if it could capture some of that same conversational flavour.

Then i built YarnRAG,

a RAG system built on scraped nigerian online discussions on Nairaland, designed to answer questions with responses that reflect the viewpoints, humour, and lived experiences expressed in those conversations. 

![LangChain](https://img.shields.io/badge/LangChain-1C3C3C?style=for-the-badge&logo=langchain&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
[![How to run it](https://img.shields.io/badge/How_to_run_it-2088FF?style=for-the-badge&logo=readthedocs&logoColor=white)](#how-to-run-it-locally)


## Architecture



## How it works


## Tech Stack

- **Scraping:** Python, Requests, Beautiful Soup (HTML parser)
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Lucide React, React Router
- **Backend:** Python, FastAPI
- **Database:** PostgreSQL with pgvector (vector store for embeddings)
- **RAG:** LangChain (PGVector), tiktoken


## Data coverage

I scraped 10 pages each from Nairaland’s Politics, Education, Sports, Jokes, Romance and Tech categories.

After cleaning and the first embedding, which took hours, I narrowed the dataset to 600 discussions, selecting 100 from each category to make embedding and retrieval faster.

So YarnRAG has 600 discussions to work with.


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


## Frontend
AI-Assisted coding guided by clear and structured prompts helped got it done


## RAG
- [`backend/app/rag/config.py`](backend/app/rag/config.py) holds the RAG settings: the database, the embedding model and the collection.

- The embedding model is BAAI/bge-small-en-v1.5, set in [`backend/app/rag/config.py`](backend/app/rag/config.py). I chose it for speed. Its variant, BAAI/bge-m3, would have been better because it is multilingual, but it is slower on CPU on my system.

- [`backend/app/rag/ingest.py`](backend/app/rag/ingest.py) turns the cleaned threads into chunks and stores them as vectors.

- The embeddings are stored in PostgreSQL using the pgvector extension.



## Backend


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
| `CORS_ALLOW_ORIGIN` | Comma-separated origins allowed to call the API (defaults to `http://localhost:5173,http://127.0.0.1:5173`) |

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

4. **Ingest the data** into the vector store (this embeds every chunk, so it can take a while on CPU):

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