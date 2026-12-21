import {createHash} from 'node:crypto';
import {indianPlace,INDIAN_PLACES} from './india-places.mjs';
const USERNAME=/^[a-zA-Z0-9._]{1,30}$/;
export function instagramUsername(value){const name=String(value||'').replace(/^@/,'');if(!USERNAME.test(name))throw Error('Invalid Instagram username');return name.toLowerCase();}
export function instagramFingerprint(account,id){return 'instagram:'+createHash('sha256').update(instagramUsername(account)+'\n'+String(id)).digest('hex');}
// Outdoor roles that a hiring post usually names.
const ROLE_NOUN='(?:leaders?|instructors?|guides?|educators?|facilitators?|counsell?ors?|coordinators?|managers?|executives?|naturalists?|assistants?|interns?(?:hips?)?|volunteers?|photographers?|videographers?|writers?|creators?|chefs?|cooks?|drivers?|lifeguards?|divemasters?|marshals?|mentors?|trainers?|rangers?|researchers?|staff|crew|team members?)';
const STRONG=[
 /\b(?:we(?:'|’)?re|we are|now|currently|actively)\s+(?:hiring|recruiting)\b/i,
 /\bhiring\s*(?:alert|now|!|:)/i, /\b(?:recruitment|vacanc(?:y|ies)|job openings?|career opportunit(?:y|ies)|openings? for)\b/i,
 /\bpositions?\s+(?:open|available|vacant)\b/i, /\bjoin\s+(?:our|the)\s+(?:team|crew|family)\b/i, /\bjoin\s+us\s+as\b/i,
 /\b(?:send|email|mail|share|dm)\s+(?:us\s+)?(?:your\s+)?(?:cv|resume|résumé|portfolio)\b/i, /\b(?:cv|resume)s?\s+(?:to|at)\b/i,
 /\bapply\s+(?:now|here|today|via|through|at|using|before|by)\b/i, /\b(?:dm|message)\s+(?:us\s+)?to\s+apply\b/i, /\blink\s+in\s+(?:our\s+)?bio\s+to\s+apply\b/i,
 new RegExp('\\b(?:looking for|seeking|hiring|wanted|need|needed|required|requirement for)\\s+(?:an?\\s+|experienced\\s+|passionate\\s+|freelance\\s+|female\\s+|male\\s+)*(?:[a-z&/-]+\\s+){0,3}'+ROLE_NOUN+'\\b','i'),
 new RegExp('\\b'+ROLE_NOUN+'\\s+(?:wanted|needed|required)\\b','i'),
 // Hindi and Hinglish
 /भर्ती|नौकरी|रिक्ति|आवश्यकता है|आवेदन करें|हम ढूंढ रहे|\bbharti\b|\bnaukri\b|\bzaroorat hai\b|\bzarurat hai\b/i,
 // Other languages already seen on monitored accounts
 /\b(?:buscamos|trabaja con nosotros|recrutamento|vagas|rejoignez|on recrute|stellenangebote?|wir suchen)\b/i,
 /#(?:hiring|nowhiring|wearehiring|jobs|jobopening|jobalert|vacancy|vacancies|recruitment|careers|joinourteam|internship|trekleaderjobs|outdoorjobs)\b/i,
];
export function recruitmentSignal(caption=''){
 const text=String(caption||'');
 return STRONG.some(pattern=>pattern.test(text));
}

const LEAD_WORDS=/^(?:we|are|re|is|now|currently|actively|hiring|recruiting|looking|seeking|for|a|an|the|our|new|need|needed|wanted|required|requirement|join|us|as|experienced|passionate|enthusiastic|dedicated|energetic|female|male|calling|all|alert|urgent|urgently|immediate|immediately|openings?|position|role|job|vacancy|of|to|and|with|in)$/i;
function titleCase(text){return text.replace(/\b([a-z])/g,(m,c)=>c.toUpperCase()).replace(/\b(And|Of|For|The)\b/g,w=>w.toLowerCase());}

/** Picks the role, place, timing and application route out of a hiring caption. */
export function extractInstagramFields(caption=''){
 const text=String(caption||'').replace(/[#@]/g,' ').replace(/[\u200b-\u200f\ufeff]/g,'');
 const role=new RegExp('((?:[A-Za-z&/-]+\\s+){0,4})'+ROLE_NOUN+'\\b','gi');
 const places=new RegExp('^(?:'+INDIAN_PLACES.join('|')+')$','i');
 const candidates=[];
 for(const match of text.matchAll(role)){
  const words=match[0].trim().split(/\s+/);
  while(words.length>1&&(LEAD_WORDS.test(words[0])||places.test(words[0])))words.shift();
  const candidate=words.join(' ').replace(/[^\p{L}\p{N}&/ -]/gu,'').trim();
  if(candidate.split(/\s+/).length<=5&&!/^(?:team members?|staff|crew)$/i.test(candidate)&&!LEAD_WORDS.test(candidate))
   candidates.push(titleCase(candidate.toLowerCase()).replace(/(Leader|Instructor|Guide|Educator|Facilitator|Counsellor|Counselor|Coordinator|Manager|Naturalist|Assistant|Intern|Volunteer|Trainer|Mentor|Ranger|Researcher|Photographer|Videographer|Writer|Chef|Cook|Driver|Lifeguard|Divemaster|Marshal|Executive)s\b/,'$1'));
 }
 // "Internship" or "volunteer" usually describes the role named next to it, so prefer that role.
 const title=candidates.find(c=>!/^(?:internships?|interns?|volunteers?)$/i.test(c))||candidates[0];
 const place=indianPlace(text);
 let jobType='UNSPECIFIED';
 if(/\bintern(?:ship)?s?\b/i.test(text))jobType='INTERNSHIP';
 else if(/\bvolunteer/i.test(text)&&!/\bpaid\b|\bsalary\b|\bstipend\b/i.test(text))jobType='VOLUNTEER';
 else if(/\bseason(?:al)?\b/i.test(text))jobType='SEASONAL';
 else if(/\bpart[ -]?time\b|\bfreelanc/i.test(text))jobType='PART_TIME';
 else if(/\bfull[ -]?time\b/i.test(text))jobType='FULL_TIME';
 const date='(\\d{1,2}(?:st|nd|rd|th)?\\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?(?:,?\\s+\\d{4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?|\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4})';
 const deadline=new RegExp('(?:last date|deadline|apply (?:by|before)|applications? close[sd]?(?: on)?|before|by)\\s*[:\\-–]?\\s*(?:is\\s+)?'+date,'i').exec(text)?.[1];
 const email=/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/.exec(String(caption||''))?.[0];
 let applicationUrl;
 for(const raw of String(caption||'').match(/https?:\/\/[^\s)]+/g)||[]){try{const u=new URL(raw.replace(/[.,!]+$/,''));if(u.protocol==='https:'&&!u.username&&!u.password){applicationUrl=u.href;break;}}catch{}}
 const applyHint=email?'Email '+email:applicationUrl?'Application link in the post':/link\s+in\s+(?:our\s+)?bio/i.test(text)?'Link in the account’s bio':/\b(?:dm|direct message|message us)\b/i.test(text)?'Send the account a direct message':undefined;
 return {title,location:place,country:place?'India':undefined,jobType,deadline,applyHint,applicationUrl};
}
function safePostUrl(value,username){try{const u=new URL(value);if(!['www.instagram.com','instagram.com'].includes(u.hostname)||u.protocol!=='https:'||u.username||u.password)return null;u.search='';u.hash='';return u.href;}catch{return null;}}
export function normalizeInstagramMedia(item,source,{story=false,now=new Date()}={}){
 if(!/^\d+$/.test(String(item.id||'')))throw Error('Media identifier is missing');
 const username=instagramUsername(source.username);
 const date=new Date(item.timestamp);if(Number.isNaN(date.getTime()))throw Error('Media timestamp is missing');
 const expiresAt=story?new Date(date.getTime()+86400000).toISOString():null;
 const permalink=safePostUrl(item.permalink,username);
 return {id:String(item.id),username,kind:story?'STORY':item.media_product_type==='REELS'?'REEL':item.media_type==='VIDEO'?'VIDEO':item.media_type==='CAROUSEL_ALBUM'?'CAROUSEL':'POST',caption:String(item.caption||'').slice(0,2200),permalink,sourceUrl:permalink||'https://www.instagram.com/'+username+'/',postedAt:date.toISOString(),expiresAt,expired:Boolean(expiresAt&&new Date(expiresAt)<=now),collectedAt:now.toISOString(),organizationSlug:source.organizationSlug||null,requiresVisualReview:story||!item.caption};
}
export function createInstagramClient({accessToken,accountId,version,fetchImpl=fetch,timeout=15000,pages=3}={}){
 if(!accessToken||!/^\d+$/.test(accountId||''))throw Error('Instagram access token and numeric account ID are required');
 if(!/^v\d{1,3}\.\d{1,2}$/.test(version||''))throw Error('Set INSTAGRAM_API_VERSION to the supported version shown in the Meta app');
 if(!Number.isInteger(pages)||pages<1||pages>10)throw Error('Instagram page limit must be between 1 and 10');
 async function request(path,params={}){
  const url=new URL('https://graph.facebook.com/'+version+'/'+path);
  for(const [key,value]of Object.entries(params))url.searchParams.set(key,value);
  const response=await fetchImpl(url,{headers:{Authorization:'Bearer '+accessToken,Accept:'application/json'},signal:AbortSignal.timeout(timeout)});
  let body;try{body=await response.json();}catch{throw Error('Meta returned an invalid response');}
  if(!response.ok||body.error){const code=body.error?.code;const message=code===190?'Instagram authorization expired or is invalid':code===10||code===200?'Instagram permission or app approval is required':response.status===429||[4,17,32,613].includes(code)?'Instagram rate limit reached; retry later':'Instagram request rejected; check account eligibility and app configuration';const error=new Error(message+(Number.isInteger(code)?' (Meta code '+code+')':''));error.code=code;error.status=response.status;throw error;}
  return body;
 }
 const fields='id,caption,media_type,media_product_type,permalink,timestamp';
 async function ownedEdge(edge,source){
  const output=[];let cursor;
  for(let page=0;page<pages;page++){
   const body=await request(accountId+'/'+edge,{fields:edge==='stories'?'id,media_type,permalink,timestamp':fields,limit:'25',...(cursor?{after:cursor}:{})});
   if(!Array.isArray(body.data))throw Error('Instagram returned no media collection');
   for(const item of body.data)output.push(normalizeInstagramMedia(item,source,{story:edge==='stories'}));
   // Never follow paging.next: it can contain credentials. Rebuild trusted requests.
   const after=body.paging?.cursors?.after;if(!body.paging?.next||typeof after!=='string'||after.length>2000||after===cursor)break;cursor=after;
  }
  return output;
 }
 return {
  async identity(expected){const body=await request(accountId,{fields:'id,username'});if(instagramUsername(body.username)!==instagramUsername(expected))throw Error('Connected Instagram account does not match the configured username');return {id:String(body.id),username:instagramUsername(body.username)};},
  async managed(source){await this.identity(source.username);const media=await ownedEdge('media',source);let stories=[],storyError;try{stories=await ownedEdge('stories',source);}catch(e){storyError=e.message;}return {media:[...media,...stories],storyError};},
  async discover(source){
   const username=instagramUsername(source.username),output=[];let cursor,profileWebsite;
   for(let page=0;page<pages;page++){
    // External-account discovery intentionally has no Stories edge.
    if(cursor&&!/^[A-Za-z0-9_+/=-]+$/.test(cursor))throw Error('Meta returned an unsupported pagination cursor');
    const connection='media.limit(25)'+(cursor?'.after('+cursor+')':'');
    const body=await request(accountId,{fields:'business_discovery.username('+username+'){id,username,website,'+connection+'{'+fields+'}}'});
    profileWebsite=body.business_discovery?.website;
    const media=body.business_discovery?.media;if(!Array.isArray(media?.data))throw Error('Public professional-account media is unavailable');
    for(const item of media.data)output.push(normalizeInstagramMedia(item,source));
    const after=media.paging?.cursors?.after;if(!media.data.length||typeof after!=='string'||!after||after.length>2000||after===cursor)break;cursor=after;
   }
   return {media:output,profileWebsite};
  },
 };
}

export function instagramLead(record,organization){
 if(record.expired||(!recruitmentSignal(record.caption)&&record.kind!=='STORY'))return null;
 const summary=record.caption.slice(0,1500)||'A live Instagram story needs visual review. Verify recruitment details before creating a job.';
 const fields=extractInstagramFields(record.caption);
 return {sourceType:'INSTAGRAM',sourceUrl:record.sourceUrl,fingerprint:instagramFingerprint(record.username,record.id),rawText:summary,
  extraction:{title:fields.title||'Recruitment post from @'+record.username,organization:organization?.name||'Needs verification',organizationId:organization?.id||null,organizationSlug:organization?.slug||null,
   country:fields.country||'Not specified',location:fields.location,jobType:fields.jobType,deadline:fields.deadline,applyHint:fields.applyHint,applicationUrl:fields.applicationUrl,summary,confidence:fields.title?0.6:0.35,issues:['Verify the vacancy, employer, location, eligibility, and application details before approval'],instagram:{mediaId:record.id,username:record.username,kind:record.kind,postedAt:record.postedAt,collectedAt:record.collectedAt,expiresAt:record.expiresAt,permalink:record.permalink,requiresVisualReview:record.requiresVisualReview}},status:'NEEDS_REVIEW'};
}
