import Link from 'next/link';
import {prisma} from '@/lib/prisma';
import {JobCard} from '@/components/job-card';
import {jobQuerySchema} from '@/lib/validators';
import {publicJobWhere} from '@/lib/job-filters';
import {JOB_CATEGORIES} from '@/lib/job-categories.mjs';
import {JobFilters} from '@/components/job-filters';
import {cardSummary,displayLocation} from '@/lib/listing-text.mjs';
export const dynamic='force-dynamic';
export default async function JobsPage({searchParams}:{searchParams?:Promise<{q?:string;country?:string;type?:string;category?:string;visa?:string;scope?:string}>}){
 const parsed=jobQuerySchema.safeParse(await searchParams||{});
 if(!parsed.success)return <main className="section"><h1>Outdoor opportunities</h1><p role="alert">One of these filters is not valid.</p><Link className="text-link" href="/jobs">Clear filters and browse jobs →</Link></main>;
 const input=parsed.data;
 const [rawJobs,countries,categoryCounts]=await Promise.all([
  prisma.job.findMany({where:publicJobWhere(input),include:{organization:{select:{name:true,slug:true,verified:true}}},orderBy:{createdAt:'desc'}}),
  prisma.job.findMany({where:{status:'PUBLISHED',reviewedByAdmin:true},select:{country:true},distinct:['country'],orderBy:{country:'asc'}}),
  prisma.job.groupBy({by:['category'],where:publicJobWhere({...input,category:undefined}),_count:{_all:true}}),
 ]);
 rawJobs.sort((a,b)=>Number(b.country.trim().toLowerCase()==='india')-Number(a.country.trim().toLowerCase()==='india'));
 const counts=new Map(categoryCounts.map(c=>[c.category,c._count._all]));
 const jobs=rawJobs.map(job=>({id:job.id,title:job.title,slug:job.slug,summary:cardSummary(job.description),jobType:job.workType,category:job.category,sponsorshipAvailable:job.visaSponsorship,country:job.country,location:displayLocation(job.region,job.country),organization:job.organization}));
 return <main className="section job-directory"><header className="page-head"><p className="eyebrow">{input.scope==='abroad'?'Go abroad':'Jobs board'}</p><h1>{input.scope==='abroad'?'Outdoor seasons abroad':'Outdoor opportunities'}</h1><p className="lead">{input.scope==='abroad'?'Roles with trusted outdoor organizations outside India.':'Outdoor work in India first, then seasons abroad. Browse by job category, country and work type.'}</p></header>{input.scope==='abroad'&&<p><Link className="text-link" href="/jobs">← Back to all jobs</Link></p>}
  <JobFilters q={input.q||''} category={input.category||'all'} country={input.country||'all'} type={input.type||'all'} visa={['true','on'].includes(input.visa||'')} countries={countries.map(({country})=>country).sort((a,b)=>Number(b.toLowerCase()==='india')-Number(a.toLowerCase()==='india'))} categories={Object.entries(JOB_CATEGORIES).map(([value,label])=>({value,label,count:counts.get(value)||0}))}/>
  <p className="muted" role="status">{jobs.length} {jobs.length===1?'opportunity':'opportunities'} found · Filters update as soon as you change them. Press Enter after typing a search.</p>
  {jobs.length?<ol className="job-list">{jobs.map(job=><JobCard key={job.id} job={job}/>)}</ol>:<article className="card"><h2>No matching opportunities yet.</h2><p>Try another category or broaden your location and work type filters.</p><Link className="text-link" href="/jobs">View all published jobs →</Link></article>}
 </main>;
}
