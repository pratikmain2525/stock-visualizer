from django.urls import path
from .views import OHLCListView,ScreenerView


urlpatterns = [
        path('ohlc/', OHLCListView.as_view(), name='ohlc-list'),
    path('screener/', ScreenerView.as_view(), name='screener'),
]