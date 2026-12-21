'use client';
import {useState} from 'react';
import Link from 'next/link';
import type {Job} from '@/lib/types';
import {JobCard} from '@/components/job-card';
import {ContourMap} from '@/components/contour-map';
import {TERRAINS,terrainFor} from '@/lib/terrain.mjs';

export type ExplorerJob=Job&{isIndia:boolean};
type Where='india'|'abroad'|'all';
const WHERE:{key:Where;label:string}[]=[{key:'india',label:'In India'},{key:'abroad',label:'Abroad'},{key:'all',label:'Anywhere'}];
const SHOWN=10;

export function TerrainExplorer({jobs}:{jobs:ExplorerJob[]}){
 const [terrain,setTerrain]=useState<string|null>(null);
 const [where,setWhere]=useState<Where>('india');
 const [query,setQuery]=useState('');
 const q=query.trim().toLowerCase();
 const inWhere=(job:ExplorerJob,w:Where)=>w==='all'||(w==='india')===job.isIndia;
 const matchesQuery=(job:ExplorerJob)=>!q||[job.title,job.organization.name,job.location,job.summary].join(' ').toLowerCase().includes(q);
 const inTerrain=(job:ExplorerJob,t:string|null)=>!t||terrainFor(job.category||'OTHER').key===t;
 const visible=jobs.filter(j=>inWhere(j,where)&&inTerrain(j,terrain)&&matchesQuery(j));
 const countFor=(t:string|null,w:Where=where)=>jobs.filter(j=>inWhere(j,w)&&inTerrain(j,t)&&matchesQuery(j)).length;
 const active=TERRAINS.find(t=>t.key===terrain);
 const ink=active?.ink||'#183B34';
 const label=active?active.label.toLowerCase():'every terrain';
 const boardHref='/jobs?'+new URLSearchParams({...(where==='india'?{country:'India'}:where==='abroad'?{scope:'abroad'}:{}),...(q?{q:query.trim()}:{})}).toString();
 return <section className="explorer" style={{['--ink-now' as string]:ink}}>
  <div className="explorer-top">
   <div className="explorer-copy">
    <h1 className="display">Find work<br/>outside.</h1>
    <p className="explorer-lead">Trek leading, outdoor education, diving, conservation and camp jobs across India, and seasons abroad when you are ready.</p>
    <form className="explorer-search" action="/jobs" onSubmit={e=>{if(!q)e.preventDefault();}} role="search">
     <label className="sr-only" htmlFor="explore-q">Search roles, places or organizations</label>
     <input id="explore-q" name="q" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try “Ladakh”, “divemaster” or “internship”" autoComplete="off"/>
     <button type="submit">Search all jobs</button>
    </form>
   </div>
   <ContourMap ink={ink} count={visible.length} label={label}/>
  </div>
  <div className="explorer-controls">
   <div className="terrain-picker" role="group" aria-label="Choose a terrain">
    <button type="button" className="terrain-chip" aria-pressed={terrain===null} onClick={()=>setTerrain(null)} style={{['--chip' as string]:'#183B34'}}>All terrain <span>{countFor(null)}</span></button>
    {TERRAINS.map(t=><button key={t.key} type="button" className="terrain-chip" data-empty={countFor(t.key)===0} aria-pressed={terrain===t.key} onClick={()=>setTerrain(terrain===t.key?null:t.key)} style={{['--chip' as string]:t.ink}}>{t.label} <span>{countFor(t.key)}</span></button>)}
   </div>
   <div className="where-toggle" role="group" aria-label="Where">
    {WHERE.map(w=><button key={w.key} type="button" aria-pressed={where===w.key} onClick={()=>setWhere(w.key)}>{w.label} <span>{countFor(terrain,w.key)}</span></button>)}
   </div>
  </div>
  {visible.length?<ol className="job-list" aria-live="polite">{visible.slice(0,SHOWN).map(job=><JobCard key={job.id} job={job}/>)}</ol>
   :<div className="explorer-empty" aria-live="polite"><p>No {where==='india'?'Indian ':where==='abroad'?'overseas ':''}roles match {active?`${active.label.toLowerCase()} `:''}{q?`“${query.trim()}” `:''}right now.</p>
    {where!=='all'&&countFor(terrain,'all')>0&&<button type="button" className="text-button" onClick={()=>setWhere('all')}>Show {countFor(terrain,'all')} from anywhere</button>}
    {(terrain||q)&&<button type="button" className="text-button" onClick={()=>{setTerrain(null);setQuery('');}}>Clear terrain and search</button>}</div>}
  {visible.length>SHOWN&&<p className="explorer-more">Showing {SHOWN} of {visible.length}. <Link className="text-link" href={boardHref}>See them all on the jobs board</Link></p>}
 </section>;
}
