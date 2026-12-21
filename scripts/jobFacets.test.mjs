import test from 'node:test';
import assert from 'node:assert/strict';
import {regionFor,seasonFor,certificatesFor,facetsFor,REGIONS} from '../lib/job-facets.mjs';

test('places jobs in the right region',()=>{
 assert.equal(regionFor({title:'Divemaster',country:'India',region:'Havelock Island (Swaraj Dweep), Andaman'}),'andaman');
 assert.equal(regionFor({title:'Trek Leader (Sahyadri Treks)',country:'India',region:'Mumbai–Pune / Sahyadri, Maharashtra'}),'maharashtra');
 assert.equal(regionFor({title:'Himalayan Trek Leader Apprentice',country:'India',region:'Uttarakhand'}),'uttarakhand');
 assert.equal(regionFor({title:'Assistant Trek Leader Internship',country:'India',region:'Indian trekking regions'}),'across-india');
 assert.equal(regionFor({title:'Field Researcher',country:'India',region:null,description:'Based in Bengaluru with field travel.'}),'karnataka');
 assert.equal(regionFor({title:'Travel Tour Guide',country:'United States',region:'Madison, WI'}),'overseas');
 assert.ok(REGIONS.every(r=>r.row>=1&&r.col>=1&&r.col<=6));
});

test('gives typical seasons by work and place',()=>{
 const dive=seasonFor({title:'Divemaster',category:'WATER_SPORTS',country:'India',region:'Andaman'});
 assert.equal(dive.key,'andaman-dive');assert.deepEqual(dive.months,[1,2,3,4,5,10,11,12]);
 assert.equal(seasonFor({title:'Trek Leader',category:'TREKKING_GUIDING',country:'India',region:'Uttarakhand'}).key,'himalaya-treks');
 assert.equal(seasonFor({title:'Trek Leader (Sahyadri Treks)',category:'TREKKING_GUIDING',country:'India',region:'Pune, Maharashtra'}).key,'sahyadri');
 assert.equal(seasonFor({title:'PADI Open Water Scuba Instructor Summer Job',category:'WATER_SPORTS',country:'United States'}).key,'northern-summer');
 assert.equal(seasonFor({title:'Outdoor Educator',category:'OUTDOOR_EDUCATION',country:'India',region:'Thane'}).key,'year-round');
});

test('reads certificates from the listing',()=>{
 assert.deepEqual(certificatesFor({title:'Divemaster',description:'Active divemaster certification from a recognised agency is required.'}),['divemaster']);
 assert.deepEqual(certificatesFor({title:'Scuba Diving Instructor',description:'Teach scuba courses and supervise guided dives. Applicants need active instructor certification from a recognised agency, strong guest skills.'}),['scubainstr']);
 assert.deepEqual(certificatesFor({title:'Trek Leader',description:'Courses: Advance Mountaineering, First Aid Responder, Graduate'}),['amc','firstaid']);
 assert.deepEqual(certificatesFor({title:'Outdoor Educator',description:'Lead school camps.'}),[]);
 assert.equal(facetsFor({title:'Divemaster',category:'WATER_SPORTS',country:'India',region:'Andaman',description:'Divemaster certification required'}).zone,'islands');
});
