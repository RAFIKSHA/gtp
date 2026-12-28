from django.urls import path

from apps.internship import project_views, views

urlpatterns = [
    # Auth
    path("auth/login/", views.intern_login, name="intern-login"),
    path("auth/refresh/", views.intern_refresh, name="intern-refresh"),
    path("auth/logout/", views.intern_logout, name="intern-logout"),
    path("auth/me/", views.intern_me, name="intern-me"),

    # Media asset serving
    path("media/<uuid:asset_id>/", views.intern_media_serve, name="intern-media-serve"),

    # Student portal
    path("student/dashboard/", views.student_dashboard, name="intern-student-dashboard"),
    path("student/curriculum/", views.student_curriculum, name="intern-student-curriculum"),
    path("student/steps/<uuid:step_id>/submit/", views.student_submit_step, name="intern-submit-step"),
    path("student/chapters/<uuid:chapter_id>/assessment/", views.student_save_chapter_assessment, name="intern-save-chapter-assessment"),
    path("student/tasks/", views.student_daily_tasks, name="intern-student-tasks"),
    path("student/tasks/<uuid:task_id>/submit/", views.student_submit_daily_task, name="intern-submit-task"),
    path("student/submissions/", views.student_submissions_list, name="intern-student-submissions"),
    path("leaderboard/", views.intern_leaderboard, name="intern-leaderboard"),

    # Admin portal
    path("admin/overview/", views.admin_dashboard_overview, name="intern-admin-overview"),
    path("admin/students/", views.admin_students_list_create, name="intern-admin-students"),
    path("admin/students/<uuid:intern_id>/", views.admin_student_detail, name="intern-admin-student-detail"),
    path("admin/students/<uuid:intern_id>/progress/", views.admin_student_progress, name="intern-admin-student-progress"),
    path("admin/modules/", views.admin_modules_list_create, name="intern-admin-modules"),
    path("admin/modules/reorder/", views.admin_modules_reorder, name="intern-admin-modules-reorder"),
    path("admin/modules/bulk-visibility/", views.admin_modules_bulk_visibility, name="intern-admin-modules-bulk-visibility"),
    path("admin/modules/<uuid:module_id>/", views.admin_module_detail, name="intern-admin-module-detail"),
    path("admin/chapters/", views.admin_chapters_create, name="intern-admin-chapters-create"),
    path("admin/chapters/reorder/", views.admin_chapters_reorder, name="intern-admin-chapters-reorder"),
    path("admin/chapters/<uuid:chapter_id>/", views.admin_chapter_detail, name="intern-admin-chapter-detail"),
    path("admin/steps/", views.admin_steps_create, name="intern-admin-steps-create"),
    path("admin/steps/reorder/", views.admin_steps_reorder, name="intern-admin-steps-reorder"),
    path("admin/steps/<uuid:step_id>/", views.admin_step_detail, name="intern-admin-step-detail"),
    path("admin/media/upload/", views.admin_upload_learning_media, name="intern-admin-media-upload"),
    path("admin/tasks/", views.admin_tasks_list_create, name="intern-admin-tasks"),
    path("admin/tasks/<uuid:task_id>/", views.admin_task_detail, name="intern-admin-task-detail"),
    path("admin/submissions/", views.admin_submissions_list, name="intern-admin-submissions"),
    path("admin/submissions/step/<uuid:submission_id>/review/", views.admin_review_step_submission, name="intern-admin-review-step"),
    path("admin/submissions/task/<uuid:submission_id>/review/", views.admin_review_task_submission, name="intern-admin-review-task"),
    path("admin/points/", views.admin_points_manage, name="intern-admin-points"),

    # Project-based daily task system - Admin
    path("admin/projects/", project_views.admin_projects_list_create, name="intern-admin-projects"),
    path("admin/projects/<uuid:project_id>/", project_views.admin_project_detail, name="intern-admin-project-detail"),
    path("admin/projects/<uuid:project_id>/tasks/", project_views.admin_project_task_create, name="intern-admin-project-task-create"),
    path("admin/projects/<uuid:project_id>/tasks/bulk/", project_views.admin_project_tasks_bulk_create, name="intern-admin-project-tasks-bulk"),
    path("admin/projects/<uuid:project_id>/tasks/reorder/", project_views.admin_project_tasks_reorder, name="intern-admin-project-tasks-reorder"),
    path("admin/projects/tasks/<uuid:task_id>/", project_views.admin_project_task_detail, name="intern-admin-project-task-detail"),
    path("admin/projects/<uuid:project_id>/assign/", project_views.admin_project_assign_interns, name="intern-admin-project-assign"),
    path("admin/projects/assignments/<uuid:assignment_id>/progress/", project_views.admin_project_assignment_detail, name="intern-admin-assignment-progress"),
    path("admin/projects/assignments/<uuid:assignment_id>/unlock-next/", project_views.admin_assignment_unlock_next_day, name="intern-admin-assignment-unlock-next"),
    path("admin/projects/assignments/<uuid:assignment_id>/lock-future/", project_views.admin_assignment_lock_future_tasks, name="intern-admin-assignment-lock-future"),
    path("admin/projects/assignments/<uuid:assignment_id>/tasks/<uuid:task_id>/unlock/", project_views.admin_assignment_unlock_task, name="intern-admin-assignment-unlock-task"),
    path("admin/projects/assignments/<uuid:assignment_id>/tasks/<uuid:task_id>/lock/", project_views.admin_assignment_lock_task, name="intern-admin-assignment-lock-task"),
    path("admin/projects/assignments/<uuid:assignment_id>/tasks/<uuid:task_id>/reopen/", project_views.admin_assignment_reopen_task, name="intern-admin-assignment-reopen-task"),
    path("admin/projects/submissions/", project_views.admin_project_submissions_list, name="intern-admin-project-submissions"),
    path("admin/projects/submissions/<uuid:submission_id>/review/", project_views.admin_review_project_submission, name="intern-admin-project-submission-review"),

    # Project-based daily task system - Student
    path("student/projects/", project_views.student_projects_list, name="intern-student-projects"),
    path("student/projects/<uuid:assignment_id>/", project_views.student_project_detail, name="intern-student-project-detail"),
    path("student/projects/<uuid:assignment_id>/tasks/<uuid:task_id>/", project_views.student_project_task_detail, name="intern-student-project-task-detail"),
    path("student/projects/<uuid:assignment_id>/tasks/<uuid:task_id>/checklist/", project_views.student_project_task_checklist, name="intern-student-project-task-checklist"),
    path("student/projects/<uuid:assignment_id>/tasks/<uuid:task_id>/submit/", project_views.student_project_task_submit, name="intern-student-project-task-submit"),
]
