import {inferJobCategory} from './job-categories.mjs';

/** Terrains group job categories the way outdoor people think about where they want to work. */
export const TERRAINS=Object.freeze([
 {key:'mountains',label:'Mountains & trails',short:'Mountains',categories:['TREKKING_GUIDING','ADVENTURE_INSTRUCTION'],ink:'#7A4420'},
 {key:'water',label:'Rivers & sea',short:'Water',categories:['WATER_SPORTS'],ink:'#1F5FA0'},
 {key:'wild',label:'Forests & wildlife',short:'Wild places',categories:['CONSERVATION'],ink:'#2F6B3A'},
 {key:'camps',label:'Camps & classrooms',short:'Camps & classrooms',categories:['OUTDOOR_EDUCATION','CAMPS'],ink:'#8A6A00'},
 {key:'backstage',label:'Behind the scenes',short:'Behind the scenes',categories:['MANAGEMENT','OPERATIONS_SUPPORT','HOSPITALITY_CREW','OFFICE_CORPORATE','OTHER'],ink:'#4A5552'},
]);

/** The category a job really belongs to: the owner's manual choice, otherwise today's rules. */
export function effectiveCategory(job){
 return job.categoryManual&&job.category?job.category:inferJobCategory(job.title);
}

export function terrainFor(category){
 return TERRAINS.find(t=>t.categories.includes(category))||TERRAINS[TERRAINS.length-1];
}
