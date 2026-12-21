'use client';
import {useEffect,useRef,useState,type KeyboardEvent} from 'react';
import Link from 'next/link';
import type {Job} from '@/lib/types';
import {JobCard,type JobExtra} from '@/components/job-card';
import {REGIONS,ZONES,CERTIFICATES} from '@/lib/job-facets.mjs';

export type HomeJob=Job&{isIndia:boolean;region:string;zone:string;seasonKey:string;seasonLabel:string;months:number[];certs:string[]};
type Tab='where'|'when'|'certs';
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const SEASON_COLORS:Record<string,string>={'andaman-dive':'#1F5FA0','himalaya-treks':'#2F6B3A','sahyadri':'#7A4420','river':'#2E7D8C','northern-summer':'#8A6A00','northern-winter':'#4F5FA0'};
const SHOWN=12;
const STORE='tgio-certificates';

function monthRuns(months:number[]){
 // Consecutive months as [from,to] runs on a Jan–Dec row, so a season crossing the new year draws in two pieces.
 const sorted=[...new Set(months)].sort((a,b)=>a-b);const runs:[number,number][]=[];
 for(const m of sorted){const last=runs[runs.length-1];if(last&&last[1]===m-1)last[1]=m;else runs.push([m,m]);}
 return runs;
}
const listMonths=(ms:number[])=>{const runs=monthRuns(ms);return runs.map(([a,b])=>a===b?MONTHS[a-1]:MONTHS[a-1]+'–'+MONTHS[b-1]).join(', ');};

export function HomeExplorer({jobs}:{jobs:HomeJob[]}){
 const [zone,setZone]=useState<string|null>(null);
 const [region,setRegion]=useState<string|null>(null);
 const [months,setMonths]=useState<number[]>([]);
 const [held,setHeld]=useState<string[]>([]);
 const [tab,setTab]=useState<Tab>('where');
 const [query,setQuery]=useState('');
 const results=useRef<HTMLDivElement>(null);
 const tabRefs=useRef<Record<Tab,HTMLButtonElement|null>>({where:null,when:null,certs:null});

 // Certificates are remembered on this device only, so returning visitors don't tick them again.
 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem(STORE)||'[]');if(Array.isArray(saved))setHeld(saved.filter((k:unknown)=>typeof k==='string'));}catch{}},[]);
 function toggleHeld(key:string){const next=held.includes(key)?held.filter(k=>k!==key):[...held,key];setHeld(next);try{localStorage.setItem(STORE,JSON.stringify(next));}catch{}}

 const q=query.trim().toLowerCase();
 const byQuery=(j:HomeJob)=>!q||[j.title,j.organization.name,j.location,j.summary].join(' ').toLowerCase().includes(q);
 const byMonths=(j:HomeJob)=>!months.length||j.months.some(m=>months.includes(m));
 const byPlace=(j:HomeJob)=>region?j.region===region:zone?j.zone===zone:true;
 const base=jobs.filter(j=>byQuery(j)&&byMonths(j));
 const certStatus=(j:HomeJob):'yes'|'missing'|'none'=>!j.certs.length?'none':j.certs.every(c=>held.includes(c))?'yes':'missing';
 const rank={yes:0,none:1,missing:2};
 let visible=base.filter(byPlace);
 if(held.length)visible=[...visible].sort((a,b)=>rank[certStatus(a)]-rank[certStatus(b)]);
 const qualify=held.length?visible.filter(j=>certStatus(j)==='yes').length:0;

 const zoneCount=(k:string)=>base.filter(j=>j.zone===k).length;
 const regionCount=(k:string)=>base.filter(j=>j.region===k).length;
 const signs=ZONES.filter(z=>z.key==='overseas'||zoneCount(z.key)>0).slice(0,5);
 const seasons=[...new Map(jobs.filter(j=>SEASON_COLORS[j.seasonKey]).map(j=>[j.seasonKey,{key:j.seasonKey,label:j.seasonLabel,months:j.months}])).values()];
 const certLabel=(k:string)=>CERTIFICATES.find(c=>c.key===k)?.label.replace(/ \(.*\)| or .*/,'')||k;

 function chooseZone(k:string){setRegion(null);setZone(zone===k?null:k);setTab('where');
  const reduce=typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  results.current?.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});}
 function chooseRegion(k:string){setZone(null);setRegion(region===k?null:k);}
 function toggleMonth(m:number){setMonths(months.includes(m)?months.filter(x=>x!==m):[...months,m]);}
 function clearAll(){setZone(null);setRegion(null);setMonths([]);setQuery('');}
 function onTabKey(e:KeyboardEvent){const order:Tab[]=['where','when','certs'];const i=order.indexOf(tab);
  const next=e.key==='ArrowRight'?order[(i+1)%3]:e.key==='ArrowLeft'?order[(i+2)%3]:null;if(next){e.preventDefault();setTab(next);tabRefs.current[next]?.focus();}}

 const placeLabel=region?REGIONS.find(r=>r.key===region)?.label:zone?ZONES.find(z=>z.key===zone)?.label:null;
 const parts=[placeLabel?`in ${placeLabel}`:null,months.length?`in season during ${listMonths(months)}`:null,q?`matching “${query.trim()}”`:null].filter(Boolean);
 const summary=`${visible.length} ${visible.length===1?'role':'roles'}${parts.length?' '+parts.join(', '):''}`;
 const extrasFor=(j:HomeJob):JobExtra[]=>{const out:JobExtra[]=[];
  if(j.seasonKey!=='year-round'&&j.seasonKey!=='seasonal')out.push({text:j.seasonLabel,tone:'season'});
  if(held.length){const s=certStatus(j);if(s==='yes')out.push({text:'You have the certificates',tone:'yes'});else if(s==='missing')out.push({text:'Needs '+j.certs.filter(c=>!held.includes(c)).map(certLabel).join(', '),tone:'missing'});}
  return out;};

 return <>
  <section className="signpost-hero">
   <div className="signpost-inner">
    <div className="signpost-copy">
     <h1 className="display">Which way are you headed?</h1>
     <p>Outdoor jobs across India, from dive shops in the Andamans to weekend treks in the Sahyadri, and seasons abroad when you are ready. Pick a direction to start.</p>
     <form className="explorer-search" action="/jobs" role="search" onSubmit={e=>{if(!q)e.preventDefault();}}>
      <label className="sr-only" htmlFor="home-q">Search roles, places or organizations</label>
      <input id="home-q" name="q" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try “Ladakh”, “divemaster” or “internship”" autoComplete="off"/>
      <button type="submit">Search all jobs</button>
     </form>
    </div>
    <nav className="signpost" aria-label="Choose a direction">
     <span className="signpost-pole" aria-hidden="true"/>
     {signs.map((z,i)=><button key={z.key} type="button" className={'sign '+(i%2?'sign-left':'sign-right')} aria-pressed={zone===z.key||(!!region&&REGIONS.find(r=>r.key===region)?.zone===z.key)} onClick={()=>chooseZone(z.key)}>
      <span className="sign-name">{z.label}</span><span className="sign-count">{zoneCount(z.key)} {zoneCount(z.key)===1?'role':'roles'}</span>
     </button>)}
    </nav>
   </div>
  </section>

  <section className="finder" ref={results} aria-labelledby="finder-heading">
   <h2 id="finder-heading" className="sr-only">Find roles</h2>
   <div className="finder-tabs" role="tablist" aria-label="Filter roles" onKeyDown={onTabKey}>
    {([['where','Where'],['when','When you are free'],['certs','Your certificates']] as [Tab,string][]).map(([key,label])=>
     <button key={key} ref={el=>{tabRefs.current[key]=el;}} type="button" role="tab" id={'tab-'+key} aria-controls={'panel-'+key} aria-selected={tab===key} tabIndex={tab===key?0:-1} onClick={()=>setTab(key)}>
      {label}{key==='where'&&placeLabel?<span className="tab-note">{placeLabel}</span>:null}{key==='when'&&months.length?<span className="tab-note">{months.length} {months.length===1?'month':'months'}</span>:null}{key==='certs'&&held.length?<span className="tab-note">{held.length} held</span>:null}
     </button>)}
   </div>

   <div className="finder-panel" role="tabpanel" id="panel-where" aria-labelledby="tab-where" hidden={tab!=='where'}>
    <p className="finder-help">Each tile is a part of India. Darker tiles have more roles open. Choose one to narrow the list.</p>
    <div className="region-map" role="group" aria-label="Regions">
     {REGIONS.map(r=>{const n=regionCount(r.key);const level=n>=5?3:n>=2?2:n?1:0;
      return <button key={r.key} type="button" className={'region-tile level-'+level} style={{gridRow:r.row,gridColumn:r.col}} aria-pressed={region===r.key} onClick={()=>chooseRegion(r.key)}>
       <span className="region-name">{r.label}</span><span className="region-count">{n?`${n} ${n===1?'role':'roles'}`:'None yet'}</span>
      </button>;})}
    </div>
   </div>

   <div className="finder-panel" role="tabpanel" id="panel-when" aria-labelledby="tab-when" hidden={tab!=='when'}>
    <p className="finder-help">Pick the months you are free. Roles whose usual season overlaps stay in the list, and year-round roles always do. Bands show typical seasons; each listing has its own dates.</p>
    <div className="month-strip" role="group" aria-label="Months you are free">
     {MONTHS.map((m,i)=><button key={m} type="button" aria-pressed={months.includes(i+1)} onClick={()=>toggleMonth(i+1)}>{m}</button>)}
    </div>
    <div className="season-bands">
     {seasons.map(s=>{const active=!months.length||s.months.some(m=>months.includes(m));const runs=monthRuns(s.months);const longest=runs.reduce((a,r,i)=>r[1]-r[0]>runs[a][1]-runs[a][0]?i:a,0);
      return <div key={s.key} className="season-row" title={s.label+': '+listMonths(s.months)}>
       {runs.map(([a,b],i)=><span key={a} className={'season-band'+(active?' is-active':'')} style={{gridColumn:`${a} / ${b+1}`,['--band' as string]:SEASON_COLORS[s.key]}}>{i===longest?s.label:''}</span>)}
      </div>;})}
    </div>
   </div>

   <div className="finder-panel" role="tabpanel" id="panel-certs" aria-labelledby="tab-certs" hidden={tab!=='certs'}>
    <p className="finder-help">Tick what you hold. Roles that mention only certificates you have move to the top, and the rest say what is still needed. Saved on this device only.</p>
    <fieldset className="cert-list"><legend className="sr-only">Certificates you hold</legend>
     {CERTIFICATES.map(c=><label key={c.key}><input type="checkbox" checked={held.includes(c.key)} onChange={()=>toggleHeld(c.key)}/>{c.label}</label>)}
    </fieldset>
   </div>

   <div className="finder-summary" aria-live="polite">
    <p><strong>{summary}</strong>{held.length?<> {qualify?`${qualify} mention only certificates you have.`:'None ask only for the certificates you have yet.'}</>:null}</p>
    {(zone||region||months.length>0||q)&&<button type="button" className="text-button" onClick={clearAll}>Clear filters</button>}
   </div>
   {visible.length?<ol className="job-list">{visible.slice(0,SHOWN).map(j=><JobCard key={j.id} job={j} extras={extrasFor(j)}/>)}</ol>
    :<div className="explorer-empty"><p>Nothing matches all of that right now. Try more months, a nearby region, or clear the filters.</p></div>}
   {visible.length>SHOWN&&<p className="explorer-more">Showing {SHOWN} of {visible.length}. <Link className="text-link" href={'/jobs'+(region==='overseas'||zone==='overseas'?'?scope=abroad':'')}>See every role on the jobs board</Link></p>}
  </section>
 </>;
}
