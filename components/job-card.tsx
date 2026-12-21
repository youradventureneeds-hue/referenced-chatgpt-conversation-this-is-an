import Link from "next/link";
import type { Job } from "@/lib/types";
import {jobCategoryLabel} from '@/lib/job-categories.mjs';
import {cleanText,workTypeLabel} from '@/lib/listing-text.mjs';
import {terrainFor} from '@/lib/terrain.mjs';

export type JobExtra={text:string;tone:'season'|'yes'|'missing'|'none'};

/** One job as a scannable row; the coloured edge shows its terrain. */
export function JobCard({ job, extras=[] }: { job: Job; extras?: JobExtra[] }) {
 const terrain=terrainFor(job.category||'OTHER');
 const type=workTypeLabel(job.jobType);
 return <li className="job-row" style={{['--terrain' as string]:terrain.ink}}>
  <Link href={`/jobs/${job.slug}`} className="job-row-link">
   <span className="job-row-main">
    <span className="job-row-title">{cleanText(job.title)}</span>
    <span className="job-row-where">
     <span className="job-row-org">{cleanText(job.organization.name)}{job.organization.verified&&<span className="verified" title="Verified organization"> ✓ Verified</span>}</span>
     {job.location&&<span className="job-row-place">{job.location}</span>}
    </span>
    {job.summary&&<span className="job-row-summary">{job.summary}</span>}
   </span>
   <span className="job-row-tags"><span className="tag-terrain">{jobCategoryLabel(job.category)}</span>{type&&<span>{type}</span>}{job.sponsorshipAvailable&&<span>Visa sponsorship</span>}{extras.map(extra=><span key={extra.text} className={'tag-'+extra.tone}>{extra.text}</span>)}</span>
  </Link>
 </li>;
}
