from django.core.management.base import BaseCommand
from django.db import transaction

from apps.internship.models import (
    InternChapter,
    InternModule,
    InternProfile,
    InternStep,
)
from apps.internship.syllabus_data_science import get_data_science_curriculum_payload


@transaction.atomic
def import_data_science_curriculum() -> dict:
    """
    Idempotently imports the 15-subject Data Science Internship curriculum.
    Existing subjects keep any admin-customized visibility/order_index.
    """
    admin_profile = InternProfile.objects.filter(role="admin").first()

    # Keep earlier starter module at order 16 if still at order 1 so Subject 01..15 start at 1..15
    starter = InternModule.objects.filter(slug="modern-backend-api-engineering", order_index=1).first()
    if starter:
        starter.order_index = 16
        starter.save(update_fields=["order_index", "updated_at"])

    payload = get_data_science_curriculum_payload()
    created_subjects = 0
    created_modules = 0
    created_steps = 0

    for subj_data in payload:
        mod, mod_created = InternModule.objects.get_or_create(
            slug=subj_data["slug"],
            defaults={
                "title": subj_data["title"],
                "description": subj_data["description"],
                "track": subj_data["track"],
                "order_index": subj_data["order_index"],
                "estimated_hours": subj_data["estimated_hours"],
                "is_published": True,
                "created_by": admin_profile,
            },
        )
        if mod_created:
            created_subjects += 1

        for ch_data in subj_data["chapters"]:
            ch, ch_created = InternChapter.objects.get_or_create(
                module=mod,
                slug=ch_data["slug"],
                defaults={
                    "title": ch_data["title"],
                    "summary": ch_data["summary"],
                    "order_index": ch_data["order_index"],
                    "is_published": True,
                },
            )
            if ch_created:
                created_modules += 1

            existing_titles = set(
                InternStep.objects.filter(chapter=ch).values_list("title", flat=True)
            )
            new_steps = []
            for st_data in ch_data["steps"]:
                if st_data["title"] not in existing_titles:
                    new_steps.append(
                        InternStep(
                            chapter=ch,
                            title=st_data["title"],
                            order_index=st_data["order_index"],
                            points_reward=st_data["points_reward"],
                            learning_objective=st_data["learning_objective"],
                            practical_instructions=st_data["practical_instructions"],
                            step_by_step_guide=st_data["step_by_step_guide"],
                            code_snippets=st_data["code_snippets"],
                            ide_instructions=st_data["ide_instructions"],
                            expected_output=st_data["expected_output"],
                            common_errors=st_data["common_errors"],
                            is_published=True,
                        )
                    )
            if new_steps:
                InternStep.objects.bulk_create(new_steps)
                created_steps += len(new_steps)

    return {
        "created_subjects": created_subjects,
        "created_modules": created_modules,
        "created_steps": created_steps,
    }


class Command(BaseCommand):
    help = "Idempotently imports the complete 15-subject Data Science Internship curriculum."

    def handle(self, *args, **options):
        stats = import_data_science_curriculum()
        self.stdout.write(
            self.style.SUCCESS(
                f"Data Science syllabus import complete: "
                f"subjects={stats['created_subjects']}, "
                f"modules={stats['created_modules']}, "
                f"steps={stats['created_steps']}"
            )
        )
