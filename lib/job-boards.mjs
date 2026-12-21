// Public job-board leads for India, read through Adzuna's official search API.
// Board listings come from many unknown employers, so they never publish directly:
// each one becomes a NEEDS_REVIEW lead for the site owner.
import {createHash} from 'node:crypto';
import {inferJobCategory} from './job-categories.mjs';
import {plain, indianPlace} from './job-scraper.mjs';

export const BOARD_QUERIES = [
  'trek leader', 'trekking guide', 'outdoor educator', 'outdoor instructor', 'outdoor education',
  'adventure instructor', 'adventure camp', 'camp counsellor', 'experiential learning facilitator',
  'scuba instructor', 'divemaster', 'rafting guide', 'kayak instructor', 'climbing instructor',
  'mountaineering', 'naturalist', 'wildlife conservation', 'field assistant wildlife', 'forest ranger',
  'nature educator', 'eco tourism guide', 'lifeguard', 'ski instructor', 'surf instructor',
];

// A title has to look like outdoor work on its own, or be a generic role whose text is clearly outdoors.
const OUTDOOR_TITLE = /\b(trek\w*|hik\w*|outdoor|adventure|camp(?:s|ing)?|naturalist|wildlife|conservation|forest\w*|ecolog\w*|eco[- ]?tourism|nature|scuba|div(?:e|ing|emaster)|raft\w*|kayak\w*|canoe\w*|climb\w*|mountaineer\w*|expedition|experiential|field (?:assistant|researcher|biologist|officer|staff)|ranger|lifeguard|ski(?:ing)?|snowboard\w*|surf\w*|sail\w*|paraglid\w*|safari|jungle|himalaya\w*)\b/i;
const GENERIC_ROLE = /\b(instructor|guide|leader|facilitator|educator|coordinator|trainer|counsell?or|intern(?:ship)?)\b/i;
const OUTDOOR_TEXT = /\b(trek\w*|outdoor|adventure|camp\w*|wildlife|conservation|forest|nature|mountain\w*|himalaya\w*|river|rafting|kayak\w*|climbing|expedition|experiential|wilderness|safari|field ?work)\b/gi;
const NOT_OUTDOOR = /\b(tele ?caller|telesales|bpo|call cent(?:er|re)|software|developer|programmer|insurance|loan|credit card|real estate|recovery agent|data entry|delivery (?:boy|partner|executive)|security guard|tour (?:package|sales)|travel sales|visa (?:counsell?or|consultant)|holiday packages?)\b/i;

/** Whether a board listing looks like genuine outdoor work rather than keyword noise. */
export function isOutdoorListing(title, description = '') {
  const t = plain(title);
  if (!t || NOT_OUTDOOR.test(t)) return false;
  if (OUTDOOR_TITLE.test(t)) return true;
  return GENERIC_ROLE.test(t) && (String(description).match(OUTDOOR_TEXT) || []).length >= 2;
}

function workTypeFromBoard(item) {
  if (/intern/i.test(item.title)) return 'INTERNSHIP';
  if (/seasonal/i.test(item.title + ' ' + item.description)) return 'SEASONAL';
  if (item.contract_time === 'part_time') return 'PART_TIME';
  if (item.contract_time === 'full_time') return 'FULL_TIME';
  return 'UNSPECIFIED';
}

/** Turns one Adzuna result into a review-queue lead, or null when it is not outdoor work. */
export function boardLead(item, {organizations = [], now = new Date()} = {}) {
  const title = plain(item.title);
  const description = plain(item.description);
  if (!item.id || !isOutdoorListing(title, description)) return null;
  const created = new Date(item.created);
  if (Number.isFinite(created.getTime()) && now - created > 45 * 86400000) return null;
  let applicationUrl;
  try { const u = new URL(item.redirect_url); if (u.protocol === 'https:' || u.protocol === 'http:') applicationUrl = u.href; } catch {}
  if (!applicationUrl) return null;
  const company = plain(item.company?.display_name) || 'Needs verification';
  const normalize = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
  const organization = organizations.find(org => normalize(org.name) === normalize(company));
  const location = plain(item.location?.display_name) || indianPlace(title + ' ' + description);
  const summary = description.slice(0, 1200);
  return {
    sourceType: 'JOB_BOARD', sourceUrl: applicationUrl,
    fingerprint: 'board:adzuna:' + createHash('sha256').update(String(item.id)).digest('hex').slice(0, 32),
    rawText: [title, company, location, summary].filter(Boolean).join('\n'),
    status: 'NEEDS_REVIEW',
    extraction: {
      title, category: inferJobCategory(title), categoryManual: false,
      organization: organization?.name || company, organizationId: organization?.id || null, organizationSlug: organization?.slug || null,
      country: 'India', location: location || undefined, jobType: workTypeFromBoard({...item, title, description}),
      summary, applicationUrl, confidence: organization ? 0.7 : 0.55,
      issues: ['Listed on a public job board: confirm the employer and that the vacancy is still open before approving'],
      board: {provider: 'adzuna', id: String(item.id), created: item.created || null, collectedAt: now.toISOString()},
    },
  };
}

/** Searches Adzuna India for every outdoor query and returns de-duplicated raw results. */
export async function searchAdzunaIndia({appId, appKey, queries = BOARD_QUERIES, fetchImpl = fetch, pages = 1, perPage = 50, maxDaysOld = 30} = {}) {
  if (!appId || !appKey) throw new Error('ADZUNA_APP_ID and ADZUNA_APP_KEY are required');
  const results = new Map(); const errors = [];
  for (const what of queries) {
    for (let page = 1; page <= pages; page++) {
      const url = new URL('https://api.adzuna.com/v1/api/jobs/in/search/' + page);
      for (const [key, value] of Object.entries({app_id: appId, app_key: appKey, what, results_per_page: String(perPage), max_days_old: String(maxDaysOld), sort_by: 'date', 'content-type': 'application/json'})) url.searchParams.set(key, value);
      try {
        const response = await fetchImpl(url, {headers: {Accept: 'application/json'}, signal: AbortSignal.timeout(20000)});
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const body = await response.json();
        if (!Array.isArray(body.results)) throw new Error('Unexpected response');
        for (const item of body.results) if (item?.id && !results.has(String(item.id))) results.set(String(item.id), {...item, query: what});
        if (body.results.length < perPage) break;
      } catch (error) {
        // Never echo the request URL: it contains the API key.
        errors.push(what + ': ' + String(error.message).replace(/app_(?:id|key)=[^&\s]+/g, '[key]'));
        break;
      }
      await new Promise(resolve => setTimeout(resolve, 400));
    }
  }
  return {results: [...results.values()], errors};
}
