// generates the "snap" section of skin4.css from the current game CSS
const fs=require('fs');const {parse,splitTop}=require('./cssparse');
const src=fs.readFileSync(process.argv[2],'utf8');const rules=parse(src);
const bucket=v=>v<=10.5?1:v<=12.5?2:v<=14?3:v<=16?4:v<=18?5:v<=21?6:v<=26?7:v<=36?8:9;
function sizeOf(val){val=val.trim();let m;
  if((m=val.match(/^(-?[\d.]+)px$/)))return+m[1];
  if((m=val.match(/^min\([^,]+,\s*([\d.]+)px\)$/)))return+m[1];
  if((m=val.match(/^([\d.]+)em$/)))return 16*m[1]*0.85; // relative: treat as small-ish
  return null}
const toks=s=>splitTop(s.trim(),' ').map(t=>t.trim()).filter(Boolean);
const isLen=t=>/^-?[\d.]+(px|em|rem)?$/.test(t);
function deblurList(val,isText){const parts=splitTop(val,',');let ch=false;const keep=[];
  for(const p of parts){const t=toks(p);const lens=t.filter(isLen);const blur=lens.length>=3?parseFloat(lens[2]):0;
    if(blur>0){ch=true;continue}keep.push(p.trim())}
  return ch?(keep.length?keep.join(','):'none'):null}
function deblurFilter(val){if(!/drop-shadow|blur\(/.test(val))return null;let ch=false;
  const out=val.replace(/drop-shadow\(([^()]*(\([^()]*\))?[^()]*)\)/g,(m,a)=>{const l=toks(a).filter(isLen);if(l.length>=3&&parseFloat(l[2])>0){ch=true;return ''}return m}).replace(/blur\([^)]*\)/g,()=>{ch=true;return ''}).trim();
  return ch?(out||'none'):null}
const groups=[];// consecutive runs with same ctx, original order kept
function emit(ctx,sel,decl){const k=ctx.join(' && ');let g=groups[groups.length-1];if(!g||g.k!==k){g={k,ctx,lines:[]};groups.push(g)}g.lines.push(`${sel}{${decl}}`)}
let nf=0,ns=0,nfam=0;
for(const r of rules){const out=[];let hasSize=false;
  for(const [p,v,imp] of r.decls){const I=imp?'!important':'';
    if(p==='font-size'){const px=sizeOf(v);if(px==null)continue;const b=bucket(px);out.push(`font-size:var(--s${b})${I};font-family:var(--f${b})!important`);hasSize=true;nf++}
    else if(p==='font'){const m=v.match(/([\d.]+)px/);if(m){const b=bucket(+m[1]);out.push(`font-size:var(--s${b})!important;font-family:var(--f${b})!important;font-weight:400`);hasSize=true;nf++}}
    else if(p==='box-shadow'||p==='text-shadow'||/^--sh/.test(p)){const n=deblurList(v);if(n!=null){out.push(`${p}:${n}${I}`);ns++}}
    else if(p==='filter'){const n=deblurFilter(v);if(n!=null){out.push(`filter:${n}${I}`);ns++}}
    else if(p==='backdrop-filter'||p==='-webkit-backdrop-filter'){if(v!=='none'){out.push(`${p}:none${I}`)}}
  }
  if(!hasSize&&r.decls.some(([p])=>p==='font-family')&&!/^(html|body|html,\s*body|button)$/.test(r.sel.trim())){out.push('font-family:inherit');nfam++}
  if(out.length)emit(r.ctx,r.sel,out.join(';'))}
let css='';for(const {ctx,lines} of groups){let s=lines.join('\n');for(let i=ctx.length-1;i>=0;i--)s=`${ctx[i]}{\n${s}\n}`;css+=s+'\n'}
fs.writeFileSync(process.argv[3],css);console.error('font rules',nf,'shadow fixes',ns,'family-inherit',nfam,'bytes',css.length);
