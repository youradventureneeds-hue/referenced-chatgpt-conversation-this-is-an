import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { JobCard } from "@/components/job-card";
import { cardSummary, displayLocation } from "@/lib/listing-text.mjs";

export const dynamic = "force-dynamic";

export default async function Home() {
  const rawJobs = await prisma.job.findMany({
    where: {
      status: "PUBLISHED",
      reviewedByAdmin: true,
    },
    include: {
      organization: {
        select: {
          name: true,
          slug: true,
          country: true,
          region: true,
          logoUrl: true,
          verified: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const allJobs = rawJobs.map((job) => ({
    id: job.id,
    title: job.title,
    slug: job.slug,
    summary: cardSummary(job.description),
    jobType: job.workType,
    category:job.category,
    country:job.country,
    sponsorshipAvailable: job.visaSponsorship,
    location: displayLocation(job.region, job.country),
    organization: {
      name: job.organization.name,
      slug: job.organization.slug,
      verified: job.organization.verified,
      logoUrl: job.organization.logoUrl,
    },
  }));

  const isIndia = (country: string) => country.trim().toLowerCase() === "india";
  const indiaJobs = allJobs.filter((job) => isIndia(job.country));
  const abroadJobs = allJobs.filter((job) => !isIndia(job.country));
  // Every role stays on the jobs page; the homepage features hands-on field roles first.
  const supportCategories = new Set(["OFFICE_CORPORATE", "HOSPITALITY_CREW", "OPERATIONS_SUPPORT"]);
  const featuredAbroad = [
    ...abroadJobs.filter((job) => !supportCategories.has(job.category)),
    ...abroadJobs.filter((job) => supportCategories.has(job.category)),
  ];
  const abroadCountries = new Set(abroadJobs.map((job) => job.country)).size;
  const organizationCount = new Set(allJobs.map((job) => job.organization.slug)).size;

  return (
    <main>
      <section className="hero">
        <div className="hero-orbit orbit-one" />
        <div className="hero-orbit orbit-two" />
        <p className="eyebrow">THE GREAT INDIAN OUTDOORS</p>
        <h1>
          Discover Indian Outdoors
          <br />
          Away from your desk.
        </h1>
        <p>
          Outdoor careers across India — trek leading, outdoor education,
          conservation, water sports and more. And when you are ready, the
          best seasons abroad too.
        </p>
        <form action="/jobs" className="search">
          <input
            name="q"
            placeholder="Search guide, instructor, conservation…"
          />
          <button>
            Explore opportunities <span aria-hidden="true">↗</span>
          </button>
        </form>
        <div className="hero-stats">
          <div>
            <strong>{indiaJobs.length}</strong>
            <span>roles in India</span>
          </div>
          <div>
            <strong>{organizationCount}</strong>
            <span>organizations hiring</span>
          </div>
          <div>
            <strong>{abroadCountries}</strong>
            <span>countries for your next season abroad</span>
          </div>
        </div>
      </section>

      <section className="section discover">
        <div className="section-title">
          <div>
            <p className="eyebrow">OUTDOOR JOBS IN INDIA</p>
            <h2>Make the next season count.</h2>
          </div>
          <Link href="/jobs?country=India">
            See all jobs in India <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="grid">
          {indiaJobs.length === 0 ? (
            <p className="muted">
              New Indian roles are being added every week.{" "}
              <Link className="text-link" href="/jobs">Browse all opportunities →</Link>
            </p>
          ) : (
            indiaJobs.slice(0, 9).map((job) => <JobCard key={job.id} job={job} />)
          )}
        </div>
      </section>

      {abroadJobs.length > 0 && (
        <section className="section discover abroad">
          <div className="section-title">
            <div>
              <p className="eyebrow">GO ABROAD</p>
              <h2>Ready for a season overseas?</h2>
              <p className="muted">
                Trusted outdoor organizations around the world that hire
                internationally.
              </p>
            </div>
            <Link href="/jobs?scope=abroad">
              See all roles abroad <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="grid">
            {featuredAbroad.slice(0, 6).map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </section>
      )}

      <section className="pathways">
        <div>
          <p className="eyebrow">A CLEARER PATH OUTSIDE</p>
          <h2>
            Whether you’re just starting out or building your next expedition.
          </h2>
        </div>
        <div className="pathway-grid">
          <article>
            <span>01</span>
            <h3>Discover</h3>
            <p>Search outdoor roles across India by place, season and work type.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Get ready</h3>
            <p>
              Build a profile that makes your field skills and availability
              clear.
            </p>
          </article>
          <article>
            <span>03</span>
            <h3>Go further</h3>
            <p>
              Grow from a first season in India to expeditions and programmes
              abroad.
            </p>
          </article>
        </div>
      </section>

      <section className="split">
        <div>
          <p className="eyebrow">FOR CANDIDATES</p>
          <h2>Outdoor work in India, without the guesswork.</h2>
          <p>
            Filter by category, location, season and work type. Keep your
            profile ready for the roles that fit — at home or abroad.
          </p>
          <Link className="text-link" href="/jobs">
            Find your next role →
          </Link>
        </div>
        <div className="employer-panel">
          <p className="eyebrow">FOR EMPLOYERS</p>
          <h2>Hire people made for the field.</h2>
          <p>
            Publish jobs, manage applicants and build a trusted profile for your
            programme or organization.
          </p>
          <Link className="button" href="/dashboard">
            Start hiring <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
