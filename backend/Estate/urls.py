from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    ContactMessageCreateView,
    InquiryCreateListView,
    LoginView,
    MeView,
    PropertyDetailView,
    PropertyListView,
    SignupView,
)

urlpatterns = [
    path('auth/signup/', SignupView.as_view(), name='auth-signup'),
    path('auth/login/', LoginView.as_view(), name='auth-login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='auth-refresh'),
    path('auth/me/', MeView.as_view(), name='auth-me'),
    path('properties/', PropertyListView.as_view(), name='property-list'),
    path('properties/<int:pk>/', PropertyDetailView.as_view(), name='property-detail'),
    path('inquiries/', InquiryCreateListView.as_view(), name='inquiry-list-create'),
    path('contact/', ContactMessageCreateView.as_view(), name='contact-create'),
]
