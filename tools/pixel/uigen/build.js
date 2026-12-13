const fs=require('fs');const {P,frame,css}=require('./frames');
const F={
  wood:frame({layers:['o',['w5','w2'],'w4','w4',['w4','w3'],'w3',['w1','w4'],'o2',['d4','y6']],center:null,cut:3,sh:2,rivet:[3,3,['y5','y3','y1']]}),
  dock:frame({layers:['o',['w5','w2'],['w4','w3'],['w2','w5'],'o2'],center:null,cut:2,sh:2}),
  dlg:frame({layers:['o',['w5','w2'],['w4','w3'],['w3','w3'],['w1','w4'],'o2',['d5','ivory']],center:'ivory',cut:3,sh:2,rivet:[2,2,['y5','y3','y1']]}),
  night:frame({layers:['o',['v3','v0'],'v2','v2',['v2','v1'],'v1',['v0','v2'],'o',['c0','night']],center:null,cut:3,sh:2,rivet:[3,3,['y5','y3','y1']]}),
  panel:frame({layers:['o',['ivory','d5'],['cream','d6']],center:'cream',cut:2,sh:2}),
  card:frame({layers:['w2',['W','d5']],center:'ivory',cut:1,sh:1,shc:'d4'}),
  cardok:frame({layers:['g2',['W','g4']],center:'#F4FAE6',cut:1,sh:1,shc:'g3'}),
  cardon:frame({layers:['y1',['y5','y3']],center:'#FFF6CF',cut:1,sh:1,shc:'y2'}),
  cardlk:frame({layers:['d3',['d6','d5']],center:'#F6E5BE',cut:1,sh:1,shc:'d5'}),
  cardrare:frame({layers:['v2',['W','v4']],center:'#F7F2FF',cut:1,sh:1,shc:'v3'}),
  carddash:frame({layers:['d4',['d6','d6']],center:'#F8E9C6',cut:1,sh:0}),
  gold:frame({layers:['o',['y5','y1'],['y4','y2']],center:'y3',cut:2,sh:2}),
  dark:frame({layers:['o',['w2','o2'],['w1','w0']],center:'w0',cut:1,sh:2}),
};
// pixel maps -> svg
function map(rows,leg){const H=rows.length,W=rows[0].length;let r='';rows.forEach((row,y)=>{let x=0;while(x<W){const c=row[x];let x2=x;while(x2<W&&row[x2]===c)x2++;if(leg[c])r+=`<rect x="${x}" y="${y}" width="${x2-x}" height="1" fill="${P[leg[c]]||leg[c]}"/>`;x=x2}});
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges">${r}</svg>`;return `url("data:image/svg+xml,${svg.replace(/"/g,"'").replace(/#/g,'%23').replace(/</g,'%3C').replace(/>/g,'%3E')}")`}
const xs=[0,0,1,2,3,4,4,3,2,1,0,0];
const tailL=xs.map((xl,y)=>{let s='';for(let x=0;x<12;x++){if(x<xl)s+='.';else if(x===xl||y===0||y===11)s+='o';else if(y===1)s+='a';else if(y===10)s+='c';else s+='b'}return s});
const tailR=tailL.map(r=>r.split('').reverse().join(''));
const tleg={o:'o',a:'y3',b:'y2',c:'y1'};
const U={tailL:map(tailL,tleg),tailR:map(tailR,tleg),
  dots:map(['....','....','..x.','....'],{x:'#EACB93'}),
  dotsn:map(['....','....','..x.','....'],{x:'#2A2A52'}),
  check:map(['........','......oo','.....oo.','o...oo..','oo.oo...','.ooo....','..o.....','........'],{o:'W'}),
};
let t=fs.readFileSync('skin4.src.css','utf8');
const used=new Set();
t=t.replace(/\{\{F:(\w+):(\d+)\}\}/g,(m,n,k)=>{if(!F[n])throw n;used.add(n);return css({...F[n],uri:`var(--fx-${n})`},+k)});
t=t.replace('/*{{FX}}*/',[...used].map(n=>`  --fx-${n}:${F[n].uri};`).join('\n'));
t=t.replace(/\{\{U:(\w+)\}\}/g,(m,n)=>{if(!U[n])throw n;return U[n]});
t=t.replace('/*{{SNAP}}*/',fs.readFileSync('snap.css','utf8'));
fs.writeFileSync('C:/git/malang_farm/tools/skin4.css',t);console.log('skin4.css',t.length);
