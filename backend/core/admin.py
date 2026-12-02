from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Skill, Job, Application, Connection, Story
admin.site.register(User, UserAdmin)
admin.site.register([Skill, Job, Application, Connection, Story])
