from rest_framework import serializers
from .models import OHLCData

class OHLCDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = OHLCData
        fields = ['underlying', 'starttimestamp', 'endtimestamp', 
                 'open_price', 'high', 'low', 'close', 'volume']