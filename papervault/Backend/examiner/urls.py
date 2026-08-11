from django.urls import path
from .views import (
    ExaminerReportListView,
    ExaminerReportDetailView,
    ExaminerReportFlexibleView,
    AvailableYearsView,
    AvailableFiltersView,
)

urlpatterns = [
    path('reports/',         ExaminerReportListView.as_view(),          name='examiner-list'),
    path('reports/<int:pk>/', ExaminerReportDetailView.as_view(),       name='examiner-detail'),
    path('report/',          ExaminerReportFlexibleView.as_view(), name='examiner-by-subject-year'),
    path('available-years/', AvailableYearsView.as_view(),              name='available-years'),
    path('examiner/filters/', AvailableFiltersView.as_view()),

]