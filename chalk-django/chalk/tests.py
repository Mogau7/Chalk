import json
import unittest

from chalk.services.limits import ConcurrencyGate, RateLimiter
from chalk.services.modes import REGISTRY
from chalk.services.schema import ChatRequest


def body(**kw):
    d = {"mode": "write", "lang": "Python", "level": "Beginner", "messages": [{"role": "user", "content": "hi there"}]}
    d.update(kw)
    return json.dumps(d).encode()


class ChatRequestTests(unittest.TestCase):
    def test_valid(self):
        r = ChatRequest.parse(body())
        self.assertEqual((r.mode, r.lang), ("write", "Python"))

    def test_rejects_bad_input(self):
        for bad in (b"nope", body(mode="hack"), body(lang="<script>"), body(level="Expert"), body(messages=[]),
                    body(messages=[{"role": "assistant", "content": "x"}]),
                    body(messages=[{"role": "user", "content": "a"}, {"role": "user", "content": "b"}]),
                    body(messages=[{"role": "user", "content": "x" * 9000}])):
            with self.assertRaises(ValueError):
                ChatRequest.parse(bad)

    def test_new_topic(self):
        r = ChatRequest.parse(body(mode="learn", messages=[{"role": "user", "content": "Teach me: loops"}]))
        self.assertEqual(r.new_topic, "loops")
        self.assertIsNone(ChatRequest.parse(body()).new_topic)


class ModeTests(unittest.TestCase):
    def test_every_mode_builds_a_prompt(self):
        for name, mode in REGISTRY.items():
            self.assertIn("Language: Rust", mode.system_prompt("Rust", "Beginner"), name)


class LimitTests(unittest.TestCase):
    def test_rate_limiter(self):
        rl = RateLimiter([(2, 60)])
        self.assertTrue(rl.allow("a") and rl.allow("a"))
        self.assertFalse(rl.allow("a"))
        self.assertTrue(rl.allow("b"))

    def test_gate(self):
        g = ConcurrencyGate(1)
        self.assertTrue(g.try_enter())
        self.assertFalse(g.try_enter())
        g.leave()
        self.assertTrue(g.try_enter())


if __name__ == "__main__":
    unittest.main()
