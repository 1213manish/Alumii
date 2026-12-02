import { useEffect, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, BriefcaseBusiness, MapPin, CalendarDays, ArrowUpRight, Plus, X, LoaderCircle, SlidersHorizontal, Sparkles, IndianRupee, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/authStore';
import SkillsPicker from '../../components/SkillsPicker';

const emptyForm={title:'',company:'',description:'',type:'job',location:'',salary_min:'',salary_max:'',skills_required:[],deadline:''};
const localDateValue=()=>{const now=new Date();return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;};
function salaryText(range){
 const format=value=>value?`${(Number(value)/100000).toFixed(Number(value)%100000===0?0:1)} LPA`:'';
 if(!range?.min&&!range?.max)return '';
 return range.min&&range.max?`${format(range.min)} - ${format(range.max)}`:format(range.min||range.max);
}
function OpportunityCard({job,user,onDelete,deleting}){
 const navigate=useNavigate();
 const companyMark=(job.company||'LPU').split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase();
 const applied=job.has_applied;
 const openDetails=event=>{if(event.target.closest('a,button,input,select,textarea'))return;navigate(`/jobs/${job.id}`);};
 const openDetailsFromKeyboard=event=>{if(event.target.closest('a,button,input,select,textarea'))return;if(event.key==='Enter'||event.key===' '){event.preventDefault();navigate(`/jobs/${job.id}`);}};
 return <article role="link" tabIndex={0} aria-label={`View ${job.title} at ${job.company}`} onClick={openDetails} onKeyDown={openDetailsFromKeyboard} className="opportunity-card opportunity-card--clickable pointer-glow group">
   <div className="flex items-start justify-between gap-3"><div className="company-mark">{companyMark}</div><div className="flex flex-wrap justify-end gap-1.5">{job.match_score>0&&<span className="match-pill"><Sparkles size={12}/>{job.match_score}% match</span>}<span className={`opportunity-type ${job.type==='internship'?'internship':''}`}>{job.type==='internship'?'Internship':'Full time'}</span></div></div>
   <div className="mt-4"><h3 className="opportunity-title">{job.title}</h3><p className="mt-1 text-sm font-semibold text-slate-500">{job.company}</p></div>
   <p className="opportunity-description">{job.description}</p>
   <div className="mt-4 flex flex-wrap gap-1.5">{job.matching_skills?.length?job.matching_skills.slice(0,3).map(skill=><span className="opportunity-skill matched" key={skill}>{skill}</span>):job.skills_required?.slice(0,3).map(skill=><span className="opportunity-skill" key={skill}>{skill}</span>)}{(job.skills_required?.length||0)>3&&<span className="opportunity-skill more">+{job.skills_required.length-3}</span>}</div>
   <div className="opportunity-footer"><div className="min-w-0 space-y-1.5"><span className="flex items-center gap-1.5 truncate text-xs text-slate-500"><MapPin size={13}/>{job.location||'Location flexible'}</span>{salaryText(job.salary_range)&&<span className="flex items-center gap-1.5 text-xs font-bold text-slate-700"><IndianRupee size={13}/>{salaryText(job.salary_range)}</span>}</div><div className="flex shrink-0 items-center gap-2">{user?.role==='admin'&&<button type="button" className="opportunity-delete" aria-label={`Delete ${job.title}`} title="Delete job posting" disabled={deleting} onClick={()=>onDelete(job)}><Trash2 size={15}/></button>}<Link to={`/jobs/${job.id}`} className="opportunity-open">{user?.role==='student'?'View role':'Details'}<ArrowUpRight size={15}/></Link></div></div>
   {job.deadline&&<div className="opportunity-deadline"><CalendarDays size={12}/> Closes {formatDistanceToNow(new Date(job.deadline),{addSuffix:true})}</div>}
 </article>;
}
export default function JobsPage(){
 const queryClient=useQueryClient();
 const user=useAuthStore(state=>state.user);
 const [searchParams]=useSearchParams();
 const initialSearch=searchParams.get('search')||'';
 const [filters,setFilters]=useState({type:'',search:initialSearch,location:'',skill:''});
 const [showAllJobs,setShowAllJobs]=useState(false);
 const [isModalOpen,setIsModalOpen]=useState(false);
 const [formData,setFormData]=useState(emptyForm);
 useEffect(()=>setFilters(current=>({...current,search:initialSearch})),[initialSearch]);
 const {data:jobs=[],isLoading}=useQuery({queryKey:['jobs',filters,showAllJobs,user?.role],queryFn:()=>api.get('/jobs',{params:{...filters,matched:user?.role==='student'&&!showAllJobs?1:0}}).then(r=>r.data)});
 const {data:allJobs=[]}=useQuery({queryKey:['jobs-filter-options'],queryFn:()=>api.get('/jobs',{params:{matched:0}}).then(r=>r.data)});
 const {data:skillsData=[]}=useQuery({queryKey:['skills'],queryFn:()=>api.get('/skills').then(r=>r.data)});
 const locations=useMemo(()=>{
  const modes=new Set(); const custom=new Set();
  for(const job of allJobs){const location=(job.location||'').trim();if(!location)continue;const match=location.match(/^(hybrid|remote|on[\s-]?site)\b/i);if(match){const mode=/^on/i.test(match[1])?'On-site':match[1].replace(/\b\w/g,letter=>letter.toUpperCase());modes.add(mode);}else custom.add(location);}
  const order=['Hybrid','On-site','Remote'];
  return [...order.filter(mode=>modes.has(mode)),...custom].sort((a,b)=>{const ai=order.indexOf(a),bi=order.indexOf(b);if(ai!==-1||bi!==-1)return (ai===-1?99:ai)-(bi===-1?99:bi);return a.localeCompare(b);});
 },[allJobs]);
 const skills=useMemo(()=>[...new Set([...skillsData.map(skill=>skill.name),...allJobs.flatMap(job=>job.skills_required||[])])].sort(),[skillsData,allJobs]);
 const postMutation=useMutation({mutationFn:payload=>api.post('/jobs',payload),onSuccess:()=>{toast.success('Opportunity posted');setIsModalOpen(false);setFormData(emptyForm);queryClient.invalidateQueries({queryKey:['jobs']});queryClient.invalidateQueries({queryKey:['jobs-filter-options']});queryClient.invalidateQueries({queryKey:['skills']});},onError:error=>toast.error(error.response?.data?.deadline?.[0]||error.response?.data?.detail||'Could not post opportunity')});
 const deleteMutation=useMutation({mutationFn:id=>api.delete(`/admin/jobs/${id}`),onSuccess:()=>{toast.success('Job posting removed');queryClient.invalidateQueries({queryKey:['jobs']});queryClient.invalidateQueries({queryKey:['jobs-filter-options']});queryClient.invalidateQueries({queryKey:['admin-overview']});},onError:error=>toast.error(error.response?.data?.detail||'Could not delete job posting')});
 const deleteOpportunity=job=>{if(window.confirm(`Remove "${job.title}" from the job board? Existing applications will be retained.`))deleteMutation.mutate(job.id);};
 const submitJob=event=>{event.preventDefault();const payload={title:formData.title,company:formData.company,description:formData.description,type:formData.type,location:formData.location,skills_required:formData.skills_required,deadline:formData.deadline||null};if(formData.salary_min||formData.salary_max)payload.salary_range={min:formData.salary_min?Number(formData.salary_min):null,max:formData.salary_max?Number(formData.salary_max):null};postMutation.mutate(payload);};
 const update=(key,value)=>setFilters(current=>({...current,[key]:value}));
 const clearFilters=()=>setFilters({type:'',search:'',location:'',skill:''});
 const hasFilters=Object.values(filters).some(Boolean);
 return <div className="jobs-page space-y-6">
  <section className="jobs-heading"><div className="flex items-start gap-4"><div className="jobs-heading-icon"><BriefcaseBusiness size={22}/></div><div><p className="jobs-eyebrow">Find your next step</p><h1 className="jobs-title">Jobs & internships</h1><p className="jobs-subtitle">{user?.role==='student'&&!showAllJobs?'Opportunities matched to your skills.':'Explore opportunities from the LPU community.'}</p></div></div><div className="flex flex-wrap items-center gap-2">{user?.role==='student'&&<button onClick={()=>setShowAllJobs(value=>!value)} className="btn-secondary jobs-toggle">{showAllJobs?'Show skill matches':'Browse all roles'}</button>}{['alumni','admin'].includes(user?.role)&&<button onClick={()=>setIsModalOpen(true)} className="btn-primary jobs-post"><Plus size={16}/>Post opportunity</button>}</div></section>
  <section className="jobs-filter-panel"><div className="jobs-search-wrap"><Search className="jobs-search-icon" size={17}/><input className="jobs-search" value={filters.search} onChange={event=>update('search',event.target.value)} placeholder="Search role, company, or keyword"/><SlidersHorizontal className="jobs-search-trailing" size={16}/></div><div className="jobs-filter-row"><select aria-label="Filter by skill" className="jobs-select" value={filters.skill} onChange={event=>update('skill',event.target.value)}><option value="">All skills</option>{skills.map(skill=><option key={skill} value={skill}>{skill}</option>)}</select><select aria-label="Filter by role type" className="jobs-select" value={filters.type} onChange={event=>update('type',event.target.value)}><option value="">All opportunity types</option><option value="job">Full-time jobs</option><option value="internship">Internships</option></select><select aria-label="Filter by location" className="jobs-select" value={filters.location} onChange={event=>update('location',event.target.value)}><option value="">All locations</option>{locations.map(location=><option key={location} value={location}>{["Hybrid","Remote","On-site"].includes(location) ? location + " - any location" : location}</option>)}</select>{hasFilters&&<button onClick={clearFilters} className="jobs-clear">Clear filters</button>}</div></section>
  <div className="flex items-center justify-between gap-3"><div><h2 className="text-base font-extrabold text-slate-900">{showAllJobs?'All opportunities':'Recommended for you'}</h2><p className="mt-0.5 text-xs text-slate-500">{jobs.length} {jobs.length===1?'role':'roles'} found{filters.skill?` for ${filters.skill}`:''}</p></div></div>
  {isLoading?<div className="opportunity-grid">{Array.from({length:6},(_,index)=><div className="opportunity-skeleton" key={index}/>)}</div>:jobs.length?<div className="opportunity-grid">{jobs.map(job=><OpportunityCard job={job} user={user} onDelete={deleteOpportunity} deleting={deleteMutation.isPending} key={job.id}/>)}</div>:<div className="jobs-empty"><div className="jobs-empty-icon"><BriefcaseBusiness size={24}/></div><h3>No roles match these filters</h3><p>Try another skill or location, or browse all opportunities.</p><button onClick={()=>{clearFilters();setShowAllJobs(true);}} className="btn-primary mt-4">Browse all opportunities</button></div>}
  {isModalOpen&&<div className="jobs-modal-backdrop" onClick={()=>setIsModalOpen(false)}><div role="dialog" aria-modal="true" aria-labelledby="post-job-title" className="jobs-modal" onClick={event=>event.stopPropagation()}><div className="flex items-start justify-between gap-4"><div><p className="jobs-eyebrow">Alumii community</p><h2 id="post-job-title" className="text-2xl font-extrabold text-slate-900">Post an opportunity</h2><p className="mt-1 text-sm text-slate-500">Share a role with students whose skills fit.</p></div><button onClick={()=>setIsModalOpen(false)} aria-label="Close" className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"><X size={19}/></button></div><form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={submitJob}>
    <label className="jobs-form-field">Role title<input className="input-field" required value={formData.title} onChange={event=>setFormData({...formData,title:event.target.value})} placeholder="e.g. Software Engineer"/></label>
    <label className="jobs-form-field">Company<input className="input-field" required value={formData.company} onChange={event=>setFormData({...formData,company:event.target.value})} placeholder="Company name"/></label>
    <label className="jobs-form-field">Opportunity type<select className="input-field" value={formData.type} onChange={event=>setFormData({...formData,type:event.target.value})}><option value="job">Full-time job</option><option value="internship">Internship</option></select></label>
    <label className="jobs-form-field">Location<input className="input-field" required value={formData.location} onChange={event=>setFormData({...formData,location:event.target.value})} placeholder="City or remote"/></label>
    <label className="jobs-form-field md:col-span-2">Description<textarea className="input-field min-h-28" required value={formData.description} onChange={event=>setFormData({...formData,description:event.target.value})} placeholder="Describe the work and qualifications"/></label>
    <div className="jobs-form-field md:col-span-2"><span>Required skills</span><SkillsPicker value={formData.skills_required} onChange={skills_required=>setFormData(current=>({...current,skills_required}))} /></div>
    <label className="jobs-form-field">Minimum annual salary (INR)<input className="input-field" type="number" min="0" value={formData.salary_min} onChange={event=>setFormData({...formData,salary_min:event.target.value})} placeholder="Optional"/></label>
    <label className="jobs-form-field">Maximum annual salary (INR)<input className="input-field" type="number" min="0" value={formData.salary_max} onChange={event=>setFormData({...formData,salary_max:event.target.value})} placeholder="Optional"/></label>
    <label className="jobs-form-field">Application deadline<input className="input-field" type="date" min={localDateValue()} value={formData.deadline} onChange={event=>setFormData({...formData,deadline:event.target.value})}/><span className="text-xs text-slate-400">Choose today or a future date.</span></label>
    <div className="flex items-end justify-end gap-3 md:col-span-2"><button type="button" onClick={()=>setIsModalOpen(false)} className="btn-secondary">Cancel</button><button disabled={postMutation.isPending} className="btn-primary">{postMutation.isPending?<><LoaderCircle className="animate-spin" size={16}/>Posting</>:<>Publish role<ArrowUpRight size={16}/></>}</button></div>
  </form></div></div>}
 </div>;
}
