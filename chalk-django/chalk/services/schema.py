import json
import re
from dataclasses import dataclass

MODES = ("write", "learn", "explain", "bugs")
LEVELS = ("Beginner", "Intermediate", "Advanced")
LANG_RE = re.compile(r"[A-Za-z0-9 +#.\-/()]{1,40}")


@dataclass(frozen=True)
class ChatRequest:

    mode: str
    lang: str
    level: str
    messages: tuple

    @classmethod
    def parse(cls, raw: bytes) -> "ChatRequest":
        try:
            data = json.loads(raw)
        except ValueError:
            raise ValueError("Bad request.")
        if not isinstance(data, dict):
            raise ValueError("Bad request.")
        mode, lang, level = data.get("mode"), data.get("lang", "Python"), data.get("level", "Beginner")
        msgs = data.get("messages")
        if mode not in MODES or level not in LEVELS or not isinstance(lang, str) or not LANG_RE.fullmatch(lang):
            raise ValueError("Bad request.")
        if not isinstance(msgs, list) or not 1 <= len(msgs) <= 8:
            raise ValueError("Bad request.")
        clean, total = [], 0
        for i, m in enumerate(msgs):
            want = "user" if i % 2 == 0 else "assistant"
            text = m.get("content") if isinstance(m, dict) else None
            if not isinstance(m, dict) or m.get("role") != want or not isinstance(text, str) or not 1 <= len(text) <= 8000:
                raise ValueError("Bad request.")
            total += len(text)
            clean.append({"role": want, "content": text})
        if clean[-1]["role"] != "user" or total > 20000:
            raise ValueError("Bad request.")
        return cls(mode, lang, level, tuple(clean))

    @property
    def new_topic(self):
        first = self.messages[0]["content"]
        if self.mode == "learn" and len(self.messages) == 1 and first.startswith("Teach me:"):
            return first[len("Teach me:"):].strip()[:80] or None
        return None
