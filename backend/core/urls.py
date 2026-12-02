from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView
from .views import RegisterView, me, AlumniDetailView, SkillListView, admin_overview, admin_users, admin_user_detail, admin_story_queue, review_story, JobListView, JobDetailView, admin_delete_job, apply_job, JobApplicationsView, update_application_status, MyApplicationsView, DirectoryView, ConnectionRequestsView, respond_to_connection, connect, StoryListView, StoryDetailView

urlpatterns = [
    path('auth/register', RegisterView.as_view()), path('auth/me', me), path('skills', SkillListView.as_view()), path('admin/overview', admin_overview), path('admin/users', admin_users), path('admin/users/<int:pk>', admin_user_detail), path('admin/stories', admin_story_queue), path('admin/stories/<int:pk>/review', review_story),
    path('jobs', JobListView.as_view()), path('jobs/<int:pk>', JobDetailView.as_view()), path('admin/jobs/<int:pk>', admin_delete_job), path('jobs/<int:pk>/apply', apply_job), path('jobs/<int:pk>/applications', JobApplicationsView.as_view()),
    path('applications/mine', MyApplicationsView.as_view()), path('applications/<int:pk>', update_application_status), path('directory', DirectoryView.as_view()), path('connections/requests', ConnectionRequestsView.as_view()), path('connections/requests/<int:pk>', respond_to_connection), path('alumni/<int:pk>', AlumniDetailView.as_view()), path('alumni/<int:pk>/connect', connect),
    path('stories', StoryListView.as_view()), path('stories/<int:pk>', StoryDetailView.as_view()),
]
