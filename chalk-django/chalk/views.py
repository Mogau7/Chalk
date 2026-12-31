from django.conf import settings
from django.http import JsonResponse, StreamingHttpResponse
from django.shortcuts import render
from django.views.decorators.http import require_GET, require_POST

from .models import Progress
from .services.curriculum import CurriculumClient
from .services.limits import ConcurrencyGate, RateLimiter
from .services.llm import AnthropicClient
from .services.modes import REGISTRY
from .services.schema import LANG_RE, LEVELS, ChatRequest

chat_limiter = RateLimiter([(12, 60), (150, 86400)])
gate = ConcurrencyGate(8)
curriculum = CurriculumClient(settings.CURRICULUM_URL)
llm = AnthropicClient(settings.ANTHROPIC_API_KEY, settings.MODEL)


def client_ip(request):
    if settings.TRUST_PROXY and request.META.get("HTTP_X_FORWARDED_FOR"):
        return request.META["HTTP_X_FORWARDED_FOR"].split(",")[0].strip()
    return request.META.get("REMOTE_ADDR", "unknown")


def session_key(request):
    if not request.session.session_key:
        request.session.create()
    return request.session.session_key


@require_GET
def index(request):
    return render(request, "chalk/index.html")


@require_GET
def health(request):
    return JsonResponse({"ok": True})


@require_POST
def chat(request):
    try:
        req = ChatRequest.parse(request.body)
    except ValueError as e:
        return JsonResponse({"error": str(e)}, status=400)
    if not settings.ANTHROPIC_API_KEY:
        return JsonResponse({"error": "Chalk is not set up yet."}, status=503)
    if not chat_limiter.allow(client_ip(request)):
        return JsonResponse({"error": "Slow down."}, status=429)
    if not gate.try_enter():
        return JsonResponse({"error": "Busy."}, status=503)
    topic = req.new_topic
    if topic:
        Progress.objects.create(session_key=session_key(request), language=req.lang, topic=topic, level=req.level)
    system = REGISTRY[req.mode].system_prompt(req.lang, req.level)

    def body():
        try:
            yield from llm.stream(system, list(req.messages))
        finally:
            gate.leave()

    response = StreamingHttpResponse(body(), content_type="text/plain; charset=utf-8")
    response["X-Accel-Buffering"] = "no"
    return response


@require_GET
def topics(request):
    lang, level = request.GET.get("lang", ""), request.GET.get("level", "Beginner")
    if not LANG_RE.fullmatch(lang) or level not in LEVELS:
        return JsonResponse({"topics": []}, status=400)
    return JsonResponse({"topics": curriculum.topics(lang, level)})


@require_GET
def progress(request):
    key = request.session.session_key
    rows = Progress.objects.filter(session_key=key)[:8] if key else []
    return JsonResponse({"recent": [{"topic": p.topic, "language": p.language, "level": p.level} for p in rows]})
