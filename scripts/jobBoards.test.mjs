import test from 'node:test';
import assert from 'node:assert/strict';
import {isOutdoorListing,boardLead,searchAdzunaIndia} from '../lib/job-boards.mjs';

test('keeps outdoor listings and drops keyword noise',()=>{
 for(const title of ['Trek Leader','Outdoor Education Instructor','Divemaster','Field Assistant - Wildlife','Naturalist','Rafting Guide'])assert.ok(isOutdoorListing(title),title);
 for(const title of ['Telecaller for adventure tour packages','Software Developer','Travel Sales Executive','Insurance Advisor'])assert.equal(isOutdoorListing(title),false,title);
 assert.ok(isOutdoorListing('Program Facilitator','Lead outdoor and adventure camps for school groups in the Himalaya'));
 assert.equal(isOutdoorListing('Program Facilitator','Facilitate classroom sessions'),false);
});

test('turns a board result into a review lead that never publishes and matches known employers',()=>{
 const now=new Date('2026-12-20T00:00:00Z');
 const item={id:'4242',title:'<strong>Trek</strong> Leader',description:'Lead seasonal treks in Uttarakhand for school groups.',redirect_url:'https://www.adzuna.in/land/ad/4242',created:'2026-12-10T00:00:00Z',company:{display_name:'Bikat Adventures'},location:{display_name:'Dehradun, Uttarakhand'},contract_time:'full_time'};
 const lead=boardLead(item,{organizations:[{id:'o1',name:'Bikat Adventures',slug:'bikat-adventures'}],now});
 assert.equal(lead.status,'NEEDS_REVIEW');assert.equal(lead.sourceType,'JOB_BOARD');
 assert.equal(lead.extraction.title,'Trek Leader');assert.equal(lead.extraction.organizationId,'o1');
 assert.equal(lead.extraction.jobType,'SEASONAL');assert.equal(lead.extraction.location,'Dehradun, Uttarakhand');
 assert.equal(boardLead({...item,created:'2026-09-01T00:00:00Z'},{now}),null,'old listings are skipped');
 assert.equal(boardLead({...item,redirect_url:'javascript:alert(1)'},{now}),null);
});

test('search errors never reveal the API key',async()=>{
 const {results,errors}=await searchAdzunaIndia({appId:'id1',appKey:'secret-key',queries:['trek leader'],fetchImpl:async url=>{throw new Error('failed '+url);}});
 assert.equal(results.length,0);assert.ok(!errors.join(' ').includes('secret-key'));
});
