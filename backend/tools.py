from langchain.tools import tool
from tavily import TavilyClient
import requests
import os
from rich import print
from dotenv import load_dotenv
load_dotenv()
from bs4 import BeautifulSoup

tavily=TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))

@tool
def web_search(query: str) -> str:
    """Search the web for recent and reliable information.
    Return titles, URLs, and snippets.
    """

    results = tavily.search(query=query, max_results=3)

    out = []

    for r in results["results"]:
        out.append(
            f"Title: {r['title']}\n"
            f"URL: {r['url']}\n"
            f"Snippet: {r['content'][:300]}"
        )

    return "\n------------------\n".join(out)
# print(web_search.invoke("latest iran usa war news"))

@tool
def scrape_web(url: str) -> str:
    """Scrape and return clean text content from a given URL for deeper reading."""

    try:
        resp = requests.get(
            url,
            timeout=10,
            headers={
                "User-Agent": "Mozilla/5.0"
            }
        )
        # resp.raise_for_status() ka kaam hai HTTP errors ko exception mein convert karna.
        resp.raise_for_status()

        soup = BeautifulSoup(resp.text, "html.parser")

        # Remove unnecessary tags
        for tag in soup(["script","nav","style","noscript"]):
            tag.decompose()

        text = soup.get_text(separator=".", strip=True)

        return text[:500]  # Limit output length

    except Exception as e:
        return f"Could not scrape URL: {e}"
