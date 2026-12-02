from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from django.db.models import Q
from rest_framework import generics, permissions, status
from rest_framework.permissions import IsAdminUser
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import Job, Application, Connection, Story, Skill
from .serializers import UserSerializer, RegisterSerializer, AdminUserSerializer, JobSerializer, ApplicationSerializer, ConnectionSerializer, StorySerializer, SkillSerializer
User = get_user_model()

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all(); serializer_class = RegisterSerializer; permission_classes = [permissions.AllowAny]
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data); serializer.is_valid(raise_exception=True); user = serializer.save()
        return Response({'user': UserSerializer(user).data}, status=status.HTTP_201_CREATED)

@api_view(['GET','PATCH','PUT'])
def me(request):
    if request.method == 'GET': return Response(UserSerializer(request.user).data)
    serializer = UserSerializer(request.user, data=request.data, partial=True); serializer.is_valid(raise_exception=True); serializer.save(); return Response(serializer.data)


class SkillListView(generics.ListAPIView):
    serializer_class = SkillSerializer
    permission_classes = [permissions.AllowAny]
    queryset = Skill.objects.order_by('name')

@api_view(['GET'])
def admin_overview(request):
    if request.user.role != 'admin' and not request.user.is_staff:
        return Response({'detail':'Admin access required.'}, status=403)
    return Response({
        'users': User.objects.count(),
        'students': User.objects.filter(role='student').count(),
        'alumni': User.objects.filter(role='alumni').count(),
        'jobs': Job.objects.filter(is_active=True).count(),
        'applications': Application.objects.count(),
        'stories': Story.objects.count(),
        'pending_stories': Story.objects.filter(status=Story.Status.PENDING).count(),
        'pending_connections': Connection.objects.filter(status=Connection.Status.PENDING, recipient__role='alumni').count(),
    })

@api_view(['GET','POST'])
@permission_classes([IsAdminUser])
def admin_users(request):
    if request.method == 'GET':
        queryset = User.objects.order_by('-date_joined')
        role = request.query_params.get('role')
        search = request.query_params.get('search')
        if role: queryset = queryset.filter(role=role)
        if search: queryset = queryset.filter(Q(name__icontains=search) | Q(email__icontains=search))
        return Response(AdminUserSerializer(queryset, many=True).data)
    serializer = AdminUserSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(AdminUserSerializer(serializer.save()).data, status=status.HTTP_201_CREATED)

@api_view(['PATCH','DELETE'])
@permission_classes([IsAdminUser])
def admin_user_detail(request, pk):
    target = get_object_or_404(User, pk=pk)
    if request.method == 'PATCH':
        serializer = AdminUserSerializer(target, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        return Response(AdminUserSerializer(serializer.save()).data)
    if target.pk == request.user.pk:
        return Response({'detail':'You cannot delete your own administrator account.'}, status=status.HTTP_400_BAD_REQUEST)
    target.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_story_queue(request):
    stories = Story.objects.select_related('author').order_by('status','-created_at')
    return Response(StorySerializer(stories, many=True).data)

@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def review_story(request, pk):
    story = get_object_or_404(Story, pk=pk)
    next_status = request.data.get('status')
    if next_status not in [Story.Status.APPROVED, Story.Status.REJECTED]:
        return Response({'detail':'Choose approve or reject.'}, status=status.HTTP_400_BAD_REQUEST)
    story.status = next_status
    story.save(update_fields=['status'])
    return Response(StorySerializer(story).data)

class JobListView(generics.ListCreateAPIView):
    serializer_class = JobSerializer
    def get_queryset(self):
        qs = Job.objects.filter(is_active=True).prefetch_related('skills_required','applications')
        params = self.request.query_params
        if params.get('search'): qs = qs.filter(Q(title__icontains=params['search']) | Q(company__icontains=params['search']) | Q(description__icontains=params['search']))
        if params.get('location'): qs = qs.filter(location__icontains=params['location'])
        if params.get('type'): qs = qs.filter(type=params['type'])
        if params.get('skill'): qs = qs.filter(skills_required__name__iexact=params['skill'])
        if self.request.user.is_authenticated and self.request.user.role == 'student' and params.get('matched') != '0':
            qs = qs.filter(skills_required__in=self.request.user.skills.all()).distinct()
        return qs.order_by('-created_at')
    def get_permissions(self):
        return [permissions.IsAuthenticated() if self.request.method == 'POST' else permissions.AllowAny()]
    def create(self, request, *args, **kwargs):
        if request.user.role not in ['alumni','admin'] and not request.user.is_staff: return Response({'detail':'Only alumni and admins can post jobs.'}, status=403)
        payload = request.data.copy()
        salary = payload.pop('salary_range', None)
        if salary:
            payload['salary_min'] = salary.get('min'); payload['salary_max'] = salary.get('max')
        serializer = self.get_serializer(data=payload); serializer.is_valid(raise_exception=True); self.perform_create(serializer)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class JobDetailView(generics.RetrieveAPIView):
    queryset = Job.objects.filter(is_active=True).prefetch_related('skills_required','applications'); serializer_class = JobSerializer; permission_classes = [permissions.AllowAny]

@api_view(['DELETE'])
def admin_delete_job(request, pk):
    if request.user.role != User.Role.ADMIN and not request.user.is_staff:
        return Response({'detail':'Admin access required.'}, status=status.HTTP_403_FORBIDDEN)
    job = get_object_or_404(Job, pk=pk)
    job.is_active = False
    job.save(update_fields=['is_active'])
    return Response(status=status.HTTP_204_NO_CONTENT)

@api_view(['POST'])
def apply_job(request, pk):
    if request.user.role != 'student': return Response({'detail':'Only students can apply for jobs.'}, status=403)
    job = get_object_or_404(Job, pk=pk, is_active=True)
    app, created = Application.objects.get_or_create(job=job, applicant=request.user, defaults={'cover_letter':request.data.get('cover_letter','')})
    if not created: return Response({'detail':'You have already applied.'}, status=400)
    return Response(ApplicationSerializer(app).data, status=201)


class JobApplicationsView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    def get_queryset(self):
        job = get_object_or_404(Job, pk=self.kwargs['pk'])
        if job.posted_by_id != self.request.user.id and self.request.user.role != 'admin' and not self.request.user.is_staff:
            return Application.objects.none()
        return job.applications.select_related('job','applicant').order_by('-created_at')

@api_view(['PATCH'])
def update_application_status(request, pk):
    application = get_object_or_404(Application.objects.select_related('job'), pk=pk)
    if application.job.posted_by_id != request.user.id and request.user.role != 'admin' and not request.user.is_staff:
        return Response({'detail':'Only the job poster or an admin can update this application.'}, status=403)
    status_value = request.data.get('status')
    if status_value not in Application.Status.values:
        return Response({'detail':'Choose a valid application status.'}, status=400)
    application.status = status_value
    application.save(update_fields=['status'])
    return Response(ApplicationSerializer(application).data)

class MyApplicationsView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    def get_queryset(self): return Application.objects.filter(applicant=self.request.user).select_related('job')

class AlumniDetailView(generics.RetrieveAPIView):
    serializer_class = UserSerializer; permission_classes = [permissions.IsAuthenticated]
    queryset = User.objects.filter(role='alumni').prefetch_related('skills')

class DirectoryView(generics.ListAPIView):
    serializer_class = UserSerializer; permission_classes = [permissions.AllowAny]
    def get_queryset(self):
        qs = User.objects.filter(role='alumni').prefetch_related('skills')
        search = self.request.query_params.get('search')
        if search: qs = qs.filter(Q(name__icontains=search)|Q(current_company__icontains=search)|Q(designation__icontains=search)|Q(skills__name__icontains=search)).distinct()
        for param, field in [('department','department'),('graduation_year','graduation_year'),('company','current_company')]:
            value = self.request.query_params.get(param)
            if value: qs = qs.filter(**{f'{field}__icontains' if field != 'graduation_year' else field:value})
        return qs.order_by('name')

class ConnectionRequestsView(generics.ListAPIView):
    serializer_class = ConnectionSerializer
    def get_queryset(self):
        user = self.request.user
        if user.role == User.Role.ALUMNI:
            return Connection.objects.filter(recipient=user).select_related('requester','recipient').prefetch_related('requester__skills').order_by('-created_at')
        if user.role == User.Role.STUDENT:
            return Connection.objects.filter(requester=user).select_related('requester','recipient').prefetch_related('requester__skills').order_by('-created_at')
        return Connection.objects.none()

@api_view(['PATCH'])
def respond_to_connection(request, pk):
    connection = get_object_or_404(Connection, pk=pk)
    if request.user.role != User.Role.ALUMNI or connection.recipient_id != request.user.id:
        return Response({'detail':'Only the recipient alumni can respond to this request.'}, status=status.HTTP_403_FORBIDDEN)
    next_status = request.data.get('status')
    if next_status not in [Connection.Status.ACCEPTED, Connection.Status.DECLINED]:
        return Response({'detail':'Choose accept or decline.'}, status=status.HTTP_400_BAD_REQUEST)
    connection.status = next_status
    connection.save(update_fields=['status'])
    return Response(ConnectionSerializer(connection).data)

@api_view(['POST'])
def connect(request, pk):
    if request.user.pk == int(pk): return Response({'detail':'You cannot connect to yourself.'}, status=400)
    recipient = get_object_or_404(User, pk=pk, role='alumni')
    connection, created = Connection.objects.get_or_create(requester=request.user, recipient=recipient)
    return Response(ConnectionSerializer(connection).data, status=201 if created else 200)

class StoryListView(generics.ListCreateAPIView):
    serializer_class = StorySerializer; permission_classes = [permissions.AllowAny]
    def get_queryset(self):
        qs = Story.objects.filter(status=Story.Status.APPROVED).select_related('author').order_by('-is_featured','-created_at')
        category = self.request.query_params.get('category')
        if category: qs = qs.filter(category=category)
        search = self.request.query_params.get('search')
        if search: qs = qs.filter(Q(title__icontains=search)|Q(content__icontains=search))
        return qs
    def get_permissions(self): return [permissions.IsAuthenticated()] if self.request.method == 'POST' else [permissions.AllowAny()]
    def create(self, request, *args, **kwargs):
        if request.user.role not in ['alumni','admin'] and not request.user.is_staff: return Response({'detail':'Only alumni and admins can publish stories.'}, status=403)
        return super().create(request,*args,**kwargs)
    def perform_create(self, serializer): serializer.save(author=self.request.user)

class StoryDetailView(generics.RetrieveAPIView):
    queryset = Story.objects.select_related('author'); serializer_class = StorySerializer; permission_classes = [permissions.AllowAny]
