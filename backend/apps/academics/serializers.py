from rest_framework import serializers
from apps.academics.models import GatePaper, Subject, Topic, TopicProgress


class GatePaperSerializer(serializers.ModelSerializer):
    allowed_secondary_papers = serializers.SlugRelatedField(
        many=True,
        read_only=True,
        slug_field="code"
    )

    class Meta:
        model = GatePaper
        fields = ["code", "name", "is_active", "allowed_secondary_papers"]


class TopicSerializer(serializers.ModelSerializer):
    questions_count = serializers.IntegerField(source="questions.count", read_only=True)
    is_completed = serializers.SerializerMethodField()

    class Meta:
        model = Topic
        fields = [
            "id",
            "name",
            "slug",
            "order_index",
            "summary",
            "concept_notes",
            "quick_revision",
            "diagrams",
            "is_active",
            "is_published",
            "questions_count",
            "is_completed",
            "updated_at",
        ]

    def get_is_completed(self, obj):
        request = self.context.get("request")
        if request and hasattr(request, "student_profile"):
            return TopicProgress.objects.filter(
                student=request.student_profile,
                topic=obj,
                is_completed=True
            ).exists()
        return False


class SubjectSerializer(serializers.ModelSerializer):
    topics_count = serializers.SerializerMethodField()
    topics = serializers.SerializerMethodField()
    paper_code = serializers.CharField(source="paper.code", read_only=True, default=None)
    branch_name = serializers.CharField(source="branch.name", read_only=True, default=None)
    branch_code = serializers.CharField(source="branch.code", read_only=True, default=None)

    class Meta:
        model = Subject
        fields = [
            "id",
            "branch",
            "branch_name",
            "branch_code",
            "paper",
            "paper_code",
            "code",
            "name",
            "slug",
            "order_index",
            "description",
            "icon_name",
            "is_active",
            "is_published",
            "topics_count",
            "topics",
        ]

    def _visible_topics(self, obj):
        return obj.topics.filter(is_active=True, is_published=True).order_by("order_index", "name")

    def get_topics_count(self, obj):
        return self._visible_topics(obj).count()

    def get_topics(self, obj):
        visible = self._visible_topics(obj)
        return TopicSerializer(visible, many=True, context=self.context).data
