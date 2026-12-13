# -*- coding: utf-8 -*-
# 패치 10: v6 "도트 마을" — 픽셀 렌더링 엔진 + 픽셀 아트 팩 + 픽셀 UI
import sys, os, re
P = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); PX = os.path.join(HERE, 'pixel')
s = open(P, encoding='utf-8').read()
def rd(*n): return open(os.path.join(*n), encoding='utf-8').read()
def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt: raise SystemExit(f'[patch10] expected {cnt} got {n}: {old[:100]!r}')
    s = s.replace(old, new)
def rex(pat, new, flags=re.S):
    global s
    m = re.search(pat, s, flags)
    if not m: raise SystemExit(f'[patch10] no match: {pat[:80]!r}')
    s = s[:m.start()] + new + s[m.end():]

# ---------- 바꿔 끼울 수 있게 ----------
rep("const cv=document.getElementById('cv'),ctx=cv.getContext('2d');", "const cv=document.getElementById('cv');let ctx=cv.getContext('2d');")
rep("const blit=(s,x,y,sc=1)=>", "let blit=(s,x,y,sc=1)=>")

# ---------- 아트 팩 + 엔진: draw() 바로 앞 ----------
ALL = ['art_nature.js', 'art_build.js', 'art_chars.js', 'art_crops.js', 'art_items.js', 'art_world.js']
if os.environ.get('PXPACKS') is not None: ALL = [f for f in os.environ['PXPACKS'].split(',') if f]
packs = [f for f in ALL if os.path.exists(os.path.join(PX, f))]
code = rd(PX, 'px.js') + '\n' + '\n'.join(rd(PX, f) for f in packs) + '\n' + rd(PX, 'engine.js') + '\n' + ''.join(rd(PX, f) + '\n' for f in ['fx.js', 'scenes.js', 'layout.js'] if os.path.exists(os.path.join(PX, f))) + 'pxInstall();\n'
code += "rebuildSprites=(o=>function(){o.apply(this,arguments);pxInstallSprites()})(rebuildSprites);\n"
code += "makeThumbs=(o=>function(){o.apply(this,arguments);pxThumbs()})(makeThumbs);\n"
code += "thumbOf=(o=>function(id){if(pxHas('item:'+id))return PXTH[id]||(PXTH[id]=pxThumb('item:'+id,80));return o(id)})(thumbOf);\n"
rep("function draw(t){\n", code + "function draw(t){\n")

# ---------- draw(): 버퍼로 그리기 ----------
rep("ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#A8DB8A';ctx.fillRect(0,0,cv.width,cv.height);\n  const S=DPR*cam.z;ctx.setTransform(S,0,0,S,DPR*(VW/2-cam.x*TS*cam.z),DPR*(VH/2-cam.y*TS*cam.z));\n  ctx.imageSmoothingQuality='high';\n  if(GROUND)ctx.drawImage(GROUND,0,0,WW*TS,WH*TS);drawRiverFX(t);",
    "pxBegin();\n  ctx.drawImage(pxGround(seasK()),0,0,WW*TS,WH*TS);pxRiverFX(t);")
# 연못: 바닥에 포함 → 실시간 벡터 연못 제거
rex(r"  // 연못\n  \{const px=P\.POND\.x\*TS.*?\n  // 밭\n", "  // 밭\n")
# 밭: 픽셀 흙 타일 + 나무 테두리
rex(r"  \{const gx=\(FX\+N/2\)\*TS,y0=\(FY\+N\)\*TS,y1=15\.3\*TS;.*?if\(wet\)\{ctx\.fillStyle='rgba\(120,190,255,\.25\)';ctx\.fill\(E\(x\+TS\*\.35,y\+TS\*\.4,6,3\)\)\}\}\n",
    """  {const gx=Math.round((FX+N/2)*16),y0=(FY+N)*16,y1=Math.round(15.3*16);ctx.fillStyle=seasK()==='wi'?'#C2BBB4':PAL.d4;ctx.fillRect((gx-8)*PXU,y0*PXU,16*PXU,(y1-y0)*PXU);ctx.fillStyle=seasK()==='wi'?'#D8D2CA':PAL.d5;ctx.fillRect((gx-5)*PXU,y0*PXU,10*PXU,(y1-y0)*PXU)}
  {const x0=FX*16-3,y0=FY*16-3,w=N*16+6;ctx.fillStyle=PAL.w1;ctx.fillRect(x0*PXU,y0*PXU,w*PXU,w*PXU);ctx.fillStyle=PAL.w3;ctx.fillRect((x0+1)*PXU,(y0+1)*PXU,(w-2)*PXU,(w-2)*PXU);ctx.fillStyle=PAL.d1;ctx.fillRect((x0+3)*PXU,(y0+3)*PXU,(w-6)*PXU,(w-6)*PXU)}
  for(let i=0;i<36;i++){if(!unlocked(i))continue;const g=G.tiles[i];pxSoil(FX+i%6,FY+Math.floor(i/6),g.c&&g.c.w>0)}
""")
# 울타리: 픽셀 울타리 조각
rep("const fence=(x1,y1,x2,y2)=>{", "const fence=(x1,y1,x2,y2)=>{if(pxHas('fence:h')){if(Math.abs(y2-y1)<1){const a=Math.min(x1,x2),b=Math.max(x1,x2);for(let x=a;x<b-8;x+=16*PXU){ctx.save();ctx.translate(x+8*PXU,y1);pxAt(ctx,'fence:h');ctx.restore()}}else{const a=Math.min(y1,y2),b=Math.max(y1,y2);for(let y=a;y<=b;y+=8*PXU){ctx.save();ctx.translate(x1,y);pxAt(ctx,pxHas('fence:post')?'fence:post':'fence:h');ctx.restore()}}return}")
# 덤불
rep("for(const b of BUSH)add(b.y*TS,()=>{ctx.save();", "for(const b of BUSH)add(b.y*TS,()=>{const bn='bush:'+(b.b?2:Math.floor(b.x*7+b.y*3)%2)+':'+seasK();if(pxHas(bn)){ctx.save();ctx.translate(b.x*TS,b.y*TS);pxAt(ctx,bn);ctx.restore();return}ctx.save();")
# 나무
rep("add(tr.y*TS,()=>blit(tr.sp,tr.x*TS,tr.y*TS,tr.s))", "add(tr.y*TS,()=>{const ps=pxTree(tr);if(ps){ctx.save();ctx.translate(tr.x*TS,tr.y*TS);pxAt(ctx,ps);ctx.restore()}else blit(tr.sp,tr.x*TS,tr.y*TS,tr.s)})")
# 아직 안 지은 집 자리
rep("else{fs(ctx,RR(x-62,y-20,124,30,8),'#E2C08E','#B5844F',2);", "else if(pxHas('b:site')){const sp=pxS('b:site');sp.text='공사 예정';ctx.save();ctx.translate(x,y);pxAt(ctx,sp);ctx.restore()}else{fs(ctx,RR(x-62,y-20,124,30,8),'#E2C08E','#B5844F',2);")
# 시장 표지판
rep("{   add(11.2*TS,()=>{ctx.save();ctx.translate(40.5*TS,11.2*TS);", "{   add(11.2*TS,()=>{if(pxHas('b:signpost')){const sp=pxS('b:signpost');sp.text='시장';ctx.save();ctx.translate(40.5*TS,11.2*TS);pxAt(ctx,sp);ctx.restore();return}ctx.save();ctx.translate(40.5*TS,11.2*TS);")
# 공사 중 집: 픽셀 스프라이트면 원본 캔버스 크기 기준으로 잘라 그림
rep("ctx.drawImage(s.c,0,(s.h-hh)*SS,s.w*SS,hh*SS,x-s.ax,y-s.ay+(s.h-hh),s.w,hh)", "{const k2=s.c.height/s.h;ctx.drawImage(s.c,0,(s.h-hh)*k2,s.c.width,hh*k2,x-s.ax,y-s.ay+(s.h-hh),s.w,hh)}")
# 버퍼 → 화면
rep("  // 밤 오버레이\n  ctx.setTransform(1,0,0,1,0,0);", "  pxEnd();\n  // 밤 오버레이\n  ctx.setTransform(1,0,0,1,0,0);")
# 캔버스 글꼴: 픽셀 폰트
s = s.replace("px 'Pretendard Variable',Pretendard,sans-serif", "px Galmuri11,'Pretendard Variable',Pretendard,sans-serif")
s = s.replace("px Jua, sans-serif", "px Galmuri11, Jua, sans-serif")

# ---------- 픽셀 UI ----------
k = s.rindex('</style>')
extra = "\nimg{image-rendering:pixelated}\n#cv{image-rendering:pixelated}\n"
if os.path.exists(os.path.join(HERE, 'skin4.css')): extra += rd(HERE, 'skin4.css')
s = s[:k] + extra + '\n' + s[k:]
open(P, 'w', encoding='utf-8').write(s); print('patch10 ok', len(packs), 'packs')
