from rest_framework import serializers


class AskSerializer(serializers.Serializer):
    description = serializers.CharField(min_length=20, max_length=1500)


class EmailSerializer(serializers.Serializer):
    email = serializers.EmailField()
