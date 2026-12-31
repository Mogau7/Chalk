import threading
import time
from collections import defaultdict, deque


class RateLimiter:

    def __init__(self, rules):
        self.rules = rules
        self._hits = defaultdict(deque)
        self._lock = threading.Lock()

    def allow(self, key: str) -> bool:
        now = time.time()
        with self._lock:
            qs = [self._hits[(key, i)] for i in range(len(self.rules))]
            for q, (limit, seconds) in zip(qs, self.rules):
                while q and q[0] < now - seconds:
                    q.popleft()
                if len(q) >= limit:
                    return False
            for q in qs:
                q.append(now)
            return True


class ConcurrencyGate:

    def __init__(self, size: int):
        self._sem = threading.BoundedSemaphore(size)

    def try_enter(self) -> bool:
        return self._sem.acquire(blocking=False)

    def leave(self) -> None:
        self._sem.release()
