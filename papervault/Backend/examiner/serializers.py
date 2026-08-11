from rest_framework import serializers
from .models import ExaminerReport, QuestionAnalysis


class QuestionAnalysisSerializer(serializers.ModelSerializer):
    class Meta:
        model  = QuestionAnalysis
        fields = [
            'id', 'number', 'topic',
            'common_mistakes', 'examiner_note'
        ]


class ExaminerReportSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    questions    = QuestionAnalysisSerializer(many=True, read_only=True)
    pdf_url      = serializers.SerializerMethodField()  # ← add karo

    class Meta:
        model  = ExaminerReport
        fields = [
            'id', 'subject', 'subject_name',
            'level', 'session', 'year',
            'pdf_url',                          # ← add karo
            'questions', 'is_active', 'created_at'
        ]

    def get_pdf_url(self, obj):
        request = self.context.get('request')
        if obj.pdf_file and request:
            return request.build_absolute_uri(obj.pdf_file.url)
        return None


class ExaminerReportListSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    pdf_url      = serializers.SerializerMethodField()  # ← add karo

    class Meta:
        model  = ExaminerReport
        fields = [
            'id', 'subject', 'subject_name',
            'level', 'session', 'year',
            'pdf_url',                          # ← add karo
            'is_active', 'created_at'
        ]

    def get_pdf_url(self, obj):
        request = self.context.get('request')
        if obj.pdf_file and request:
            return request.build_absolute_uri(obj.pdf_file.url)
        return None