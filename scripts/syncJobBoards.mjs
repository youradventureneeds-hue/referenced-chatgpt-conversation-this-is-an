// Adds outdoor job-board listings in India to the owner's review queue. Never publishes directly.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {searchAdzunaIndia,boardLead} from '../lib/job-boards.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
for(const name of ['.env','.env.local']){const file=path.join(root,name);if(fs.existsSync(file))process.loadEnvFile(file);}
const write=process.argv.includes('--write');
if(!process.env.ADZUNA_APP_ID||!process.env.ADZUNA_APP_KEY){console.log('Job-board import skipped: add ADZUNA_APP_ID and ADZUNA_APP_KEY to enable it.');process.exit(0);}
if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL must be configured');
const {PrismaClient}=await import('@prisma/client');
const {PrismaPg}=await import('@prisma/adapter-pg');
const prisma=new PrismaClient({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL})});
const summary={mode:write?'write':'preview',fetched:0,outdoor:0,queued:0,alreadyKnown:0,errors:[]};
try{
 const organizations=await prisma.organization.findMany({select:{id:true,name:true,slug:true}});
 const {results,errors}=await searchAdzunaIndia({appId:process.env.ADZUNA_APP_ID,appKey:process.env.ADZUNA_APP_KEY});
 summary.fetched=results.length;summary.errors=errors;
 for(const item of results){
  const lead=boardLead(item,{organizations});if(!lead)continue;summary.outdoor++;
  const known=await prisma.opportunityIntake.findUnique({where:{fingerprint:lead.fingerprint},select:{id:true}});
  if(known){summary.alreadyKnown++;continue;}
  console.log('Lead: '+lead.extraction.title+' · '+lead.extraction.organization+' · '+(lead.extraction.location||'India'));
  if(write)await prisma.opportunityIntake.create({data:lead});
  summary.queued++;
 }
}finally{await prisma.$disconnect();}
console.log(JSON.stringify(summary));
