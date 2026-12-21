// Where, when and what-it-needs for each job, worked out from its listing so the
// homepage explorer can filter by region, season and certificates.
import {indianPlace} from './india-places.mjs';

/** Fine regions, laid out on a rough 6-column map of India (row, column from 1). */
export const REGIONS = Object.freeze([
  {key: 'ladakh-kashmir', label: 'Ladakh & Kashmir', zone: 'himalaya', row: 1, col: 3},
  {key: 'himachal', label: 'Himachal', zone: 'himalaya', row: 2, col: 3},
  {key: 'uttarakhand', label: 'Uttarakhand', zone: 'himalaya', row: 2, col: 4},
  {key: 'north-plains', label: 'Delhi & the north', zone: 'plains', row: 3, col: 3},
  {key: 'rajasthan-gujarat', label: 'Rajasthan & Gujarat', zone: 'plains', row: 3, col: 2},
  {key: 'northeast', label: 'Sikkim & the Northeast', zone: 'himalaya', row: 3, col: 5},
  {key: 'central-east', label: 'Central & East', zone: 'plains', row: 4, col: 4},
  {key: 'maharashtra', label: 'Maharashtra & Sahyadri', zone: 'ghats', row: 4, col: 2},
  {key: 'goa', label: 'Goa', zone: 'ghats', row: 5, col: 2},
  {key: 'karnataka', label: 'Karnataka', zone: 'ghats', row: 5, col: 3},
  {key: 'south', label: 'Kerala & Tamil Nadu', zone: 'ghats', row: 6, col: 3},
  {key: 'andaman', label: 'Andaman Islands', zone: 'islands', row: 5, col: 6},
  {key: 'across-india', label: 'Across India', zone: 'across', row: 1, col: 1},
  {key: 'overseas', label: 'Overseas', zone: 'overseas', row: 1, col: 6},
]);

/** Broad directions for the signpost. */
export const ZONES = Object.freeze([
  {key: 'himalaya', label: 'The Himalaya'},
  {key: 'ghats', label: 'Sahyadri & Western Ghats'},
  {key: 'islands', label: 'Andaman Islands'},
  {key: 'plains', label: 'Cities & plains'},
  {key: 'across', label: 'Across India'},
  {key: 'overseas', label: 'Overseas'},
]);

/** @type {Array<[RegExp, string]>} */
const PLACE_REGION = [
  [/ladakh|\bleh\b|kashmir|jammu|zanskar|kargil/i, 'ladakh-kashmir'],
  [/himachal|manali|dharamshala|spiti|kullu|shimla|bir\b/i, 'himachal'],
  [/uttarakhand|dehradun|rishikesh|uttarkashi|garhwal|kumaon|sankri|mussoorie|nainital/i, 'uttarakhand'],
  [/sikkim|darjeeling|assam|arunachal|meghalaya|nagaland|manipur|mizoram|tripura|shillong|guwahati|north[- ]?east/i, 'northeast'],
  [/andaman|havelock|swaraj dweep|neil island|port blair/i, 'andaman'],
  [/maharashtra|mumbai|pune|thane|sahyadri|lonavala|nashik/i, 'maharashtra'],
  [/\bgoa\b/i, 'goa'],
  [/karnataka|bengaluru|bangalore|mysuru|mysore|coorg|hampi|chikmagalur/i, 'karnataka'],
  [/kerala|tamil nadu|chennai|munnar|ooty|kodaikanal|wayanad/i, 'south'],
  [/rajasthan|gujarat|jaipur|udaipur|ahmedabad|kutch/i, 'rajasthan-gujarat'],
  [/delhi|gurugram|gurgaon|noida|haryana|punjab|uttar pradesh|chandigarh/i, 'north-plains'],
  [/madhya pradesh|chhattisgarh|odisha|bihar|jharkhand|telangana|hyderabad|andhra|kolkata|west bengal/i, 'central-east'],
];

/** The fine region for a job, from its region text, country and description.
 * @param {{title?: string, region?: string|null, country?: string, description?: string}} job
 * @returns {string} */
export function regionFor(job) {
  if (!/^india$/i.test(String(job.country || '').trim())) return 'overseas';
  const where = [job.region, job.title].filter(Boolean).join(' ');
  for (const [pattern, key] of PLACE_REGION) if (pattern.test(where)) return key;
  const place = indianPlace(String(job.description || '').slice(0, 600));
  if (place) for (const [pattern, key] of PLACE_REGION) if (pattern.test(place)) return key;
  return 'across-india';
}

/** @param {string} regionKey @returns {string} */
export const zoneFor = regionKey => REGIONS.find(r => r.key === regionKey)?.zone || 'across';

const ALL = [1,2,3,4,5,6,7,8,9,10,11,12];
const range = (from, to) => from <= to ? ALL.filter(m => m >= from && m <= to) : ALL.filter(m => m >= from || m <= to);

/**
 * The typical season for a job: a label and the months it covers. These are the usual
 * windows for that kind of work and place, not dates the employer gave.
 */
export function seasonFor(job, regionKey = regionFor(job)) {
  const text = `${job.title} ${job.description || ''}`;
  const zone = zoneFor(regionKey);
  const category = job.category || '';
  if (category === 'WATER_SPORTS' && regionKey === 'andaman') return {key: 'andaman-dive', label: 'Andaman dive season', months: range(10, 5)};
  if (category === 'WATER_SPORTS' && /raft|kayak|river/i.test(text) && zone === 'himalaya') return {key: 'river', label: 'Himalayan river season', months: range(9, 6)};
  if (['TREKKING_GUIDING', 'ADVENTURE_INSTRUCTION'].includes(category) && zone === 'himalaya') return {key: 'himalaya-treks', label: 'Himalayan trek seasons', months: [...range(4, 6), ...range(9, 11)]};
  if (['TREKKING_GUIDING', 'ADVENTURE_INSTRUCTION'].includes(category) && zone === 'ghats') return {key: 'sahyadri', label: 'Sahyadri season, monsoon to winter', months: range(6, 2)};
  if (regionKey === 'overseas' && /\bsummer\b/i.test(text)) return {key: 'northern-summer', label: 'Northern summer', months: range(5, 8)};
  if (regionKey === 'overseas' && /\b(winter|ski|snowboard)\w*/i.test(text)) return {key: 'northern-winter', label: 'Northern winter', months: range(12, 3)};
  if (job.jobType === 'SEASONAL' || job.workType === 'SEASONAL') return {key: 'seasonal', label: 'Seasonal, dates on the listing', months: ALL};
  return {key: 'year-round', label: 'Year-round', months: ALL};
}

export const CERTIFICATES = Object.freeze([
  {key: 'bmc', label: 'Basic Mountaineering Course (BMC)', pattern: /basic mountaineering|\bBMC\b/i},
  {key: 'amc', label: 'Advanced Mountaineering Course (AMC)', pattern: /advanced? mountaineering|\bAMC\b/i},
  {key: 'firstaid', label: 'First aid or wilderness first responder', pattern: /first[- ]aid|first responder|wilderness first|\bWFR\b|\bWFA\b|\bCPR\b/i},
  {key: 'divemaster', label: 'Divemaster (PADI or equivalent)', pattern: /divemaster/i},
  {key: 'scubainstr', label: 'Scuba instructor certification', pattern: /(?:scuba|padi|ssi|dive)\w*[^.]{0,60}instructor (?:certification|rating|qualification)|instructor (?:certification|rating)[^.]{0,60}(?:padi|ssi|scuba|dive)/i},
  {key: 'swiftwater', label: 'Swiftwater rescue', pattern: /swift ?water|\bSWRT\b|white ?water rescue/i},
  {key: 'lifeguard', label: 'Lifeguard', pattern: /lifeguard/i},
]);

/** Certificates a listing mentions, in the employer's own words. */
export function certificatesFor(job) {
  const text = `${job.title} ${job.description || ''}`;
  const found = CERTIFICATES.filter(c => c.pattern.test(text)).map(c => c.key);
  // "Scuba Diving Instructor ... needs active instructor certification" names the sport only in the title.
  if (!found.includes('scubainstr') && /scuba|dive|diving|padi/i.test(job.title) && /instructor (?:certification|rating|qualification)/i.test(text)) found.push('scubainstr');
  // A scuba instructor role that asks for instructor certification also implies diving skills;
  // drop "divemaster" if it was only mentioned as people the instructor works with.
  if (found.includes('scubainstr') && !/divemaster (?:certification|rating|qualification|level)/i.test(text)) return found.filter(k => k !== 'divemaster');
  return found;
}

/** Everything the explorer needs about one job. */
export function facetsFor(job) {
  const region = regionFor(job);
  return {region, zone: zoneFor(region), season: seasonFor(job, region), certificates: certificatesFor(job)};
}
