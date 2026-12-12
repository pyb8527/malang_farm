# -*- coding: utf-8 -*-
# 패치 6: 맵 v3 (map.js) — 숲 경계 · 시냇물/다리 · 돌길 광장 · 구역 성격
import sys, os, re
P=sys.argv[1];HERE=os.path.dirname(os.path.abspath(__file__))
s=open(P,encoding='utf-8').read()
def rep(o,n,c=1):
    global s
    k=s.count(o)
    if k!=c: raise SystemExit(f'[patch6] expected {c} got {k}: {o[:90]!r}')
    s=s.replace(o,n)
MAP=open(os.path.join(HERE,'map.js'),encoding='utf-8').read()
a=s.index('const TREES=[];');b=s.index('const TREESPR=[];')
s=s[:a]+MAP+'\n'+s[b:]
rep("  // 3. 흙길","  mapTint(g,r);\n  // 3. 흙길")
rep("  GROUND=c;\n","  mapOver(g,r);\n  GROUND=c;\n")
rep("tuft(x*TS,y*TS+6,","if(riverD(x,y)>1.15)tuft(x*TS,y*TS+6,")
rep("if(onPath(x,y,.85))continue;const dk","if(onPath(x,y,.85)||riverD(x,y)<1.15)continue;const dk")
rep("for(let i=0;i<95;i++){const cx=r()*WW,cy=r()*WH;","for(let i=0;i<150;i++){const em=r()<.45,cx=em?45+r()*15:r()*WW,cy=em?2+r()*22:r()*WH;")
rep("if(GROUND)ctx.drawImage(GROUND,0,0,WW*TS,WH*TS);","if(GROUND)ctx.drawImage(GROUND,0,0,WW*TS,WH*TS);drawRiverFX(t);")
rep("  drawContent(add,t,night);","  drawContent(add,t,night);mapObjects(add,t);")
# 연못 색을 시냇물과 맞춤
i=s.index('// 연못');j=s.index('\n',s.index('\n',i)+1)
blk=s[i:j]
for o,n in [("'#7CC6F2'","'#4C8FAB'"),("'#3E93D6'","'#3E7C99'"),("'#6BBCEE'","'#4F92AE'"),("'#A6DDF8'","'#7DB3C6'")]:blk=blk.replace(o,n)
s=s[:i]+blk+s[j:]
# 이어진 도로망: 모든 길은 큰길에 연결되고, 끝은 건물 문 아래로 들어감
NEWP="""const PATHS=[
 [[12.4,15.3],[15,15.4],[17,15.3],[19.6,15.1],[21.2,14.2],[22.4,12.6],[24,12.05],[26,11.95],[30,12.3],[34,11.95],[38,12.2],[41,12.35],[45,12.4],[48,12.4],[52,12.3],[56.3,12.35],[59,12.4],[63.5,12.4]],
 [[12.4,15.3],[10.8,14.7],[8.3,14.4]],[[10.8,14.7],[10.9,12.4],[10.1,10.6],[8.8,9.7],[6.8,9.0]],
 [[12.4,15.3],[13.5,16.8],[13.4,19.3],[12.2,19.6],[11,19.2]],[[13.4,18.5],[14.6,19],[15.2,19.1]],
 [[23.5,12.15],[24.2,10.2],[24.4,7.7]],[[24.05,10.7],[23,9.6],[22.3,9.1]],[[26,11.95],[28.3,10.9]],
 [[30,12.3],[31.2,9.8],[31.6,7.7]],[[34,11.95],[36,10],[36.4,8.5]],
 [[29.8,12.4],[29.4,15.2],[29.6,17.4],[30.4,18.4],[31.6,18.3],[32.2,17.4]],
 [[29.5,16.4],[27.6,20.4],[26.1,23.4],[25.65,25.45],[25.55,27.5]],
 [[25.55,27.5],[20,28.2],[14,28.4],[9.5,29.6],[7.4,30.3]],[[22.6,28],[21.8,29.6],[21.6,30.9]],[[25.55,27.5],[30,28],[34,28.6],[37.4,29.6],[38.4,30.5]],
 [[47.6,12.4],[47.6,9.4],[47.6,7.7]],[[56.2,8.5],[56.3,12.35],[56.6,16.5]],[[50.2,12.35],[50.2,18.7]]];"""
m=re.search(r"const PATHS=\[.*?\];\n",s,re.S)
assert m,'paths'
s=s[:m.start()]+NEWP+"\n"+s[m.end():]
rep("const ROUTE=[{x:21,y:12.1},{x:26,y:11.9}","const ROUTE=[{x:22.6,y:12.5},{x:26,y:11.95}")
m=re.search(r"const LAMPS=\[[^;]*\];",s);assert m
s=s[:m.start()]+"const LAMPS=[[15,16.3],[20.4,16],[24.7,13],[27.3,10.6],[33,12.95],[37,11.2],[40.4,13.25],[11.8,13.8]];"+s[m.end():]
# 밭 입구 → 큰길 연결 (밭 크기에 따라 입구가 움직이므로 실시간)
rep("  fs(ctx,RR(FX*TS-10,FY*TS-10,N*TS+20,N*TS+20,12),'#D6B17E','#9A7348',3);","  {const gx=(FX+N/2)*TS,y0=(FY+N)*TS,y1=15.3*TS;ctx.lineCap='round';for(const [w,c] of[[58,'#D2B37C'],[52,'#E6CC9B'],[30,'#EEDAB0']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(gx,y0);ctx.lineTo(gx,y1);ctx.stroke()}}\n  fs(ctx,RR(FX*TS-10,FY*TS-10,N*TS+20,N*TS+20,12),'#D6B17E','#9A7348',3);")
open(P,'w',encoding='utf-8').write(s);print('patch6 ok')
