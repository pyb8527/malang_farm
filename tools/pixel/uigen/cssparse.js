// minimal CSS parser: returns [{type:'rule',sel,decls:[[prop,val,imp]],ctx:[...atPreludes]}]
function strip(s){return s.replace(/\/\*[\s\S]*?\*\//g,'')}
function splitTop(s,ch){const out=[];let d=0,q=null,cur='';for(let i=0;i<s.length;i++){const c=s[i];if(q){cur+=c;if(c===q&&s[i-1]!=='\\')q=null;continue}if(c==='"'||c==="'"){q=c;cur+=c;continue}if(c==='(')d++;if(c===')')d--;if(c===ch&&d===0){out.push(cur);cur='';continue}cur+=c}if(cur.trim())out.push(cur);return out}
function parse(src){src=strip(src);let i=0;const rules=[];
  function block(ctx){while(i<src.length){while(i<src.length&&/\s/.test(src[i]))i++;if(i>=src.length)return;if(src[i]==='}'){i++;return}
    // read prelude until { or ;
    let p='',q=null,d=0;while(i<src.length){const c=src[i];if(q){p+=c;if(c===q)q=null;i++;continue}if(c==='"'||c==="'"){q=c}if(c==='(')d++;if(c===')')d--;if(d===0&&(c==='{'||c===';'))break;p+=c;i++}
    if(src[i]===';'){i++;continue}
    i++;p=p.trim();
    if(p.startsWith('@')){if(/^@(media|supports|container)/.test(p)){block(ctx.concat([p]))}else{skip()} continue}
    // read decl body
    let b='';q=null;d=0;while(i<src.length){const c=src[i];if(q){b+=c;if(c===q)q=null;i++;continue}if(c==='"'||c==="'")q=c;if(c==='(')d++;if(c===')')d--;if(c==='}'&&d===0)break;b+=c;i++}i++;
    const decls=splitTop(b,';').map(x=>{const k=x.indexOf(':');if(k<0)return null;let prop=x.slice(0,k).trim().toLowerCase(),val=x.slice(k+1).trim(),imp=false;if(/!\s*important\s*$/i.test(val)){imp=true;val=val.replace(/!\s*important\s*$/i,'').trim()}return[prop,val,imp]}).filter(Boolean);
    rules.push({sel:p,decls,ctx})}}
  function skip(){let d=1;while(i<src.length&&d>0){if(src[i]==='{')d++;else if(src[i]==='}')d--;i++}}
  block([]);return rules}
module.exports={parse,splitTop};
