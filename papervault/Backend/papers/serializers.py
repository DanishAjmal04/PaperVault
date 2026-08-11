from rest_framework import serializers
from .models import Subject, PastPaper, TopicalFilter, TopicalPDF,Flashcard,FlashcardSet,Topic


class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Subject
        fields = ['id', 'name', 'slug', 'code', 'level']


class PastPaperSerializer(serializers.ModelSerializer):
    subject_name  = serializers.CharField(source='subject.name',  read_only=True)
    subject_level = serializers.CharField(source='subject.level', read_only=True)  # ← add karo
    file_url      = serializers.SerializerMethodField()

    class Meta:
        model  = PastPaper
        fields = [
            'id', 'subject', 'subject_name', 'subject_level',  # ← yahan bhi
            'year', 'season', 'paper_no', 'code',
            'file_url', 'is_active', 'uploaded_at'
        ]

    def get_file_url(self, obj):
        request = self.context.get('request')
        if obj.file and request:
            return request.build_absolute_uri(obj.file.url)
        return None


class TopicalFilterSerializer(serializers.ModelSerializer):
    subject_name  = serializers.CharField(source='subject.name',  read_only=True)
    subject_level = serializers.CharField(source='subject.level', read_only=True)  # ← add
    topic_name    = serializers.CharField(source='topic.name',    read_only=True)
    file_url      = serializers.SerializerMethodField()

    class Meta:
        model  = TopicalFilter
        fields = [
            'id', 'subject', 'subject_name', 'subject_level',  # ← add
            'topic', 'topic_name',
            'paper_no', 'title', 'description',
            'file_url', 'is_active', 'uploaded_at'
        ]

    def get_file_url(self, obj):
        request = self.context.get('request')
        if obj.file and request:
            return request.build_absolute_uri(obj.file.url)
        return None


class TopicalPDFSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    topic_name   = serializers.CharField(source='topic.name', read_only=True)
    file_url     = serializers.SerializerMethodField()

    class Meta:
        model  = TopicalPDF
        fields = [
            'id', 'subject', 'subject_name', 'topic', 'topic_name',
            'title', 'type', 'description',
            'tags', 'year', 'pages', 'file_url',
            'is_active', 'uploaded_at'
        ]

    def get_file_url(self, obj):
        request = self.context.get('request')
        if obj.file and request:
            return request.build_absolute_uri(obj.file.url)
        return None
    
    # =========================
# FLASHCARD SERIALIZERS
# =========================
class FlashcardSerializer(serializers.ModelSerializer):
    options = serializers.SerializerMethodField()

    class Meta:
        model = Flashcard
        fields = ['question', 'options', 'correct', 'explanation']

    def get_options(self, obj):
        return [
            obj.option_a,
            obj.option_b,
            obj.option_c,
            obj.option_d,
        ]


class FlashcardSetSerializer(serializers.ModelSerializer):
    flashcards = FlashcardSerializer(source='cards', many=True)

    class Meta:
        model = FlashcardSet
        fields = ['id', 'subject', 'chapter', 'level', 'flashcards']

class TopicSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)

    class Meta:
        model  = Topic
        fields = ['id', 'name', 'subject', 'subject_name']