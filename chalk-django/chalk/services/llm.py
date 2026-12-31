import json
from abc import ABC, abstractmethod
from typing import Iterator

import httpx


class LLMClient(ABC):

    @abstractmethod
    def stream(self, system: str, messages: list) -> Iterator[str]: ...


class AnthropicClient(LLMClient):
    def __init__(self, api_key: str, model: str, max_tokens: int = 2000):
        self.api_key, self.model, self.max_tokens = api_key, model, max_tokens

    def stream(self, system, messages):
        body = {"model": self.model, "max_tokens": self.max_tokens, "stream": True, "system": system, "messages": messages}
        headers = {"x-api-key": self.api_key, "anthropic-version": "2023-06-01", "content-type": "application/json"}
        try:
            with httpx.Client(timeout=httpx.Timeout(90, connect=10)) as client:
                with client.stream("POST", "https://api.anthropic.com/v1/messages", headers=headers, json=body) as r:
                    if r.status_code != 200:
                        yield "[[error]]"
                        return
                    for line in r.iter_lines():
                        if not line.startswith("data:"):
                            continue
                        try:
                            event = json.loads(line[5:])
                        except ValueError:
                            continue
                        delta = event.get("delta", {})
                        if event.get("type") == "content_block_delta" and delta.get("type") == "text_delta":
                            yield delta["text"]
        except httpx.HTTPError:
            yield "[[error]]"
