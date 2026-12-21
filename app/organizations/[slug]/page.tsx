import {jobCategoryLabel} from '@/lib/job-categories.mjs';
import {cleanText,displayLocation,workTypeLabel} from '@/lib/listing-text.mjs';
import {effectiveCategory,terrainFor} from '@/lib/terrain.mjs';
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { organizationIdentity } from "@/lib/organization-identity";
import { OrganizationLogo } from "@/components/organization-logo";

export const dynamic = "force-dynamic";

export default async function OrganizationShowcasePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const org = await prisma.organization.findUnique({
    where: { slug },
    include: {
      jobs: {
        where: { status: "PUBLISHED", reviewedByAdmin: true },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          workType: true,
          category: true,
          categoryManual: true,
          country: true,
          region: true,
        },
      },
    },
  });

  if (!org) {
    notFound();
  }
  const identity = organizationIdentity(org);

  const base = displayLocation(org.region, org.country);
  const host = identity.website ? new URL(identity.website).hostname.replace(/^www\./, "") : null;

  return (
    <main className="page">
      <p className="page-back"><Link href="/organizations" className="text-link">← All organizations</Link></p>

      <header className="page-head org-head">
        <OrganizationLogo name={org.name} src={identity.logo} darkBackground={identity.darkBackground} large />
        <div>
          <p className="eyebrow">{org.verified ? "✓ Verified employer" : "Employer"}{base ? `, ${base}` : ""}</p>
          <h1 className="page-title">{org.name}</h1>
          {identity.website && <p className="org-links">
            <a className="button button-secondary" href={identity.website} target="_blank" rel="noopener noreferrer">Visit {host}</a>
            {org.careersUrl && <a className="text-link" href={org.careersUrl} target="_blank" rel="noopener noreferrer">Their careers page</a>}
          </p>}
        </div>
      </header>

      <div className="page-grid">
        <div className="prose">
          <h2>About</h2>
          <p>{org.description || "This employer hasn’t added an overview yet."}</p>

          <h2 id="current-openings">Open jobs</h2>
          {org.jobs.length > 0 ? (
            <ol className="job-list">
              {org.jobs.map(job => {
                const category = effectiveCategory(job);
                const place = displayLocation(job.region, job.country);
                const type = workTypeLabel(job.workType);
                return (
                  <li key={job.id} className="job-row" style={{ ["--terrain" as string]: terrainFor(category).ink }}>
                    <Link href={`/jobs/${job.slug}`} className="job-row-link">
                      <span className="job-row-main">
                        <span className="job-row-title">{cleanText(job.title)}</span>
                        {place && <span className="job-row-where"><span className="job-row-place">{place}</span></span>}
                      </span>
                      <span className="job-row-tags"><span className="tag-terrain">{jobCategoryLabel(category)}</span>{type && <span>{type}</span>}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="muted">No open jobs listed right now.{org.careersUrl ? " Their careers page may have more." : ""}</p>
          )}
        </div>

        <aside className="panel">
          <h2 className="panel-title">At a glance</h2>
          <dl className="facts">
            <div><dt>Based in</dt><dd>{org.region || "Not listed"}</dd></div>
            <div><dt>Country</dt><dd>{org.country}</dd></div>
            <div><dt>Open jobs</dt><dd>{org.jobs.length}</dd></div>
          </dl>
        </aside>
      </div>
    </main>
  );
}
