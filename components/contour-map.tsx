// A toposheet-style contour drawing: two summits whose rings change colour with the chosen terrain.
function ring(cx:number,cy:number,r:number,seed:number){
 const points:string[]=[];
 for(let i=0;i<=72;i++){
  const a=(i/72)*Math.PI*2;
  const k=1+0.13*Math.sin(3*a+seed)+0.07*Math.sin(5*a+seed*1.7)+0.04*Math.cos(7*a+seed*0.6);
  points.push(`${(cx+Math.cos(a)*r*k*1.25).toFixed(1)},${(cy+Math.sin(a)*r*k).toFixed(1)}`);
 }
 return 'M'+points.join('L')+'Z';
}
const RINGS=[
 ...Array.from({length:9},(_,i)=>({d:ring(300,170,18+i*19,0.4+i*0.21),index:i,peak:0})),
 ...Array.from({length:6},(_,i)=>({d:ring(520,250,14+i*17,2.1+i*0.33),index:i,peak:1})),
];
export function ContourMap({ink,count,label}:{ink:string;count:number;label:string}){
 return <svg className="contour-map" viewBox="0 0 720 420" role="img" aria-label={`${count} roles in ${label}`}>
  <defs><pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="rgba(31,95,160,.16)" strokeWidth="1"/></pattern></defs>
  <rect width="720" height="420" fill="url(#grid)"/>
  <path d="M-10 360 C120 330 170 395 300 372 S500 330 730 368" fill="none" stroke="#1F5FA0" strokeWidth="2.5" strokeOpacity=".55"/>
  {RINGS.map((r,i)=><path key={i} d={r.d} fill="none" stroke={ink} strokeWidth={r.index%4===0?2.2:1.1} strokeOpacity={r.index%4===0?.9:.55} style={{transition:'stroke .5s ease'}}/>)}
  <g transform="translate(300 170)"><path d="M0 -11 L10 7 L-10 7 Z" fill={ink} style={{transition:'fill .5s ease'}}/></g>
  <text x="318" y="164" className="spot-height" fill={ink}>{count}</text>
  <text x="320" y="186" className="spot-label">{count===1?'role':'roles'} open</text>
 </svg>;
}
