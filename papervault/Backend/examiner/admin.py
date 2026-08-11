from django.contrib import admin
from .models import ExaminerReport, QuestionAnalysis


class QuestionAnalysisInline(admin.TabularInline):
    model  = QuestionAnalysis
    extra  = 1
    fields = ['number', 'topic', 'common_mistakes', 'examiner_note']


@admin.register(ExaminerReport)
class ExaminerReportAdmin(admin.ModelAdmin):
    list_display    = ['subject', 'level', 'session', 'year', 'is_active', 'created_at']
    list_filter     = ['subject', 'level', 'session', 'year', 'is_active']
    search_fields   = ['subject__name']
    ordering        = ['-year']
    readonly_fields = ['created_at']
    fields          = ['subject', 'level', 'session', 'year', 'pdf_file', 'is_active']  # ← add karo
    inlines         = [QuestionAnalysisInline]
    autocomplete_fields = ['subject']

@admin.register(QuestionAnalysis)
class QuestionAnalysisAdmin(admin.ModelAdmin):
    list_display  = ['report', 'number', 'topic']
    list_filter   = ['report__subject', 'report__year', 'report__level', 'report__session']
    search_fields = ['topic', 'examiner_note']

    autocomplete_fields = ['report']