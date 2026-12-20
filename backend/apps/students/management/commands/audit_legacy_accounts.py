from django.core.management.base import BaseCommand
from apps.students.models import StudentProfile


class Command(BaseCommand):
    help = "Non-destructively audits legacy unlinked GATE StudentProfile accounts and their preserved progress."

    def handle(self, *args, **options):
        total = StudentProfile.objects.count()
        linked = StudentProfile.objects.filter(central_user_id__isnull=False).count()
        unlinked_qs = StudentProfile.objects.filter(central_user_id__isnull=True).select_related("user")

        self.stdout.write(f"Total StudentProfiles: {total} (Linked: {linked}, Unlinked: {unlinked_qs.count()})")
        for prof in unlinked_qs:
            attempts = prof.attempts.count()
            bookmarks = prof.bookmarks.count()
            tests = prof.mock_test_attempts.count()
            topics = prof.topic_progress.filter(is_completed=True).count()
            self.stdout.write(
                f"  - Profile {prof.id} | email={prof.email!r} | username={prof.user.username!r} | "
                f"attempts={attempts}, bookmarks={bookmarks}, mock_tests={tests}, topics_done={topics}"
            )
