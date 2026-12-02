from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    class Role(models.TextChoices):
        STUDENT = 'student', 'Student'
        ALUMNI = 'alumni', 'Alumni'
        ADMIN = 'admin', 'Admin'
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=150)
    role = models.CharField(max_length=12, choices=Role.choices, default=Role.STUDENT)
    phone = models.CharField(max_length=32, blank=True)
    bio = models.TextField(blank=True)
    department = models.CharField(max_length=100, blank=True)
    graduation_year = models.PositiveSmallIntegerField(null=True, blank=True)
    current_company = models.CharField(max_length=160, blank=True)
    designation = models.CharField(max_length=160, blank=True)
    linkedin_url = models.URLField(blank=True)
    skills = models.ManyToManyField('Skill', blank=True, related_name='people')
    USERNAME_FIELD = 'email'
    def save(self, *args, **kwargs):
        if self.is_superuser:
            self.role = self.Role.ADMIN
        super().save(*args, **kwargs)
    REQUIRED_FIELDS = ['username', 'name']

class Skill(models.Model):
    name = models.CharField(max_length=80, unique=True)
    def __str__(self): return self.name

class Job(models.Model):
    class Type(models.TextChoices):
        JOB = 'job', 'Job'
        INTERNSHIP = 'internship', 'Internship'
    title = models.CharField(max_length=180)
    company = models.CharField(max_length=180)
    description = models.TextField()
    type = models.CharField(max_length=16, choices=Type.choices, default=Type.JOB)
    location = models.CharField(max_length=180, blank=True)
    salary_min = models.PositiveIntegerField(null=True, blank=True)
    salary_max = models.PositiveIntegerField(null=True, blank=True)
    deadline = models.DateField(null=True, blank=True)
    skills_required = models.ManyToManyField(Skill, blank=True, related_name='jobs')
    posted_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='jobs')
    created_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

class Application(models.Model):
    class Status(models.TextChoices):
        SUBMITTED='submitted','Submitted'
        REVIEWING='reviewing','Reviewing'
        ACCEPTED='accepted','Accepted'
        REJECTED='rejected','Rejected'
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name='applications')
    applicant = models.ForeignKey(User, on_delete=models.CASCADE, related_name='applications')
    cover_letter = models.TextField(blank=True)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.SUBMITTED)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['job','applicant'], name='one_application_per_student_job')]

class Connection(models.Model):
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        ACCEPTED = 'accepted', 'Accepted'
        DECLINED = 'declined', 'Declined'
    requester = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_connections')
    recipient = models.ForeignKey(User, on_delete=models.CASCADE, related_name='received_connections')
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['requester','recipient'], name='unique_connection_request')]

class Story(models.Model):
    class Category(models.TextChoices):
        ACHIEVEMENT='achievement','Achievement'
        NEWS='news','News'
        BLOG='blog','Blog'
        DONATION='donation','Donation request'
    class Status(models.TextChoices):
        PENDING='pending','Pending review'
        APPROVED='approved','Approved'
        REJECTED='rejected','Rejected'
    title = models.CharField(max_length=200)
    content = models.TextField()
    category = models.CharField(max_length=20, choices=Category.choices, default=Category.NEWS)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='stories')
    created_at = models.DateTimeField(auto_now_add=True)
    is_featured = models.BooleanField(default=False)
