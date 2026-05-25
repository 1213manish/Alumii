<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Job;
use App\Models\Event;
use App\Models\Story;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class JobsAndEventsSeeder extends Seeder
{
    public function run(): void
    {
        // Find an admin user to be the poster / organizer / author
        $admin = User::where('role', 'super_admin')->first() ?: User::first();
        $adminId = $admin ? $admin->id : null;

        // Clear existing jobs, events, and stories to avoid duplication
        Job::truncate();
        Event::truncate();
        Story::truncate();

        // 1. Post AI/ML Intern Job
        Job::create([
            'posted_by' => $adminId,
            'title' => 'AI/ML Research Intern',
            'company' => 'Google DeepMind',
            'description' => 'We are seeking an outstanding AI/ML Research Intern to join our research team. You will work on cutting-edge generative models, deep reinforcement learning, and LLM alignment. Collaborating with world-class scientists, you will contribute to solving real-world challenges and pushing the boundaries of artificial intelligence.',
            'type' => 'internship',
            'location' => 'Bangalore, India (Hybrid)',
            'salary_range' => ['min' => 45000, 'max' => 60000, 'currency' => 'INR'],
            'skills_required' => ['Python', 'PyTorch', 'Generative AI', 'Deep Learning', 'Transformers'],
            'deadline' => now()->addDays(30),
            'status' => 'approved',
            'experience_level' => 'internship',
            'job_url' => 'https://deepmind.google/careers',
            'applications' => [],
            'saved_by' => [],
        ]);

        // 2. Post Full Stack Intern Job
        Job::create([
            'posted_by' => $adminId,
            'title' => 'Full Stack Developer Intern',
            'company' => 'Alumii Inc.',
            'description' => 'Join our dynamic product team as a Full Stack Intern. You will design, build, and deploy new features for our alumni engagement portal. This role offers direct mentorship from senior engineers and hands-on experience with modern React, Node.js, Express, TailwindCSS, and MongoDB stack.',
            'type' => 'internship',
            'location' => 'Delhi NCR, India (On-site)',
            'salary_range' => ['min' => 20000, 'max' => 30000, 'currency' => 'INR'],
            'skills_required' => ['React', 'Node.js', 'Express', 'MongoDB', 'TailwindCSS', 'JavaScript'],
            'deadline' => now()->addDays(45),
            'status' => 'approved',
            'experience_level' => 'internship',
            'job_url' => 'https://alumii.com/careers',
            'applications' => [],
            'saved_by' => [],
        ]);

        // 3. Post Remote Job
        Job::create([
            'posted_by' => $adminId,
            'title' => 'Remote Software Engineer (Backend)',
            'company' => 'Stripe',
            'description' => 'We are looking for a Remote Backend Software Engineer to help design and implement robust billing and payment infrastructure. In this role, you will scale distributed systems, build secure REST/GraphQL APIs, and work collaboratively across multiple time zones in an elite, fully-remote engineering environment.',
            'type' => 'job',
            'location' => 'Remote (Global)',
            'salary_range' => ['min' => 120000, 'max' => 160000, 'currency' => 'USD'],
            'skills_required' => ['Ruby on Rails', 'Go', 'Distributed Systems', 'API Design', 'PostgreSQL', 'AWS'],
            'deadline' => now()->addDays(20),
            'status' => 'approved',
            'experience_level' => 'mid_level',
            'job_url' => 'https://stripe.com/jobs',
            'applications' => [],
            'saved_by' => [],
        ]);

        // 4. Post Upcoming Hybrid Event
        Event::create([
            'title' => 'Global Alumni Meet 2026',
            'description' => 'Get ready for the Alumii Global Meet 2026! Join us for a day of inspiring keynote talks from distinguished alumni, career panel discussions, dynamic workshops, and excellent networking opportunities. The theme for this year is "Innovating the Future with AI and Connectivity". Food, drinks, and exclusive university merchandise will be provided for on-campus attendees.',
            'organizer_id' => $adminId,
            'date' => now()->addDays(14)->setTime(14, 30, 0),
            'end_date' => now()->addDays(14)->setTime(18, 0, 0),
            'venue' => 'LPU Grand Auditorium & Zoom Webinar',
            'type' => 'hybrid',
            'banner_url' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200',
            'gallery' => [],
            'rsvp_list' => [],
            'capacity' => 500,
            'status' => 'upcoming',
            'is_featured' => true,
            'registration_link' => 'https://alumii.com/global-meet-2026',
            'tags' => ['AI', 'Networking', 'Panel Discussion', 'Alumni Reunion'],
        ]);

        // 5. Post Upcoming Online Career Growth Panel Event
        Event::create([
            'title' => 'Tech Career Growth Panel: Demystifying AI',
            'description' => 'Unsure how the AI revolution will impact software engineering and your career path? Join our esteemed panel of alumni working at Google, Meta, and OpenAI as they share their insights, career tips, and lessons learned. The event will include a 45-minute panel discussion followed by an open Q&A session.',
            'organizer_id' => $adminId,
            'date' => now()->addDays(7)->setTime(18, 30, 0),
            'end_date' => now()->addDays(7)->setTime(20, 0, 0),
            'venue' => 'Online via Zoom',
            'type' => 'online',
            'banner_url' => 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=1200',
            'gallery' => [],
            'rsvp_list' => [],
            'capacity' => 1000,
            'status' => 'upcoming',
            'is_featured' => false,
            'registration_link' => 'https://zoom.us/webinar/register/AI-panel',
            'tags' => ['Webinar', 'Career Growth', 'Artificial Intelligence', 'Q&A'],
        ]);

        // 6. Post Dummy & New Stories
        Story::create([
            'author_id' => $adminId,
            'title' => 'Rising Stars: Our Alumni Lead the GenAI Frontier',
            'slug' => Str::slug('Rising Stars: Our Alumni Lead the GenAI Frontier'),
            'excerpt' => 'An inspiring look at three of our distinguished alumni who are driving major breakthroughs in Generative AI at OpenAI and Google.',
            'content' => '<p>We are incredibly proud to highlight the exceptional work of our alumni who are playing pivotal roles in the Generative AI revolution. Meet Priya Sharma, Rahul Verma, and Amit Patel, who graduated in 2021 and are now scaling AI research globally.</p><p>Priya, now a Research Scientist at OpenAI, worked on GPT-4o alignment models. Rahul is currently lead software engineer on Google DeepMind\'s Gemini project, and Amit is building startup systems using LLMs to revolutionize healthcare diagnostics.</p><p>"The foundation we received at university, from robust algorithms to real-world team projects, set us up perfectly for the fast-moving AI industry," says Priya Sharma.</p>',
            'cover_image' => 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800',
            'media' => [],
            'tags' => ['Alumni Success', 'AI/ML', 'Generative AI', 'Google', 'OpenAI'],
            'category' => 'achievement',
            'status' => 'published',
            'is_featured' => true,
            'views' => 342,
        ]);

        Story::create([
            'author_id' => $adminId,
            'title' => 'University Establishes State-of-the-Art Innovation Hub',
            'slug' => Str::slug('University Establishes State-of-the-Art Innovation Hub'),
            'excerpt' => 'A new incubator and high-performance computing lab has been launched on campus to support student startups and deep tech research.',
            'content' => '<p>In a major boost to entrepreneurship and deep tech research on campus, the University administration has officially inaugurated the new **Alumii Innovation Hub**.</p><p>Funded partly by a generous donation campaign from our alumni network, this facility features a dedicated high-performance computing lab with state-of-the-art GPU clusters, a startup incubator hall, and high-fidelity video conferencing rooms for remote mentorship sessions.</p><p>This space is designed to bridge the gap between students and seasoned industry mentors, enabling them to brainstorm, build prototypes, and scale their startup ideas.</p>',
            'cover_image' => 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800',
            'media' => [],
            'tags' => ['Campus News', 'Incubator', 'Startup', 'Innovation Hub'],
            'category' => 'news',
            'status' => 'published',
            'is_featured' => false,
            'views' => 215,
        ]);

        Story::create([
            'author_id' => $adminId,
            'title' => 'Mastering the Transition: From University to Tech Lead',
            'slug' => Str::slug('Mastering the Transition: From University to Tech Lead'),
            'excerpt' => 'Distinguished Alumnus Ritika Malhotra shares invaluable tips on navigating your early career and scaling into technical leadership roles.',
            'content' => '<p>Moving from a guided student ecosystem to an open-ended corporate role can be daunting. In this comprehensive guide, Ritika Malhotra (Class of 2018), now a Tech Lead at Stripe, shares four crucial strategies for young alumni and students.</p><h3>1. Prioritize Communication Over Code</h3><p>Excellent code is useless if it solves the wrong problem. Ensure you are aligned with your product and business goals before putting fingers to keyboard.</p><h3>2. Build High-Fidelity Mentorships</h3><p>Seek out mentors who challenge you. A good mentor provides constructive feedback and helps you navigate complex organizational structures.</p><h3>3. Keep Learning Continually</h3><p>Technology changes rapidly. Set aside 30 minutes every day to read technical articles, try new frameworks, or dive deep into system architecture.</p>',
            'cover_image' => 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800',
            'media' => [],
            'tags' => ['Mentorship', 'Career Growth', 'Software Engineering', 'Leadership'],
            'category' => 'blog',
            'status' => 'published',
            'is_featured' => false,
            'views' => 189,
        ]);
    }
}
