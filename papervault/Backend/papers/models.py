from django.db import models

LEVEL_CHOICES = [
    ('o_level', 'O Level'),
    ('a_level', 'A Level'),
]

PAPER_CHOICES = [
    ('p1', 'Paper 1'),
    ('p2', 'Paper 2'),
    ('p3', 'Paper 3'),
]

SEASON_CHOICES = [
    ('mj', 'May/June'),
    ('on', 'Oct/Nov'),
    ('fm', 'Feb/Mar'),
]

PDF_TYPE_CHOICES = [
    ('notes',       'Notes'),
    ('worksheet',   'Worksheet'),
    ('past_papers', 'Past Papers'),
]


# =========================
# SUBJECT (LEVEL BASE)
# =========================
class Subject(models.Model):
    name  = models.CharField(max_length=100)
    slug  = models.SlugField(unique=True)
    code  = models.CharField(max_length=20, blank=True)
    level = models.CharField(max_length=10, choices=LEVEL_CHOICES)

    class Meta:
        unique_together = ['name', 'level']

    def __str__(self):
        return f"{self.name} ({self.level})"


# =========================
# TOPIC
# =========================
class Topic(models.Model):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='topics')
    name    = models.CharField(max_length=200)

    class Meta:
        unique_together = ['subject', 'name']

    def __str__(self):
        return f"{self.subject} — {self.name}"


# =========================
# PAST PAPERS (NO LEVEL)
# =========================
class PastPaper(models.Model):
    subject  = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='papers')
    year     = models.IntegerField()
    season   = models.CharField(max_length=5, choices=SEASON_CHOICES)
    paper_no = models.CharField(max_length=5, choices=PAPER_CHOICES)
    file     = models.FileField(upload_to='papers/')
    code     = models.CharField(max_length=20, blank=True)
    is_active   = models.BooleanField(default=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['subject', 'year', 'season', 'paper_no']
        ordering = ['-year']

    def __str__(self):
        return f"{self.subject} {self.year} {self.season} {self.paper_no}"


# =========================
# TOPICAL FILTER
# =========================
class TopicalFilter(models.Model):
    subject     = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='topical_filters')
    topic       = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name='topical_filters')
    paper_no    = models.CharField(max_length=5, choices=PAPER_CHOICES)  # ← year ki jagah
    title       = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    file        = models.FileField(upload_to='topical_filter/')
    is_active   = models.BooleanField(default=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['subject__name']

    def __str__(self):
        return f"{self.subject} — {self.topic} — {self.paper_no}"


# =========================
# TOPICAL PDFs
# =========================
class TopicalPDF(models.Model):
    subject     = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='topical_pdfs')
    topic       = models.ForeignKey(Topic, on_delete=models.CASCADE, null=True, blank=True, related_name='topical_pdfs')
    title       = models.CharField(max_length=255)
    type        = models.CharField(max_length=15, choices=PDF_TYPE_CHOICES, default='notes')
    file        = models.FileField(upload_to='topical_pdfs/')
    description = models.TextField(blank=True)
    tags        = models.CharField(max_length=500, blank=True)
    year        = models.IntegerField(null=True, blank=True)
    pages       = models.IntegerField(default=0)
    is_active   = models.BooleanField(default=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['subject__name']

    def __str__(self):
        return self.title
    
    # =========================
# FLASHCARDS
# =========================
# =========================
# FLASHCARDS
# =========================
class FlashcardSet(models.Model):
    subject     = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='flashcard_sets')
    chapter     = models.CharField(max_length=255)
    level       = models.CharField(max_length=10, choices=LEVEL_CHOICES)
    created_at  = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.subject} - {self.chapter}"


class Flashcard(models.Model):
    flashcard_set = models.ForeignKey(FlashcardSet, on_delete=models.CASCADE, related_name='cards')
    question      = models.TextField()
    option_a      = models.CharField(max_length=255)
    option_b      = models.CharField(max_length=255)
    option_c      = models.CharField(max_length=255)
    option_d      = models.CharField(max_length=255)
    correct       = models.CharField(max_length=1)  # A/B/C/D
    explanation   = models.TextField()

    def __str__(self):
        return self.question[:50]