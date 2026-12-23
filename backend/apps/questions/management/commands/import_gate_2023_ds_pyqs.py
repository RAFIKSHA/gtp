from django.core.management.base import BaseCommand
from apps.questions.importers.gate_2023_ds import (
    GATE_2023_CS_DS_QUESTIONS,
    import_gate_2023_cse_ds_pyqs,
)


class Command(BaseCommand):
    help = "Idempotently imports verified GATE 2023 CSE Programming & Data Structures PYQs into the existing PYQ module."

    def handle(self, *args, **options):
        self.stdout.write(
            self.style.NOTICE(
                f"Importing {len(GATE_2023_CS_DS_QUESTIONS)} verified GATE 2023 CSE Programming & Data Structures PYQs..."
            )
        )
        summary = import_gate_2023_cse_ds_pyqs(only_if_subject_exists=False)
        self.stdout.write(
            self.style.SUCCESS(
                f"Done: {summary['topics_ensured']} DS topics ensured, "
                f"{summary['created']} created, {summary['updated']} updated."
            )
        )

