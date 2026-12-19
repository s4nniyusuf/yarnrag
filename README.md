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
- **Backend:**
- **RAG:** LangChain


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


## Backend


## How to run it (locally)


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