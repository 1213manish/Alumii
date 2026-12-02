from datetime import timedelta
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone
from core.models import Application, Connection, Job, Skill, Story, User

class Command(BaseCommand):
    help = 'Create local demo accounts and populated sample portal content (DEBUG only).'

    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError('Demo data can only be created when DEBUG is enabled.')

        today = timezone.localdate()
        account_data = [
            {'email':'admin@example.com','name':'Demo Admin','role':User.Role.ADMIN,'department':'Career Services'},
            {'email':'alumni@example.com','name':'Aarav Mehta','role':User.Role.ALUMNI,'department':'Computer Science','graduation_year':2018,'current_company':'Northstar Labs','designation':'Engineering Manager','bio':'LPU alumnus building developer tools and helping early career engineers grow.'},
            {'email':'riya.sharma@example.com','name':'Riya Sharma','role':User.Role.ALUMNI,'department':'Computer Science','graduation_year':2020,'current_company':'Brightside AI','designation':'Machine Learning Engineer','bio':'I work on applied AI products and enjoy sharing practical project advice with students.'},
            {'email':'kabir.singh@example.com','name':'Kabir Singh','role':User.Role.ALUMNI,'department':'Business','graduation_year':2017,'current_company':'Horizon Consulting','designation':'Strategy Consultant','bio':'Helping teams turn research and data into useful business decisions.'},
            {'email':'meera.nair@example.com','name':'Meera Nair','role':User.Role.ALUMNI,'department':'Design','graduation_year':2019,'current_company':'Pixel & Form','designation':'Product Designer','bio':'Product designer focused on accessible digital experiences and early career mentorship.'},
            {'email':'student@example.com','name':'Aanya Verma','role':User.Role.STUDENT,'department':'Computer Science','graduation_year':2027,'bio':'Final year student interested in software engineering, data, and building useful products.'},
        ]
        users = {}
        for fields in account_data:
            email = fields['email']
            user, _ = User.objects.get_or_create(email=email, defaults={'username':email, **fields})
            for key, value in fields.items():
                setattr(user, key, value)
            user.username = email
            user.is_active = True
            user.is_staff = fields['role'] == User.Role.ADMIN
            user.is_superuser = fields['role'] == User.Role.ADMIN
            user.set_password('password')
            user.save()
            users[email] = user

        skill_names = ['Python','Django','React','JavaScript','SQL','Machine Learning','Figma','Communication','Data Analysis','Excel','Product Management']
        skills = {name:Skill.objects.get_or_create(name=name)[0] for name in skill_names}
        users['student@example.com'].skills.set([skills[name] for name in ['Python','React','SQL','Data Analysis','Communication']])
        for email, names in {
            'alumni@example.com':['Python','Django','React','JavaScript'],
            'riya.sharma@example.com':['Python','Machine Learning','SQL','Data Analysis'],
            'kabir.singh@example.com':['Excel','SQL','Communication','Data Analysis'],
            'meera.nair@example.com':['Figma','Product Management','Communication'],
        }.items():
            users[email].skills.set([skills[name] for name in names])

        jobs = [
            ('Frontend Developer Intern','Northstar Labs',Job.Type.INTERNSHIP,'Hybrid · Bengaluru',650000,900000,['React','JavaScript','Communication'],'Build product features with a small engineering team. Pair with experienced developers, contribute to customer facing work, and grow your frontend skills.'),
            ('Junior Python Developer','Northstar Labs',Job.Type.JOB,'On-site · Bengaluru',800000,1200000,['Python','Django','SQL'],'Help build reliable APIs and internal tools. This role is a fit for a curious developer with a strong Python foundation and a few projects to discuss.'),
            ('Data Analyst Associate','Horizon Consulting',Job.Type.JOB,'Hybrid · Gurugram',700000,1100000,['SQL','Data Analysis','Excel'],'Work with project teams to clean datasets, build useful reports, and explain findings clearly to clients.'),
            ('Machine Learning Intern','Brightside AI',Job.Type.INTERNSHIP,'Remote · India',500000,750000,['Python','Machine Learning','SQL'],'Support model experiments and data preparation for applied AI features. Previous course or personal projects are welcome.'),
            ('Product Design Intern','Pixel & Form',Job.Type.INTERNSHIP,'On-site · Mumbai',450000,650000,['Figma','Communication','Product Management'],'Help research user needs, prototype new ideas, and polish flows with designers and engineers.'),
            ('Business Intelligence Analyst','Horizon Consulting',Job.Type.JOB,'Hybrid · Gurugram',900000,1400000,['SQL','Data Analysis','Communication'],'Turn business questions into analysis and dashboards. Present recommendations to cross functional stakeholders.'),
            ('Graduate Software Engineer','Brightside AI',Job.Type.JOB,'Hybrid · Hyderabad',1000000,1600000,['Python','React','SQL'],'Join a graduate engineering cohort shipping features across our data platform and customer applications.'),
        ]
        job_records = {}
        posters = ['alumni@example.com','alumni@example.com','kabir.singh@example.com','riya.sharma@example.com','meera.nair@example.com','kabir.singh@example.com','riya.sharma@example.com']
        for index, (title, company, kind, location, low, high, required, description) in enumerate(jobs):
            job, _ = Job.objects.get_or_create(title=title, company=company, defaults={
                'description':description,'type':kind,'location':location,'salary_min':low,'salary_max':high,
                'deadline':today + timedelta(days=14 + index * 3),'posted_by':users[posters[index]],
            })
            job.description = description
            job.type = kind
            job.location = location
            job.salary_min = low
            job.salary_max = high
            job.deadline = today + timedelta(days=14 + index * 3)
            job.posted_by = users[posters[index]]
            job.is_active = True
            job.save()
            job.skills_required.set([skills[name] for name in required])
            job_records[title] = job

        student = users['student@example.com']
        for title, status in [
            ('Junior Python Developer',Application.Status.REVIEWING),
            ('Data Analyst Associate',Application.Status.SUBMITTED),
            ('Graduate Software Engineer',Application.Status.ACCEPTED),
            ('Machine Learning Intern',Application.Status.REJECTED),
        ]:
            application, _ = Application.objects.get_or_create(job=job_records[title], applicant=student, defaults={'cover_letter':'I am excited to apply. My coursework and projects have given me hands-on experience with the listed skills.'})
            application.status = status
            application.save(update_fields=['status'])

        alumni = [users[email] for email in ['alumni@example.com','riya.sharma@example.com','kabir.singh@example.com','meera.nair@example.com']]
        for member in alumni:
            Connection.objects.get_or_create(requester=student, recipient=member)

        stories = [
            ('From classroom projects to shipping software','Aarav shares how building small projects and asking for code reviews helped him land his first engineering role.','blog','alumni@example.com'),
            ('LPU alumni team launches an applied AI lab','Brightside AI has opened a student collaboration program focused on practical machine learning projects and responsible AI.','news','riya.sharma@example.com'),
            ('Designing products people can actually use','Meera reflects on the value of user research, accessible design, and learning to collaborate closely with engineers.','achievement','meera.nair@example.com'),
            ('Career conversations: turning data into decisions','Kabir shares a few lessons from moving from business coursework into consulting and analytics.','blog','kabir.singh@example.com'),
        ]
        for title, content, category, author in stories:
            Story.objects.get_or_create(title=title, defaults={'content':content,'category':category,'author':users[author],'status':Story.Status.APPROVED})

        self.stdout.write(self.style.SUCCESS('Demo data is ready: admin, alumni, and student roles; 7 opportunities, 4 applications, 4 alumni profiles, and 4 stories. Password: password'))
