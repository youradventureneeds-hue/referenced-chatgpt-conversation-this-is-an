import Link from "next/link";
import type { Job } from "@/lib/types";
import {jobCategoryLabel} from '@/lib/job-categories.mjs';
import {cleanText,workTypeLabel} from '@/lib/listing-text.mjs';
export function JobCard({ job }: { job: Job }) {
 const meta=[cleanText(job.organization.name),job.location].filter(Boolean).join(' · ');
 const type=workTypeLabel(job.jobType);
 return <article className="card job-card">
  <div className="job-card-top">{job.organization.verified&&<div className="eyebrow">✓ Verified organization</div>}<span className="card-arrow" aria-hidden="true">↗</span></div>
  <h3><Link href={`/jobs/${job.slug}`}>{cleanText(job.title)}</Link></h3>
  <p className="muted">{meta}</p>
  {job.summary&&<p className="job-card-summary">{job.summary}</p>}
  <div className="tags"><span className="job-category-badge">{jobCategoryLabel(job.category)}</span>{type&&<span>{type}</span>}{job.sponsorshipAvailable&&<span>Visa sponsorship</span>}</div>
 </article>;
}
