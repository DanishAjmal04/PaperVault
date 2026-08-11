from django.contrib import admin
from .models import Subject, Topic, PastPaper, TopicalFilter, TopicalPDF,FlashcardSet, Flashcard


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display  = ['name', 'slug', 'code', 'level']
    list_filter   = ['level']
    search_fields = ['name', 'code']
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display  = ['name', 'subject']
    list_filter   = ['subject']
    search_fields = ['name']
    autocomplete_fields = ['subject']


@admin.register(PastPaper)
class PastPaperAdmin(admin.ModelAdmin):
    list_display  = ['subject', 'year', 'season', 'paper_no', 'code', 'is_active']
    list_filter   = ['subject', 'year', 'season', 'paper_no', 'is_active']
    search_fields = ['subject__name', 'code']
    autocomplete_fields = ['subject']


@admin.register(TopicalFilter)
class TopicalFilterAdmin(admin.ModelAdmin):
    list_display  = ['title', 'subject', 'topic', 'paper_no', 'is_active']
    list_filter   = ['subject', 'paper_no', 'is_active']
    search_fields = ['title', 'description']
    autocomplete_fields = ['subject', 'topic']



@admin.register(TopicalPDF)
class TopicalPDFAdmin(admin.ModelAdmin):
    list_display  = ['title', 'subject', 'topic', 'type', 'year', 'pages', 'is_active']
    list_filter   = ['subject__level', 'subject', 'type', 'is_active']  # 🔥 level filter added
    search_fields = ['title', 'description', 'tags']
    autocomplete_fields = ['subject', 'topic']

    from .models import FlashcardSet, Flashcard


from .models import FlashcardSet, Flashcard


@admin.register(FlashcardSet)
class FlashcardSetAdmin(admin.ModelAdmin):
    list_display = ['subject', 'chapter', 'level', 'created_at']
    list_filter  = ['subject', 'level']


@admin.register(Flashcard)
class FlashcardAdmin(admin.ModelAdmin):
    list_display = ['question', 'correct']