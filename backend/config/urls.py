from django.urls import path
from api.views import contact, health, index

urlpatterns = [
    path('', index, name='index'),
    path('api/', index, name='api_index'),
    path('api/health/', health, name='health'),
    path('api/contact/', contact, name='contact'),
]
