from django.contrib import admin

from apps.internship.models import (
    InternChapter,
    InternDailyTask,
    InternMediaAsset,
    InternModule,
    InternPointsTransaction,
    InternProfile,
    InternSession,
    InternStep,
    InternStepSubmission,
    InternTaskSubmission,
)

admin.site.register(InternProfile)
admin.site.register(InternSession)
admin.site.register(InternModule)
admin.site.register(InternChapter)
admin.site.register(InternStep)
admin.site.register(InternMediaAsset)
admin.site.register(InternStepSubmission)
admin.site.register(InternDailyTask)
admin.site.register(InternTaskSubmission)
admin.site.register(InternPointsTransaction)
