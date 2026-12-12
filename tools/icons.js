/* ---------- 아이콘 v2: 라인 아이콘(Lucide, ISC) + 플랫 재화 아이콘 ---------- */
const LI=__LUCIDE__;
const I=(n,cls='')=>`<svg class="li ${cls}" viewBox="0 0 24 24" aria-hidden="true">${LI[n]||''}</svg>`;
Object.assign(ICON,{
 coin:'<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12.6" r="9.6" fill="#E8961A"/><circle cx="12" cy="11.4" r="9.6" fill="#FFC83D"/><circle cx="12" cy="11.4" r="6.4" fill="none" stroke="#F0A21F" stroke-width="1.6"/><path d="M12 7.3l1.15 2.35 2.6.38-1.88 1.83.44 2.58L12 13.22l-2.31 1.22.44-2.58-1.88-1.83 2.6-.38z" fill="#fff"/></svg>',
 ticket:'<svg class="ico" viewBox="0 0 24 24"><path d="M2.5 8A2.5 2.5 0 0 1 5 5.5h14A2.5 2.5 0 0 1 21.5 8v1.4a2.6 2.6 0 0 0 0 5.2V16a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 16v-1.4a2.6 2.6 0 0 0 0-5.2z" fill="#FF5C80"/><path d="M2.5 8A2.5 2.5 0 0 1 5 5.5h14A2.5 2.5 0 0 1 21.5 8v1.4a2.6 2.6 0 0 0-1 .2H3.5a2.6 2.6 0 0 0-1-.2z" fill="#FF8FA8"/><path d="M15.5 6v12" stroke="#fff" stroke-width="1.3" stroke-dasharray="1.5 1.7" opacity=".85"/><path d="M9 8.7l1 2 2.2.33-1.6 1.55.38 2.2L9 13.75l-1.98 1.03.38-2.2-1.6-1.55 2.2-.33z" fill="#fff"/></svg>',
 gear:'<svg class="ico" viewBox="0 0 24 24"><path d="M12 2.2l2 2.5 3.1-.8.6 3.2 3 1.2-1.3 2.9 1.3 2.9-3 1.2-.6 3.2-3.1-.8-2 2.5-2-2.5-3.1.8-.6-3.2-3-1.2 1.3-2.9-1.3-2.9 3-1.2.6-3.2 3.1.8z" fill="#7F8BB5"/><path d="M12 2.2l2 2.5 3.1-.8.6 3.2 3 1.2-1.3 2.9H3.6L2.3 8.3l3-1.2.6-3.2 3.1.8z" fill="#9AA5CC"/><circle cx="12" cy="12" r="3.4" fill="#fff"/></svg>',
 drop:'<svg class="ico" viewBox="0 0 24 24"><path d="M12 2.5C9 7 5.5 10.5 5.5 14.5a6.5 6.5 0 0013 0C18.5 10.5 15 7 12 2.5z" fill="#3E9BF0"/><path d="M8.8 14.6a3.2 3.2 0 0 0 2.8 3.2" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".85"/></svg>',
 box:'<svg class="ico" viewBox="0 0 24 24"><path d="M3 8l9-4.2L21 8v9.2l-9 4.2-9-4.2z" fill="#E59B3E"/><path d="M3 8l9 4.2L21 8l-9-4.2z" fill="#FFC870"/><path d="M12 12.2v9.2" stroke="#B9732A" stroke-width="1.3"/><path d="M7.5 5.9l9 4.2" stroke="#fff" stroke-width="1.6" opacity=".6"/></svg>',
 sun:'<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#FFB627"/><g stroke="#FFB627" stroke-width="2.2" stroke-linecap="round"><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g></svg>',
 moon:'<svg class="ico" viewBox="0 0 24 24"><path d="M15 3a9 9 0 1 0 6 15A7.5 7.5 0 0 1 15 3z" fill="#8C7CF0"/></svg>'
});
ICON.mail=I('mail');
/* 예전 문구 속 이모지를 같은 모양의 아이콘으로 바꿔요 (배너 · 토스트 · 창 · HUD 공통) */
const EMO={'💰':'$coin','🎫':'$ticket','🔩':'$gear','💧':'$drop','📦':'$box','☀':'$sun','🌙':'$moon',
 '🔋':'battery-medium','⚡':'zap','🔒':'lock','🔓':'lock-open','♻':'recycle','✨':'sparkles','🌱':'sprout','💌':'mail','🎁':'gift','🔨':'hammer','🤖':'bot','🎩':'gem','⚒':'hammer','🌧':'cloud-rain','🎉':'party-popper','🧺':'shopping-basket','🚚':'truck','🏡':'house','📋':'clipboard-list','⏸':'pause','🥕':'carrot','🌾':'wheat','💝':'hand-heart','⭐':'star','🌟':'sparkle','👑':'crown','🌈':'rainbow','💪':'dumbbell','📊':'chart-column','🏘':'house-plus','🚪':'log-out','💤':'moon','💡':'lightbulb','🥐':'croissant','🌰':'leaf','🎒':'backpack','💦':'droplets','🎵':'music','🔔':'bell','🖼':'image','⏩':'fast-forward','🖥':'monitor','📤':'upload','📥':'download','🗑':'trash-2','🏠':'home','⚠':'triangle-alert','📈':'trending-up','🏃':'footprints','🛠':'wrench','🍀':'clover','🏆':'trophy','⚙':'settings','🎨':'sparkles','💖':'heart','❤':'heart'};
const EMO_RE=/(\p{Extended_Pictographic}️?|️)/u,EMO_G=new RegExp(EMO_RE.source,'gu');
const EMO_KEEP=new Set(['★','☆','♥','✓','✔','✕','✖','↺','→','←','↑','↓','▲','▼','◀','▶','■','✦','™','©']);
function emoHTML(ch){const n=EMO[ch.replace('️','')];if(!n)return'';return`<span class="emo">${n[0]==='$'?ICON[n.slice(1)]:I(n)}</span>`}
// 바꿀 이모지가 하나라도 있을 때만 손댐. ♥ ★ 같은 '그대로 두는' 문자만 있으면 건드리지 않아야
// 텍스트 노드를 같은 내용으로 갈아 끼우다 MutationObserver가 끝없이 다시 부르는 멈춤이 생기지 않아요.
const emoNeeds=s=>{for(const m of s.matchAll(EMO_G))if(!EMO_KEEP.has(m[0].replace('️','')))return true;return false};
function iconize(root){if(!root||root.nodeType!==1)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:t=>{const p=t.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA|CANVAS|TITLE)$/.test(p.nodeName)||(p.closest&&p.closest('svg')))return 2;return emoNeeds(t.data)?1:2}});
  const L=[];while(w.nextNode())L.push(w.currentNode);
  for(const t of L){const parts=t.data.split(EMO_G);if(parts.length<2)continue;const f=document.createDocumentFragment();
    parts.forEach((p,i)=>{if(!p)return;if(i%2&&!EMO_KEEP.has(p.replace('️',''))){const h=emoHTML(p);if(h){const s=document.createElement('template');s.innerHTML=h;f.appendChild(s.content)}}else f.appendChild(document.createTextNode(p))});
    t.parentNode.replaceChild(f,t)}}
new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')iconize(m.target.parentNode);else m.addedNodes.forEach(n=>{if(n.nodeType===3)iconize(n.parentNode);else iconize(n)})}}).observe(document.body,{childList:true,subtree:true,characterData:true});
