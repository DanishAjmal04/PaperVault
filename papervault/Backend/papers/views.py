from rest_framework import generics, permissions, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
import json
import requests
from django.conf import settings
from .models import Subject, PastPaper, TopicalFilter, TopicalPDF,Flashcard,FlashcardSet,Topic
from .serializers import (
    SubjectSerializer, PastPaperSerializer,
    TopicalFilterSerializer, TopicalPDFSerializer, TopicSerializer
)
import random
import base64

# =========================
# SUBJECT (LEVEL FILTER BASE)
# =========================
class SubjectListView(generics.ListAPIView):
    serializer_class = SubjectSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['level']

    def get_queryset(self):
        return Subject.objects.all()


# =========================
# PAST PAPERS (FIXED)
# =========================
class PastPaperListView(generics.ListAPIView):
    serializer_class = PastPaperSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend]

    # subject-based filtering only
    filterset_fields = ['subject', 'year', 'season', 'paper_no']

    def get_queryset(self):
        queryset = PastPaper.objects.filter(is_active=True).select_related('subject')

        level = self.request.query_params.get('level')

        # ✅ LEVEL FIX: works globally + optional
        if level:
            queryset = queryset.filter(subject__level=level)

        return queryset


# =========================
# PAPER ROULETTE (FIXED)
# =========================
class PaperRouletteView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        subject_id = request.query_params.get('subject')
        years = request.query_params.getlist('years')
        paper_no = request.query_params.get('paper_no')
        level = request.query_params.get('level')

        papers = PastPaper.objects.filter(is_active=True)

        # ✅ flexible filters (ANY one works)
        if subject_id:
            papers = papers.filter(subject_id=subject_id)

        if years:
            papers = papers.filter(year__in=years)

        if paper_no:
            papers = papers.filter(paper_no=paper_no)

        if level:
            papers = papers.filter(subject__level=level)

        if not papers.exists():
            return Response({'error': 'No paper found'}, status=404)

        paper = random.choice(list(papers))
        serializer = PastPaperSerializer(paper, context={'request': request})
        return Response(serializer.data)


# =========================
# TOPICAL FILTER (FIXED)
# =========================
class TopicalFilterListView(generics.ListAPIView):
    serializer_class   = TopicalFilterSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends    = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields   = ['subject', 'topic', 'paper_no']   # year hata, paper_no add
    search_fields      = ['title', 'description', 'topic__name', 'subject__name']

    def get_queryset(self):
        queryset = TopicalFilter.objects.filter(
            is_active=True
        ).select_related('subject', 'topic')

        level = self.request.query_params.get('level')
        if level:
            queryset = queryset.filter(subject__level=level)

        return queryset

# =========================
# TOPICAL PDF (FIXED)
# =========================
class TopicalPDFListView(generics.ListAPIView):
    serializer_class = TopicalPDFSerializer
    permission_classes = [permissions.AllowAny]   # 🔥 public access
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]

    filterset_fields = ['subject', 'topic', 'type', 'year']
    search_fields = ['title', 'description', 'tags', 'topic__name', 'subject__name']

    def get_queryset(self):
        queryset = TopicalPDF.objects.filter(is_active=True).select_related('subject', 'topic')

        # ✅ level filter from subject
        level = self.request.query_params.get('level')
        if level:
            queryset = queryset.filter(subject__level=level)

        return queryset

class TopicListView(generics.ListAPIView):
    serializer_class   = TopicSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset   = Topic.objects.all()
        subject_id = self.request.query_params.get('subject')
        if subject_id:
            queryset = queryset.filter(subject_id=subject_id)
        return queryset
# =========================
# AI CHECKER (UNCHANGED)
# =========================
class AICheckerView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        image      = request.data.get('image')
        media_type = request.data.get('media_type', 'image/jpeg')

        if not image:
            return Response({'error': 'Image required.'}, status=400)

        api_key = getattr(settings, 'GEMINI_API_KEY', '')
        if not api_key:
            return Response({'error': 'Gemini API key missing.'}, status=500)

        prompt = """You are a Cambridge O/A Level examiner. Analyze this exam paper image.

Your job is to ANSWER the questions, not describe them.

Rules:
- If MCQ/Objective: Give the correct option (A/B/C/D) with a brief reason why it is correct
- If Structured/Subjective: Give a model answer with key points an examiner would award marks for
- Do NOT describe what the question is asking — just answer it
- Be concise and exam-focused

Return ONLY this JSON format, no markdown, no extra text:
{
  "type": "question_paper or answer_sheet or markscheme or unknown",
  "subject": "detected subject or null",
  "level": "O Level or A Level or null",
  "year": "detected year or null",
  "overview": "Brief note about what paper this is",
  "questions": [
    {
      "number": "Q1",
      "topic": "topic name",
      "marks": 0,
      "type": "mcq or structured",
      "answer": "For MCQ: 'Correct option is B — because ...' | For structured: full model answer with key points",
      "feedback": "What examiner looks for / common mistakes to avoid"
    }
  ],
  "commonMistakes": ["mistake1", "mistake2"],
  "examinerTips": ["tip1", "tip2"],
  "overallDifficulty": "Easy or Medium or Hard",
  "estimatedScore": null
}"""

        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key={api_key}"

        # 🔥 Debug logs
        print(f"API KEY: {api_key[:10]}...")
        print(f"Image length: {len(image) if image else 0}")
        print(f"Media type: {media_type}")

        payload = {
            "contents": [
                {
                    "parts": [
                        {
                            "inline_data": {
                                "mime_type": media_type,
                                "data": image
                            }
                        },
                        {
                            "text": prompt
                        }
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0.2,
                "maxOutputTokens": 4000,
            }
        }

        try:
            res = requests.post(url, json=payload, timeout=30)

            # 🔥 DEBUG (VERY IMPORTANT)
            print(f"Gemini status: {res.status_code}")
            print(f"Gemini response: {res.text[:500]}")

            data = res.json()

            # ❌ API error
            if 'error' in data:
                return Response(
                    {'error': data['error'].get('message', 'Gemini error')},
                    status=502
                )

            # ❌ no candidates
            if not data.get('candidates'):
                return Response(
                    {'error': 'Gemini ne koi response nahi diya.'},
                    status=502
                )

            text  = data['candidates'][0]['content']['parts'][0]['text']
            clean = text.replace('```json', '').replace('```', '').strip()

            # ✅ JSON parse
            try:
                result = json.loads(clean)
            except json.JSONDecodeError:
                return Response({
                    'type':              'unknown',
                    'subject':           None,
                    'level':             None,
                    'year':              None,
                    'overview':          text[:300],
                    'questions':         [],
                    'commonMistakes':    [],
                    'examinerTips':      [],
                    'overallDifficulty': 'Medium',
                    'estimatedScore':    None,
                })

            return Response(result)

        except requests.exceptions.Timeout:
            return Response({'error': 'Request timeout — dobara try karo.'}, status=504)

        except requests.exceptions.ConnectionError:
            return Response({'error': 'Gemini API se connect nahi ho saka.'}, status=502)

        except Exception as e:
            print(f"Exception: {str(e)}")
            return Response({'error': f'Server error: {str(e)}'}, status=500)
# =========================
# AI SOLVER FEEDBACK (UNCHANGED)
# =========================
# =========================
# AI SOLVER FEEDBACK
# =========================
class AISolverFeedbackView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        paper_title   = request.data.get('paper_title', '')
        score_marks   = request.data.get('score_marks', 0)
        total_marks   = request.data.get('total_marks', 0)
        score_correct = request.data.get('score_correct', 0)
        score_total   = request.data.get('score_total', 0)
        time_taken    = request.data.get('time_taken', '')
        wrong_questions = request.data.get('wrong_questions', '')

        api_key = getattr(settings, 'GEMINI_API_KEY', '')
        if not api_key:
            return Response({'error': 'Gemini API key missing.'}, status=500)

        prompt = f"""You are a Cambridge O/A Level examiner.

Paper: {paper_title}
Score: {score_marks}/{total_marks} ({score_correct}/{score_total})
Time: {time_taken}

Wrong Questions:
{wrong_questions}

Return ONLY JSON:
{{
  "summary": "2 sentence summary",
  "weakTopics": ["topic1", "topic2"],
  "tips": ["tip1", "tip2"],
  "grade": "A or B or C or D or F"
}}"""

        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key={api_key}"
        payload = {"contents": [{"parts": [{"text": prompt}]}]}

        try:
            res = requests.post(url, json=payload)
            data = res.json()

            text = data['candidates'][0]['content']['parts'][0]['text']
            clean = text.replace('```json', '').replace('```', '').strip()
            result = json.loads(clean)

            return Response(result)

        except Exception as e:
            return Response({'error': str(e)}, status=500)


# =========================
# FLASHCARD GENERATOR
# =========================
class FlashcardGenerateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        print("DATA RECEIVED:", request.data)
        subject_id = request.data.get('subject')
        chapter    = request.data.get('chapter')
        level      = request.data.get('level', 'o_level')

        if not subject_id or not chapter:
            return Response({'error': 'Subject aur chapter required hain'}, status=400)

        try:
            subject = Subject.objects.get(id=subject_id)
            print("SUBJECT FOUND:", subject)
        except Subject.DoesNotExist:
            return Response({'error': 'Invalid subject'}, status=404)

        api_key = getattr(settings, 'GEMINI_API_KEY', '')
        print("API KEY EXISTS:", bool(api_key))
        if not api_key:
            return Response({'error': 'Gemini API key missing'}, status=500)

        prompt = f"""You are a Cambridge examiner.

Generate 8 MCQ flashcards for:
Subject: {subject.name}
Chapter: {chapter}
Level: {level}

IMPORTANT: Use plain text only. Do NOT use LaTeX, math symbols, or special formatting.
Return ONLY valid JSON, no markdown, no extra text:
{{
  "flashcards": [
    {{
      "question": "full question text here",
      "options": ["opt1", "opt2", "opt3", "opt4"],
      "correct": "A",
      "explanation": "short explanation"
    }}
  ]
}}"""

        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key={api_key}"

        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {
                "temperature": 0.4,
                "maxOutputTokens": 2000,
            }
        }

        try:
            res  = requests.post(url, json=payload, timeout=30)
            data = res.json()

            print(f"Gemini status: {res.status_code}")
            print(f"Gemini response: {res.text[:500]}")

            if 'error' in data:
                return Response({'error': data['error'].get('message', 'Gemini error')}, status=502)

            if not data.get('candidates'):
                return Response({'error': 'Gemini unavailable — thodi der baad try karo'}, status=503)

            text = data['candidates'][0]['content']['parts'][0]['text']

            # clean markdown fences
            clean = text.strip()
            if clean.startswith('```'):
                clean = clean.split('\n', 1)[1]
            if clean.endswith('```'):
                clean = clean.rsplit('```', 1)[0]
            clean = clean.strip()

            print(f"CLEAN JSON: {clean[:300]}")

            try:
                result = json.loads(clean)
            except json.JSONDecodeError as e:
                print(f"JSON ERROR: {e}")
                print(f"PROBLEMATIC TEXT: {clean[:500]}")
                return Response({'error': 'AI response parse nahi hua'}, status=502)

            flashcards = result.get('flashcards', [])
            if not flashcards:
                return Response({'error': 'Koi flashcard nahi mili'}, status=502)

            fc_set = FlashcardSet.objects.create(
                subject = subject,
                chapter = chapter,
                level   = subject.level  # subject se lo, frontend se nahi
            )

            for card in flashcards:
                opts = card.get('options', ['', '', '', ''])
                while len(opts) < 4:
                    opts.append('')

                Flashcard.objects.create(
                    flashcard_set = fc_set,
                    question      = card.get('question', ''),
                    option_a      = opts[0],
                    option_b      = opts[1],
                    option_c      = opts[2],
                    option_d      = opts[3],
                    correct       = card.get('correct', 'A'),
                    explanation   = card.get('explanation', '')
                )

            return Response(result)

        except requests.exceptions.Timeout:
            return Response({'error': 'Request timeout — dobara try karo'}, status=504)
        except requests.exceptions.ConnectionError:
            return Response({'error': 'Gemini se connect nahi hua'}, status=502)
        except Exception as e:
            print(f"EXCEPTION TYPE: {type(e).__name__}")
            print(f"EXCEPTION: {str(e)}")
            return Response({'error': f'Server error: {str(e)}'}, status=500)