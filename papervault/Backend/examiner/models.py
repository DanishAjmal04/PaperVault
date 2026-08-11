from django.db import models
from papers.models import Subject

LEVEL_CHOICES = [
    ('o_level', 'O Level'),
    ('a_level', 'A Level'),
]

SESSION_CHOICES = [
    ('mj', 'May/June'),
    ('on', 'Oct/Nov'),
    ('fm', 'Feb/March'),
]


class ExaminerReport(models.Model):
    subject    = models.ForeignKey(Subject, on_delete=models.CASCADE)
    level      = models.CharField(max_length=10, choices=LEVEL_CHOICES)
    session    = models.CharField(max_length=5, choices=SESSION_CHOICES)
    year       = models.IntegerField()
    pdf_file   = models.FileField(upload_to='examiner_reports/', null=True, blank=True)  # ← add karo
    is_active  = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['subject', 'level', 'session', 'year']

    def __str__(self):
        return f"{self.subject} — {self.level} — {self.session} {self.year}"


class QuestionAnalysis(models.Model):
    report          = models.ForeignKey(
        ExaminerReport,
        on_delete=models.CASCADE,
        related_name='questions'
    )
    number          = models.CharField(max_length=10)
    topic           = models.CharField(max_length=200)
    common_mistakes = models.JSONField(default=list)
    examiner_note   = models.TextField()

    def __str__(self):
        return f"{self.report} — {self.number}"