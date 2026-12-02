from rest_framework import serializers
from django.utils import timezone
from .models import User, Skill, Job, Application, Connection, Story

class SkillSerializer(serializers.ModelSerializer):
    class Meta: model = Skill; fields = ['id','name']

class SkillNamesField(serializers.Field):
    def to_representation(self, value):
        return list(value.values_list('name', flat=True))
    def to_internal_value(self, data):
        if not isinstance(data, list) or any(not isinstance(name, str) for name in data):
            raise serializers.ValidationError('Provide skills as a list of names.')
        return [name.strip() for name in data if name.strip()]

class UserSerializer(serializers.ModelSerializer):
    skills = SkillNamesField(required=False)
    class Meta:
        model = User
        fields = ['id','name','email','role','phone','bio','department','graduation_year','current_company','designation','linkedin_url','skills']
        read_only_fields = ['id','role','email']
    def update(self, instance, validated_data):
        skills = validated_data.pop('skills', None)
        instance = super().update(instance, validated_data)
        if skills is not None:
            resolved = [Skill.objects.get_or_create(name=name.strip())[0] for name in skills]
            instance.skills.set(resolved)
        return instance

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    skills = serializers.ListField(child=serializers.CharField(max_length=80), required=False)
    class Meta:
        model = User
        fields = ['id','username','name','email','password','role','phone','department','graduation_year','skills']
        extra_kwargs = {'username': {'required': False}}
    def create(self, validated_data):
        skill_names = validated_data.pop('skills', [])
        username = validated_data.pop('username', validated_data['email'])
        user = User.objects.create_user(username=username, **validated_data)
        for name in skill_names:
            skill, _ = Skill.objects.get_or_create(name=name.strip())
            user.skills.add(skill)
        return user
    def validate_role(self, value):
        if value not in ['student', 'alumni']:
            raise serializers.ValidationError('Choose Student or Alumni.')
        return value

class AdminUserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8, required=False)
    class Meta:
        model = User
        fields = ['id','name','email','role','phone','department','graduation_year','current_company','designation','password','date_joined']
        read_only_fields = ['id','date_joined']
    def validate(self, attrs):
        if self.instance is None and not attrs.get('password'):
            raise serializers.ValidationError({'password':'A password is required when creating a user.'})
        return attrs
    def create(self, validated_data):
        email = validated_data['email']
        password = validated_data.pop('password')
        role = validated_data.get('role')
        return User.objects.create_user(username=email, password=password, is_staff=role == User.Role.ADMIN, **validated_data)
    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        if 'email' in validated_data:
            instance.username = validated_data['email']
        for field, value in validated_data.items():
            setattr(instance, field, value)
        if 'role' in validated_data:
            instance.is_staff = validated_data['role'] == User.Role.ADMIN
        if password:
            instance.set_password(password)
        instance.save()
        return instance

class JobSerializer(serializers.ModelSerializer):
    posted_by = serializers.CharField(source='posted_by.name', read_only=True)
    skills_required = SkillNamesField(required=False)
    salary_range = serializers.SerializerMethodField()
    applications_count = serializers.IntegerField(source='applications.count', read_only=True)
    matching_skills = serializers.SerializerMethodField()
    match_score = serializers.SerializerMethodField()
    class Meta:
        model = Job
        fields = ['id','title','company','description','type','location','salary_min','salary_max','salary_range','deadline','skills_required','posted_by','created_at','applications_count','matching_skills','match_score']
        read_only_fields = ['id','posted_by','created_at']
    def validate_deadline(self, value):
        if value and value < timezone.localdate():
            raise serializers.ValidationError('The application deadline cannot be in the past.')
        return value
    def get_salary_range(self, obj): return {'min': obj.salary_min, 'max': obj.salary_max}
    def get_matching_skills(self, obj):
        user = self.context['request'].user
        return list(obj.skills_required.filter(people=user).values_list('name', flat=True)) if user.is_authenticated else []
    def get_match_score(self, obj):
        user = self.context['request'].user
        required = set(obj.skills_required.values_list('name', flat=True))
        if not user.is_authenticated or not required: return 0
        matched = set(user.skills.values_list('name', flat=True)) & required
        return round(100 * len(matched) / len(required))
    def create(self, validated_data):
        names = validated_data.pop('skills_required', [])
        validated_data['posted_by'] = self.context['request'].user
        job = Job.objects.create(**validated_data)
        for name in names:
            skill, _ = Skill.objects.get_or_create(name=name.strip())
            job.skills_required.add(skill)
        return job

class ApplicationSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(source='job.title', read_only=True)
    company = serializers.CharField(source='job.company', read_only=True)
    applicant_name = serializers.CharField(source='applicant.name', read_only=True)
    class Meta:
        model = Application
        fields = ['id','job','job_title','company','applicant','applicant_name','cover_letter','status','created_at']
        read_only_fields = ['id','applicant','status','created_at']

class ConnectionSerializer(serializers.ModelSerializer):
    recipient_name = serializers.CharField(source='recipient.name', read_only=True)
    requester_name = serializers.CharField(source='requester.name', read_only=True)
    requester_department = serializers.CharField(source='requester.department', read_only=True)
    requester_graduation_year = serializers.IntegerField(source='requester.graduation_year', read_only=True, allow_null=True)
    requester_designation = serializers.CharField(source='requester.designation', read_only=True)
    requester_current_company = serializers.CharField(source='requester.current_company', read_only=True)
    requester_skills = SkillNamesField(source='requester.skills', read_only=True)
    recipient_designation = serializers.CharField(source='recipient.designation', read_only=True)
    recipient_current_company = serializers.CharField(source='recipient.current_company', read_only=True)
    class Meta:
        model = Connection
        fields = ['id','requester','requester_name','requester_department','requester_graduation_year','requester_designation','requester_current_company','requester_skills','recipient','recipient_name','recipient_designation','recipient_current_company','status','created_at']
        read_only_fields = ['id','requester','created_at','status']

class StorySerializer(serializers.ModelSerializer):
    author = serializers.CharField(source='author.name', read_only=True)
    class Meta:
        model = Story
        fields = ['id','title','content','category','author','created_at','is_featured','status']
        read_only_fields = ['id','author','created_at','is_featured','status']
