// pixel 9-slice frame -> SVG data URI
const P={o:'#2B1D24',o2:'#45303A',w0:'#3D2326',w1:'#5E3530',w2:'#87503A',w3:'#AE7048',w4:'#D19A62',w5:'#EBC28A',
d0:'#3A2427',d1:'#5A3730',d2:'#7D5139',d3:'#A36F48',d4:'#C6955E',d5:'#E2BC82',d6:'#F3DCA8',
y0:'#6E3A1E',y1:'#A65A22',y2:'#D9862C',y3:'#F2B33D',y4:'#FAD867',y5:'#FFF1A8',y6:'#FFFBE0',
g0:'#1F3A33',g1:'#2C5A3D',g2:'#3F7D42',g3:'#5E9E48',g4:'#86BF52',g5:'#B4DB6A',
v0:'#2A2048',v1:'#463774',v2:'#6852A6',v3:'#9079CF',v4:'#BBA6EE',c0:'#1E2A5C',c1:'#2E4594',s1:'#3D3F52',
r1:'#7A2333',r2:'#AE3436',r3:'#D9533F',r4:'#F2805A',
cream:'#FFF4D9',ivory:'#FFF9EC',night:'#1B1A3A',W:'#FFFFFF'};
const col=c=>c==null?null:(P[c]||c);
function frame({layers,center=null,cut=2,sh=0,shc='o',rivet=null,e=2}){
  const n=layers.length,W=2*n+e,H0=2*n+e,H=H0+sh;
  const body=(x,y)=>{if(x<0||y<0||x>=W||y>=H0)return null;const dx=x,dy=y,dr=W-1-x,db=H0-1-y;
    const d=Math.min(dx,dy,dr,db,dx+dy-cut,dr+dy-cut,dx+db-cut,dr+db-cut);if(d<0)return null;
    if(d>=n)return center==null?'':col(center);const L=layers[d];if(!Array.isArray(L))return col(L);
    const light=Math.min(dx,dy)<=Math.min(dr,db);return col(light?L[0]:L[1])};
  const g=[];for(let y=0;y<H;y++){const row=[];for(let x=0;x<W;x++){let c=body(x,y);if(c==null){c=(sh&&body(x,y-sh)!=null)?col(shc):null}row.push(c||null)}g.push(row)}
  if(rivet){const [rx,ry,cs]=rivet;const pts=[[rx,ry],[W-2-rx,ry],[rx,H0-2-ry],[W-2-rx,H0-2-ry]];
    for(const [px,py] of pts){g[py][px]=col(cs[0]);g[py][px+1]=col(cs[1]);g[py+1][px]=col(cs[1]);g[py+1][px+1]=col(cs[2])}}
  let r='';for(let y=0;y<H;y++){let x=0;while(x<W){const c=g[y][x];let x2=x;while(x2<W&&g[y][x2]===c)x2++;if(c)r+=`<rect x="${x}" y="${y}" width="${x2-x}" height="1" fill="${c}"/>`;x=x2}}
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges">${r}</svg>`;
  return {uri:`url("data:image/svg+xml,${svg.replace(/"/g,"'").replace(/#/g,'%23').replace(/</g,'%3C').replace(/>/g,'%3E')}")`,n,sh,fill:center!=null};
}
// css for a frame at scale k (px per art pixel)
function css(f,k,imp=true){const I=imp?'!important':'';const n=f.n*k,b=(f.n+f.sh)*k;
  return `border-image-source:${f.uri}${I};border-image-slice:${f.n} ${f.n} ${f.n+f.sh} ${f.n}${f.fill?' fill':''}${I};border-image-width:${n}px ${n}px ${b}px ${n}px${I};border-image-outset:0 0 ${f.sh*k}px 0${I};border-image-repeat:stretch${I}`}
module.exports={P,frame,css};
