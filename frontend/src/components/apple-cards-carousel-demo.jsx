import React from 'react';
import { Carousel, Card } from './ui/apple-cards-carousel';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, Briefcase, Newspaper } from 'lucide-react';

const items = [
  {title:'Jobs matched to your skills',category:'Career opportunities',image:'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1000&auto=format&fit=crop',icon:Briefcase,description:'Add skills to your profile to discover relevant jobs and internships. Students can apply directly; alumni can share opportunities.',to:'/jobs',action:'Explore jobs'},
  {title:'Meet LPU alumni',category:'Directory and connections',image:'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1000&auto=format&fit=crop',icon:Users,description:'Find alumni by department, graduation year, company, or skills and send a connection request.',to:'/directory',action:'Explore directory'},
  {title:'Stories and campus news',category:'Community',image:'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=1000&auto=format&fit=crop',icon:Newspaper,description:'Read alumni career journeys, achievements, and updates from the university community.',to:'/stories',action:'Read stories'},
];
function Feature({item}){const Icon=item.icon;return <div className="space-y-5"><div className="flex items-center gap-3"><Icon className="w-6 h-6 text-brand-400"/><span className="text-sm text-slate-400">LPU Career Portal</span></div><p className="text-slate-300 leading-relaxed">{item.description}</p><Link to={item.to} className="inline-flex items-center gap-2 btn-primary">{item.action}<ArrowRight className="w-4 h-4"/></Link></div>}
export default function AppleCardsCarouselDemo(){const cards=items.map((item,index)=><Card key={item.title} card={{...item,src:item.image,content:<Feature item={item}/>}} index={index}/>);return <div className="w-full"><Carousel items={cards}/></div>}
