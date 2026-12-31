from django.db import models


class Progress(models.Model):

    session_key = models.CharField(max_length=40, db_index=True)
    language = models.CharField(max_length=40)
    topic = models.CharField(max_length=80)
    level = models.CharField(max_length=12)
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created"]

    def __str__(self):
        return f"{self.topic} ({self.language}, {self.level})"
