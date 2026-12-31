from django.urls import path

from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("health", views.health),
    path("api/chat", views.chat),
    path("api/topics", views.topics),
    path("api/progress", views.progress),
]
