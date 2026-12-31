import httpx

FALLBACK = {
    "Beginner": ["variables and types", "conditions", "loops", "functions"],
    "Intermediate": ["lists and maps", "error handling", "reading and writing files", "recursion"],
    "Advanced": ["testing your code", "performance and profiling", "concurrency"],
}


class CurriculumClient:

    def __init__(self, base_url: str, timeout: float = 2.0):
        self.base_url, self.timeout = base_url.rstrip("/"), timeout

    def topics(self, lang: str, level: str) -> list:
        try:
            r = httpx.get(f"{self.base_url}/topics", params={"lang": lang, "level": level}, timeout=self.timeout)
            r.raise_for_status()
            topics = r.json().get("topics", [])
            if topics:
                return [str(t) for t in topics][:8]
        except (httpx.HTTPError, ValueError):
            pass
        return FALLBACK.get(level, FALLBACK["Beginner"])
