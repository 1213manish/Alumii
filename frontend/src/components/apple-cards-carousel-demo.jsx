"use client";
import React from "react";
import { Carousel, Card } from "./ui/apple-cards-carousel";
import { Link } from "react-router-dom";
import { 
  ArrowRight, Users, Briefcase, Calendar, Star, MessageSquare, Heart, Newspaper, Gift
} from "lucide-react";

export default function AppleCardsCarouselDemo() {
  const cards = data.map((card, index) => (
    <Card key={card.src} card={card} index={index} />
  ));

  return (
    <div className="w-full h-full">
      <Carousel items={cards} />
    </div>
  );
}

const FeatureContent = ({ description, linkUrl, btnText, icon: Icon }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-gradient-to-br from-brand-600/15 to-purple-600/15 rounded-xl flex items-center justify-center border border-brand-500/15">
          <Icon className="w-5 h-5 text-brand-400 animate-pulse" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-sans">
            Lovely Professional University
          </p>
          <p className="text-[10px] text-brand-400/80 font-medium">Alumni Network System</p>
        </div>
      </div>
      
      <p className="text-slate-300 text-sm md:text-base font-sans max-w-3xl leading-relaxed">
        {description}
      </p>

      <div className="pt-2 flex justify-start">
        <Link 
          to={linkUrl}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-brand-500 to-purple-600 hover:from-brand-600 hover:to-purple-700 text-white rounded-full px-6 py-2.5 text-xs font-semibold shadow-lg hover:shadow-brand-500/10 transition-all duration-300 transform hover:-translate-y-0.5 cursor-pointer"
        >
          {btnText} <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

const data = [
  {
    category: "Alumni Directory",
    title: "Connect with 50,000+ LPU Alumni worldwide.",
    src: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1000&auto=format&fit=crop",
    content: (
      <FeatureContent 
        title="Alumni Directory"
        description="Our global database lets you find, sort, and connect with over 50,000 Lovely Professional University graduates worldwide. Filter by graduation year, department, major, current employer, industry, or geographic region. Reconnect with long-lost classmates or establish valuable professional contacts inside your target companies with ease."
        linkUrl="/directory"
        btnText="Explore Directory"
        icon={Users}
      />
    ),
  },
  {
    category: "Job & Internship Board",
    title: "Discover exclusive career and internship opportunities.",
    src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1000&auto=format&fit=crop",
    content: (
      <FeatureContent 
        title="Job & Internship Board"
        description="Unlock your career potential with our specialized career board. LPU alumni working across top global organizations actively post internal job openings, exclusive internships, and direct referral opportunities. You can apply directly through the portal, or even reach out to the posting alumnus to ask for a direct corporate recommendation and interview coaching."
        linkUrl="/jobs"
        btnText="View Job Openings"
        icon={Briefcase}
      />
    ),
  },
  {
    category: "Events & Reunions",
    title: "Join regional alumni meets and campus networking events.",
    src: "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=1000&auto=format&fit=crop",
    content: (
      <FeatureContent 
        title="Events & Reunions"
        description="Never miss an opportunity to reconnect in person. From large-scale annual campus homecoming reunions to regional networking mixers, chapters meets across major global cities, and virtual live panel discussions, stay up-to-date with all LPU community milestones. RSVP instantly, see who else is attending, and coordinate local travel with fellow alumni."
        linkUrl="/events"
        btnText="Browse Events"
        icon={Calendar}
      />
    ),
  },
  {
    category: "Mentorship Portal",
    title: "Get guided by seasoned industry experts and leaders.",
    src: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=1000&auto=format&fit=crop",
    content: (
      <FeatureContent 
        title="Mentorship Portal"
        description="Accelerate your professional trajectory under the guidance of LPU's most accomplished alumni. Find mentors matching your specific aspirational fields, book 1-on-1 virtual mentoring sessions, get direct resume evaluations, schedule mock interviews, or seek advice on technical transitions, post-graduate study selections, and entrepreneurial strategies."
        linkUrl="/mentorship"
        btnText="Connect with Mentors"
        icon={Star}
      />
    ),
  },
  {
    category: "Networking Hub",
    title: "Join active interest groups and discussion forums.",
    src: "https://images.unsplash.com/photo-1531497865144-0464ef8fb9a9?q=80&w=1000&auto=format&fit=crop",
    content: (
      <FeatureContent 
        title="Networking Hub"
        description="Engage in meaningful conversations inside active discussion forums and regional chapters. Whether you are looking to discuss the latest AI breakthroughs, seek advice on starting a business in India, search for apartments in Bangalore, or just chat with alumni sharing your exact hobbies, the Hub connects you instantly with real-time direct messaging and group feeds."
        linkUrl="/messages"
        btnText="Enter Networking Hub"
        icon={MessageSquare}
      />
    ),
  },
  {
    category: "Give Back",
    title: "Support scholarship funds and university initiatives.",
    src: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?q=80&w=1000&auto=format&fit=crop",
    content: (
      <FeatureContent 
        title="Give Back"
        description="Help nurture the next generation of Lovely Professional University talent. Support deserving and bright minds through scholarship funding campaigns, sponsor innovative student research projects, contribute to state-of-the-art campus facilities, or volunteer your time as a guest speaker. Every contribution fosters an environment of excellence and success."
        linkUrl="/donations"
        btnText="Contribute & Give Back"
        icon={Heart}
      />
    ),
  },
  {
    category: "News & Media Hub",
    title: "Stay updated with the latest LPU news and success stories.",
    src: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=1000&auto=format&fit=crop",
    content: (
      <FeatureContent 
        title="News & Media Hub"
        description="Stay fully synchronized with the Lovely Professional University ecosystem. Discover official campus press releases, research publications breakthrough updates, international partnership achievements, alumni startup launch profiles, and success story blogs compiled directly by the university relations team."
        linkUrl="/stories"
        btnText="Read Latest News"
        icon={Newspaper}
      />
    ),
  },
  {
    category: "Alumni Benefits & Perks",
    title: "Access exclusive university perks and alumni discounts.",
    src: "https://images.unsplash.com/photo-1521791136368-1a8be85502c4?q=80&w=1000&auto=format&fit=crop",
    content: (
      <FeatureContent 
        title="Alumni Benefits & Perks"
        description="As an LPU graduate, you unlock active campus benefits. Receive lifetime guest access to university library assets, special guest rates for campus guest suites booking, premium gym and swimming pool membership benefits, and exclusive discounts with our corporate airline, booking, and banking partners."
        linkUrl="/profile"
        btnText="Explore Perks"
        icon={Gift}
      />
    ),
  },
];
