// Re-applies automatic categories to jobs that the owner has not categorized by hand.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {inferJobCategory} from '../lib/job-categories.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
for(const name of ['.env','.env.local']){const file=path.join(root,name);if(fs.existsSync(file))process.loadEnvFile(file);}
if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL must be configured');
const write=process.argv.includes('--write');
const {PrismaClient}=await import('@prisma/client');
const {PrismaPg}=await import('@prisma/adapter-pg');
const prisma=new PrismaClient({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL})});
try{
 const jobs=await prisma.job.findMany({where:{categoryManual:false},select:{id:true,title:true,category:true}});
 const changes=jobs.map(job=>({...job,next:inferJobCategory(job.title)})).filter(job=>job.next!==job.category);
 for(const job of changes){
  console.log(`${job.category} -> ${job.next}: ${job.title}`);
  if(write)await prisma.job.update({where:{id:job.id},data:{category:job.next}});
 }
 console.log(`${changes.length} of ${jobs.length} automatically categorized jobs ${write?'updated':'would change (preview; add --write)'}.`);
}finally{await prisma.$disconnect();}
