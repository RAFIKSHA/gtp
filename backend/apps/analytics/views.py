from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.academics.views import resolve_branch_and_paper_codes
from apps.analytics.services import AnalyticsEngine
from apps.students.views import _get_current_student_profile


@api_view(["GET"])
@permission_classes([AllowAny])
def analytics_dashboard(request):
    """
    Returns unified performance analytics, subject-wise metrics, and actionable recommendations
    scoped to the requested GATE branch/paper.
    """
    student_profile = _get_current_student_profile(request)
    branch_param = request.GET.get("branch")
    paper_param = request.GET.get("paper")
    branch_code, paper_code = resolve_branch_and_paper_codes(
        branch_param,
        paper_param or (student_profile.primary_paper.code if student_profile.primary_paper else "CS"),
    )

    engine = AnalyticsEngine(student_profile, branch_param=branch_code, paper_param=paper_code)

    payload = {
        "student_name": student_profile.full_name,
        "target_year": student_profile.target_gate_year,
        "primary_paper": paper_code or "CS",
        "branch_code": branch_code or "CSE",
        "overview": engine.get_overview_metrics(),
        "subjects": engine.get_subject_performance(),
        "recommendations": engine.get_recommendations(),
        "test_history": engine.get_test_history(),
    }

    return Response(payload, status=status.HTTP_200_OK)
