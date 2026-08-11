from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from .models import ExaminerReport
from .serializers import ExaminerReportSerializer, ExaminerReportListSerializer


# 📄 List all reports
class ExaminerReportListView(generics.ListAPIView):
    serializer_class   = ExaminerReportListSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends    = [DjangoFilterBackend]
    filterset_fields   = ['subject', 'level', 'session', 'year']

    def get_queryset(self):
        return ExaminerReport.objects.filter(
            is_active=True
        ).select_related('subject').order_by('-year')


# 📄 Single report by ID
class ExaminerReportDetailView(generics.RetrieveAPIView):
    serializer_class   = ExaminerReportSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return ExaminerReport.objects.filter(
            is_active=True
        ).select_related('subject').prefetch_related('questions')


# 📄 Report by subject + year (MAIN API)
class ExaminerReportFlexibleView(generics.ListAPIView):
    serializer_class   = ExaminerReportSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends    = [DjangoFilterBackend]
    filterset_fields   = ['subject', 'level', 'session', 'year']

    def get_queryset(self):
        return ExaminerReport.objects.filter(
            is_active=True
        ).select_related('subject').prefetch_related('questions').order_by('-year')


# 📅 Available years for a subject
class AvailableYearsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        subject_id = request.query_params.get('subject')
        level      = request.query_params.get('level')
        session    = request.query_params.get('session')

        if not subject_id:
            return Response({'error': 'subject required hai.'}, status=400)

        queryset = ExaminerReport.objects.filter(
            subject_id=subject_id,
            is_active=True,
        )

        if level:
            queryset = queryset.filter(level=level)
        if session:
            queryset = queryset.filter(session=session)

        years = queryset.values_list('year', flat=True).distinct().order_by('-year')
        return Response({'years': list(years)})


# 📅 Available filters (years + sessions)
class AvailableFiltersView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        queryset = ExaminerReport.objects.filter(is_active=True)

        subject = request.query_params.get('subject')
        level   = request.query_params.get('level')

        if subject:
            queryset = queryset.filter(subject_id=subject)
        if level:
            queryset = queryset.filter(level=level)

        years    = queryset.values_list('year',    flat=True).distinct().order_by('-year')
        sessions = queryset.values_list('session', flat=True).distinct()

        return Response({
            'years':    list(years),
            'sessions': list(sessions)
        })