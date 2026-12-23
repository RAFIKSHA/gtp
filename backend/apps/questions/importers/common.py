"""
Shared idempotent importer utility for GATE CSE Programming & Data Structures PYQs.
"""

from django.db import transaction


def import_cs_ds_pyqs(
    *,
    questions,
    pyq_year,
    extra_topics=(),
    apps_registry=None,
    only_if_subject_exists=False,
):
    """
    Idempotently ensures CS/CSE Programming & Data Structures metadata and topics,
    then upserts all PYQ records keyed by `external_key` inside a single transaction.
    """
    from apps.questions.importers.gate_2025_ds import DS_TOPICS_SPEC

    if apps_registry is not None:
        GatePaper = apps_registry.get_model("academics", "GatePaper")
        Branch = apps_registry.get_model("academics", "Branch")
        Subject = apps_registry.get_model("academics", "Subject")
        Topic = apps_registry.get_model("academics", "Topic")
        Question = apps_registry.get_model("questions", "Question")
    else:
        from apps.academics.models import Branch, GatePaper, Subject, Topic
        from apps.questions.models import Question

    if only_if_subject_exists and not Subject.objects.filter(
        slug="programming-and-data-structures"
    ).exists():
        return {"topics_ensured": 0, "created": 0, "updated": 0, "skipped": True}

    with transaction.atomic():
        cs_paper, _ = GatePaper.objects.get_or_create(
            code="CS",
            defaults={
                "name": "Computer Science and Information Technology",
                "is_active": True,
            },
        )
        cse_branch, _ = Branch.objects.get_or_create(
            code="CSE",
            defaults={
                "name": "Computer Science & Engineering",
                "slug": "computer-science-engineering",
                "is_active": True,
                "is_published": True,
            },
        )

        subject = Subject.objects.filter(slug="programming-and-data-structures").first()
        if not subject:
            subject = Subject.objects.create(
                branch=cse_branch,
                paper=cs_paper,
                code="CS-PDS",
                name="Programming and Data Structures",
                slug="programming-and-data-structures",
                order_index=5,
                description="C programming, recursion, arrays, stacks, queues, linked lists, trees, binary heaps, hashing & graphs.",
                icon_name="Code2",
                is_active=True,
                is_published=True,
            )

        topic_map = {}
        topics_ensured = 0
        for t in list(DS_TOPICS_SPEC) + list(extra_topics):
            topic_obj, _ = Topic.objects.get_or_create(
                subject=subject,
                slug=t["slug"],
                defaults={
                    "name": t["name"],
                    "order_index": t["order_index"],
                    "summary": t["summary"],
                    "is_active": True,
                    "is_published": True,
                },
            )
            if not topic_obj.is_active or not topic_obj.is_published:
                topic_obj.is_active = True
                topic_obj.is_published = True
                topic_obj.save(update_fields=["is_active", "is_published"])
            topic_map[t["slug"]] = topic_obj
            topics_ensured += 1

        created_count = 0
        updated_count = 0
        for q in questions:
            topic_obj = topic_map[q["topic_slug"]]
            _, created = Question.objects.update_or_create(
                external_key=q["external_key"],
                defaults={
                    "topic": topic_obj,
                    "question_type": q["question_type"],
                    "statement": q["statement"],
                    "options": q["options"],
                    "correct_answer": q["correct_answer"],
                    "detailed_explanation": q["detailed_explanation"],
                    "marks": q["marks"],
                    "negative_mark": q["negative_mark"],
                    "is_pyq": True,
                    "pyq_year": pyq_year,
                    "difficulty": q["difficulty"],
                    "exam_name": "GATE",
                    "paper_set": q["paper_set"],
                    "question_number": q["question_number"],
                    "subtopic": q["subtopic"],
                    "source_reference": q["source_reference"],
                    "verification_status": q["verification_status"],
                },
            )
            if created:
                created_count += 1
            else:
                updated_count += 1

    return {
        "topics_ensured": topics_ensured,
        "created": created_count,
        "updated": updated_count,
        "skipped": False,
    }

