from django.contrib import admin

from apps.internship.models import (
    InternChapter,
    InternDailyTask,
    InternMediaAsset,
    InternModule,
    InternPointsTransaction,
    InternProfile,
    InternProject,
    InternSession,
    InternStep,
    InternStepSubmission,
    InternTaskSubmission,
    ProjectAssignment,
    ProjectDailyTask,
    ProjectSubmissionAttachment,
    ProjectTaskChecklist,
    ProjectTaskProgress,
    ProjectTaskSubmission,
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
admin.site.register(InternProject)
admin.site.register(ProjectDailyTask)
admin.site.register(ProjectTaskChecklist)
admin.site.register(ProjectAssignment)
admin.site.register(ProjectTaskProgress)
admin.site.register(ProjectTaskSubmission)
admin.site.register(ProjectSubmissionAttachment)
