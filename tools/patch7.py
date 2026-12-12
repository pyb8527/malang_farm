# -*- coding: utf-8 -*-
# 패치 7: UI 스킨 v4 "게임 프레임" (skin.css) + HUD 보조 동작
#  - skin.css를 마지막 스타일로 덧씌움
#  - 코인/뽑기권 캡슐에 '+' 버튼 (시장 · 뽑기 창 바로가기)
#  - TIP 말풍선에 마스코트(모비) 얼굴
import sys, os
P=sys.argv[1];HERE=os.path.dirname(os.path.abspath(__file__))
s=open(P,encoding='utf-8').read()
SKIN=open(os.path.join(HERE,'skin.css'),encoding='utf-8').read()
if s.count('</style>')!=1: raise SystemExit('[patch7] </style> not unique')
s=s.replace('</style>',SKIN+'\n</style>')
JS=r"""
/* ---------- 패치 7: HUD 보조 동작 ---------- */
(function(){
  const go={coins:'market',tix:'gacha'};
  for(const id in go){const v=document.getElementById(id);const c=v&&v.closest('.cur');if(!c)continue;
    const p=document.createElement('i');p.className='cplus';p.setAttribute('aria-label','더 얻기');c.appendChild(p);c.classList.add('tap');
    c.addEventListener('click',()=>{if(typeof TITLE!=='undefined'&&TITLE)return;openModal(go[id])})}
  const av=setInterval(()=>{if(TH.bot&&TH.bot.m){document.body.style.setProperty('--tipav',`url(${TH.bot.m})`);document.body.classList.add('tipav');clearInterval(av)}},500);
})();
"""
# 화면 밖 로봇의 말풍선을 화면 가장자리에 붙여 그리던 탓에 여러 개가 겹쳐 쌓였음 → 화면 밖이면 그리지 않음
OLD="function bubble(wx,wy,txt){const s=toScreen(wx,wy);"
if s.count(OLD)!=1: raise SystemExit('[patch7] bubble not found')
s=s.replace(OLD,OLD+"if(s.x<-30||s.x>VW+30||s.y<-10||s.y>VH+40)return;")
if s.count('</script>')!=1: raise SystemExit('[patch7] </script> not unique')
s=s.replace('</script>',JS+'</script>')
open(P,'w',encoding='utf-8').write(s);print('patch7 ok')
