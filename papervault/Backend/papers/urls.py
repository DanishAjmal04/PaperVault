from django.urls import path
from .views import (
    FlashcardGenerateView,
    SubjectListView,
    TopicListView,
    PastPaperListView,
    PaperRouletteView,
    TopicalFilterListView,
    TopicalPDFListView,
    AICheckerView,
    AISolverFeedbackView,
    FlashcardGenerateView,
)

urlpatterns = [
    path('subjects/',            SubjectListView.as_view(),       name='subjects'),
    path('topics/',             TopicListView.as_view(),          name='topics'),   
    path('past-papers/',         PastPaperListView.as_view(),     name='past-papers'),
    path('roulette/',            PaperRouletteView.as_view(),     name='roulette'),
    path('topical-filter/',      TopicalFilterListView.as_view(), name='topical-filter'),
    path('topical-pdfs/',        TopicalPDFListView.as_view(),    name='topical-pdfs'),
    path('ai-check/',            AICheckerView.as_view(),         name='ai-check'),
    path('ai-solver-feedback/',  AISolverFeedbackView.as_view(),  name='ai-solver-feedback'),
    path('flashcards/generate/', FlashcardGenerateView.as_view(), name='flashcards-generate'),
    ]