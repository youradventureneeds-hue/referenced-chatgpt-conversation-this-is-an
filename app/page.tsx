import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { HomeExplorer, type HomeJob } from "@/components/home-explorer";
import { cardSummary, displayLocation } from "@/lib/listing-text.mjs";
import { effectiveCategory } from "@/lib/terrain.mjs";
import { facetsFor } from "@/lib/job-facets.mjs";

export const dynamic = "force-dynamic";

export default async function Home() {
  const rawJobs = await prisma.job.findMany({
    where: { status: "PUBLISHED", reviewedByAdmin: true },
    include: { organization: { select: { name: true, slug: true, verified: true } } },
    orderBy: { createdAt: "desc" },
  });

  const isIndia = (country: string) => country.trim().toLowerCase() === "india";
  const jobs: HomeJob[] = rawJobs
    .map((job) => {
      const category = effectiveCategory(job);
      const facets = facetsFor({ ...job, category, jobType: job.workType });
      return {
      id: job.id,
      title: job.title,
      slug: job.slug,
      summary: cardSummary(job.description, 180),
      jobType: job.workType,
      category,
      country: job.country,
      isIndia: isIndia(job.country),
      sponsorshipAvailable: job.visaSponsorship,
      location: displayLocation(job.region, job.country),
      organization: { name: job.organization.name, slug: job.organization.slug, verified: job.organization.verified },
      region: facets.region,
      zone: facets.zone,
      seasonKey: facets.season.key,
      seasonLabel: facets.season.label,
      months: facets.season.months,
      certs: facets.certificates,
    };
    })
    // Indian roles first; within each group the newest stay on top.
    .sort((a, b) => Number(b.isIndia) - Number(a.isIndia));

  return (
    <main className="home">
      <HomeExplorer jobs={jobs} />

      <section className="route" aria-labelledby="route-heading">
        <h2 id="route-heading">From first season to expedition lead</h2>
        <ol className="route-steps">
          <li>
            <h3>Find your terrain</h3>
            <p>Mountains, rivers, forests or camps. Filter by place, season and work type.</p>
          </li>
          <li>
            <h3>Keep a field-ready profile</h3>
            <p>Your certifications, courses and availability in one place, ready to send.</p>
          </li>
          <li>
            <h3>Go further</h3>
            <p>Build seasons in India, then take your skills to programmes abroad.</p>
          </li>
        </ol>
      </section>

      <section className="hire">
        <div>
          <h2>Hiring for the field?</h2>
          <p>
            Post trek leader, instructor, camp and conservation roles where outdoor people are already looking.
            Each listing is checked before it goes live.
          </p>
        </div>
        <Link className="button" href="/employers">Post a job</Link>
      </section>
    </main>
  );
}
