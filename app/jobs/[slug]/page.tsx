import {jobCategoryLabel} from '@/lib/job-categories.mjs';
import {cleanText,displayLocation,isFillerSummary,workTypeLabel} from '@/lib/listing-text.mjs';
import {effectiveCategory,terrainFor} from '@/lib/terrain.mjs';
import {facetsFor,CERTIFICATES} from '@/lib/job-facets.mjs';
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {CandidateJobActions} from "@/components/candidate-job-actions";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const job = await prisma.job.findUnique({
    where: {
      slug: slug,
    },
    include: {
      organization: {
        select: {
          name: true,
          slug: true,
          country: true,
          region: true,
          website: true,
          description: true,
          verified: true,
        },
      },
    },
  });

  // Trigger Next.js 404 screen if no matching published job is found
  if (!job || job.status !== "PUBLISHED" || !job.reviewedByAdmin) {
    notFound();
  }

  const importedSource = ["OFFICIAL_CAREERS_AUTO","INSTAGRAM","WEBSITE","EMPLOYER_SUBMISSION"].includes(job.sourceChannel||"")
    ? await prisma.opportunityIntake.findUnique({
        where: { approvedJobId: job.id },
        select: { sourceUrl: true, extraction: true },
      })
    : null;
  const sourceUrl = importedSource?.sourceUrl && /^https?:\/\//i.test(importedSource.sourceUrl)
    ? importedSource.sourceUrl : null;
  const sourceMetadata = importedSource?.extraction as { applicationUrl?: string; scraper?: { lastSeenAt?: string }; instagram?: {collectedAt?:string}; verification?:{checkedAt?:string}; compensation?:{period?:string} } | undefined;
  const lastChecked = sourceMetadata?.verification?.checkedAt||sourceMetadata?.scraper?.lastSeenAt||sourceMetadata?.instagram?.collectedAt;
  const applicationUrl=sourceMetadata?.applicationUrl&&/^https?:\/\//i.test(sourceMetadata.applicationUrl)?sourceMetadata.applicationUrl:sourceUrl;

  const formattedSalary =
    job.salaryMin && job.salaryMax
      ? `${job.salaryMin.toLocaleString()}${job.salaryMin===job.salaryMax?"":` - ${job.salaryMax.toLocaleString()}`} ${job.currency}${sourceMetadata?.compensation?.period==="MONTH"?" / month":""}`
      : "";
  const descriptionBody = sourceUrl ? job.description.split("\n\nOriginal vacancy:")[0] : job.description;

  const category = effectiveCategory(job);
  const terrain = terrainFor(category);
  const facets = facetsFor({ ...job, category, jobType: job.workType });
  const place = displayLocation(job.region, job.country);
  const type = workTypeLabel(job.workType);
  const certificateNames = facets.certificates.map((key: string) => CERTIFICATES.find((c) => c.key === key)?.label || key);
  const sourceNote = job.sourceChannel === "INSTAGRAM"
    ? (sourceMetadata?.verification?.checkedAt ? "Details reviewed from Instagram and checked against the employer’s careers page." : "Details reviewed from Instagram.")
    : job.sourceChannel === "EMPLOYER_SUBMISSION" ? "Submitted by the employer and checked before publishing." : "Checked against the employer’s official careers page.";
  const eligibility = importedSource && !job.visaSponsorship
    ? "The listing does not confirm work authorisation or visa sponsorship. Check the employer’s original listing."
    : job.visaSponsorship
    ? `Visa sponsorship is available. ${job.visaEligibilityNote || "Check the programme requirements."}`
    : `No visa sponsorship. ${job.visaEligibilityNote || "You need valid work authorisation."}`;

  return (
    <main className="page" style={{ ["--terrain" as string]: terrain.ink }}>
      <p className="page-back"><Link href="/jobs" className="text-link">← All jobs</Link></p>

      <header className="page-head job-head">
        <p className="eyebrow">
          <Link href={`/organizations/${job.organization.slug}`}>{cleanText(job.organization.name)}</Link>
          {job.organization.verified && <span className="verified"> ✓ Verified</span>}
        </p>
        <h1 className="page-title">{cleanText(job.title)}</h1>
        <ul className="tag-list" aria-label="Key details">
          <li className="tag-terrain"><Link href={"/jobs?category=" + category}>{jobCategoryLabel(category)}</Link></li>
          {place && <li>{place}</li>}
          {type && <li>{type}</li>}
          {facets.season.key !== "year-round" && facets.season.key !== "seasonal" && <li className="tag-season">{facets.season.label}</li>}
          {formattedSalary && <li>{formattedSalary}</li>}
        </ul>
      </header>

      <div className="page-grid">
        <div className="prose">
          <h2>About the role</h2>
          <p style={{ whiteSpace: "pre-line" }}>
            {isFillerSummary(descriptionBody) ? `The full role description, requirements, pay and how to apply are on ${cleanText(job.organization.name)}’s own vacancy page.` : descriptionBody}
          </p>
          {sourceUrl && <p className="muted">{sourceNote}
            {lastChecked && <> Last checked {new Date(lastChecked).toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" })}.</>}
            {" "}<a className="text-link" href={sourceUrl} target="_blank" rel="noopener noreferrer">{job.sourceChannel === "INSTAGRAM" ? "See the Instagram post" : "Read the full vacancy"}</a>
          </p>}

          {certificateNames.length > 0 && <>
            <h2>Certificates the listing mentions</h2>
            <ul className="plain-list">{certificateNames.map((name: string) => <li key={name}>{name}</li>)}</ul>
          </>}

          <h2>Visa and work eligibility</h2>
          <p>{eligibility}</p>
        </div>

        <aside className="panel">
          {applicationUrl
            ? <a className="button button-wide" href={applicationUrl} target="_blank" rel="noopener noreferrer">{job.sourceChannel === "INSTAGRAM" && !sourceMetadata?.applicationUrl ? "See how to apply" : "Apply on the employer’s site"}</a>
            : <p>See the description for how to apply, or contact the employer through their website.</p>}
          <CandidateJobActions jobId={job.id} slug={job.slug}/>
          <h2 className="panel-title">About {cleanText(job.organization.name)}</h2>
          {job.organization.description && <p className="muted">{job.organization.description}</p>}
          <p><Link href={`/organizations/${job.organization.slug}#current-openings`} className="text-link">See the employer and their other jobs</Link></p>
          {job.organization.website && <p><a href={job.organization.website} target="_blank" rel="noopener noreferrer" className="text-link">Visit their website</a></p>}
        </aside>
      </div>
    </main>
  );
}
