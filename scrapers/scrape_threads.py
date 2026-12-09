"""This script fetches Nairaland posts and comments and saves them to a JSONL file."""

import random
import time
import json
from pathlib import Path

import requests
import pandas as pd
from bs4 import BeautifulSoup
from fake_useragent import UserAgent


# ua = UserAgent()
# headers = {"User-Agent": ua.random}

headers = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "DNT": "1",
}

PROJECT_ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = PROJECT_ROOT / "data" / "raw_data"


def load_data():
    """Load thread links from the CSV file.

    Returns:
        Thread records as dictionaries, one for each CSV row.
    """
    df = pd.read_csv(DATA_DIR / "thread_links.csv")
    return df.to_dict(orient="records")


def fetch_page_html(url: str) -> str | None:
    """Fetch a page and return its HTML, or return None if the request fails.

    Args:
        url: Page URL to fetch.

    Returns:
        The response HTML, or None when the request fails.
    """
    try:
        time.sleep(random.uniform(1, 3))
        response = requests.get(url, headers=headers, timeout=30)
        response.raise_for_status()
        print(f"Successfully accessed {url}")
        return response.text
    except requests.RequestException as error:
        print(f"Could not fetch {url}: {error}")
        return None


def parse_html(page_html: str | None) -> BeautifulSoup | None:
    """Convert page HTML into a BeautifulSoup object."""
    if page_html is None:
        return None
    return BeautifulSoup(page_html, "html.parser")


def get_thread_data(soup: BeautifulSoup | None) -> tuple[str, list[str]] | None:
    """Extract the main post and comments from a thread page.

    Args:
        soup: Parsed thread page, or None if fetching failed.

    Returns:
        A tuple containing the main post text and comment texts, or None if
        the page does not contain the expected posts table.
    """

    if soup is None:
        return None

    thread_table = soup.find("table", {"summary": "posts"})

    if thread_table is None:
        return None

    # Thread post content extraction
    content = thread_table.find("tbody").find_all("tr")[1].find("td").find("div", {"class": "narrow"}).text.strip()
    print(content)

    # Thread comments extraction
    x = 0
    comments = []

    for tbody in thread_table.find_all("tbody")[1:]: # the first one is the main post
        tr = tbody.find_all("tr")

        if len(tr) < 2: # comments are usually in the second <tr> of each <tbody>
            continue
        else:
            x+=1
            comment= tr[1].find("td").find("div", {"class": "narrow"}).text.strip()
            
            comments.append(comment)

    return content, comments


def format_data(content: str, comments: list[str], category: str, title: str, link: str) -> dict[str, str | list[str]]:
    """Combine thread metadata, the main post, and comments into one record.

    Args:
        content: Main post text.
        comments: Comment texts extracted from the thread.
        category: Nairaland category name.
        title: Thread title.
        link: Thread URL.

    Returns:
        A dictionary containing the thread metadata, content, and comments.
    """
    return{
        "category": category,
        "title": title,
        "link": link,
        "content": content,
        "comments": comments
    }


def save_data(data: dict[str, str | list[str]]) -> None:
    """Append one thread record to the JSONL output file.

    Args:
        data: Thread record to serialize as one JSON Lines entry.
    """
    OUTPUT_PATH = DATA_DIR / "thread_data.jsonl"
    with open(OUTPUT_PATH, "a", encoding="utf-8") as f:
        f.write(json.dumps(data, ensure_ascii=False) + "\n")

 
def main():
    """Load thread links, fetch each page, and save the extracted content."""
    data = load_data()

    for item in data:
        # Fetch the HTML of the thread page
        page_html = fetch_page_html(url=item["link"])

        # Parse the HTML into a BeautifulSoup object
        soup = parse_html(page_html=page_html)

        # Extract thread content and comments
        thread_data = get_thread_data(soup=soup)
        if thread_data is None:
            print(f"Failed to extract data for thread: {item['title']}")
            continue

        content, comments = thread_data

        # Format the extracted data into a structured format
        formated_data = format_data(
            content=content, 
            comments=comments, 
            category=item["category"], 
            title=item["title"], 
            link=item["link"]
        )

        # Save the formatted data to a JSONL file
        save_data(data=formated_data)

    print("Successfully scraped and saved all thread data.")


if __name__ == "__main__":
    main()
