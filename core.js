(function(g){'use strict';
const V='metrum-candidate-1.0', cy='абвгдђежзијклљмнњопрстћуфхцчџш',la=['a','b','v','g','d','đ','e','ž','z','i','j','k','l','lj','m','n','nj','o','p','r','s','t','ć','u','f','h','c','č','dž','š'];
const lat=s=>String(s).replace(/[А-Яа-яЂђЈјЉљЊњЋћЏџ]/g,c=>{let i=cy.indexOf(c.toLowerCase());return i<0?c:c===c.toUpperCase()?la[i][0].toUpperCase()+la[i].slice(1):la[i]});
const cyr=s=>String(s).replace(/dž|lj|nj|[a-zčćđšž]/gi,w=>{let i=la.indexOf(w.toLowerCase());return i<0?w:w[0]===w[0].toUpperCase()?cy[i].toUpperCase():cy[i]});
const norm=s=>lat(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').normalize('NFC');
const vowel=c=>/[aeiouаеіоуи]/iu.test(c.normalize('NFD')[0]||'');
const wordRe=/\p{L}[\p{L}\p{M}]*(?:[’'][\p{L}\p{M}]+)*/gu;
function split(word){const chars=[...word],units=[];for(let i=0;i<chars.length;i++){if(/\p{M}/u.test(chars[i])&&units.length){units.at(-1).s+=chars[i];units.at(-1).b=i+1;continue}units.push({s:chars[i],a:i,b:i+1})}
 let nuclei=[],warn=[];const letters=units.map(x=>lat(x.s).toLowerCase().normalize('NFD')[0]||'');
 for(let i=0;i<units.length;i++){let c=letters[i];if(vowel(c)){nuclei.push(i);if(i&&vowel(letters[i-1]))warn.push('adjacent-vowels');}else if(c==='r'&&!vowel(letters[i-1]||'')&&!vowel(letters[i+1]||'')&&(i>0||letters.length>1)){nuclei.push(i);warn.push('syllabic-r')}}
 if(/[’']/u.test(word))warn.push('elision');
 if(!nuclei.length){if(['s','k'].includes(lat(word).toLowerCase()))return {word,n:0,parts:[],warnings:[],zero:true};return {word,n:null,parts:[],warnings:['unknown-nucleus']}}
 let parts=[],start=0;for(let j=0;j<nuclei.length;j++){let end=j===nuclei.length-1?units.length:nuclei[j+1]-Math.min(1,nuclei[j+1]-nuclei[j]-1);parts.push(units.slice(start,end).map(x=>x.s).join(''));start=end}
 return {word,n:nuclei.length,parts,warnings:[...new Set(warn)]}}
function analyze(s){let words=[...String(s).matchAll(wordRe)].map(m=>({...split(m[0]),a:m.index,b:m.index+m[0].length}));let n=0,bounds=[],warnings=[];for(let w of words){if(w.n===null){n=null;break}n+=w.n;bounds.push(n)}warnings=[...new Set(words.flatMap(w=>w.warnings))];let internal=n===null?[]:[...new Set(bounds.filter(k=>k>0&&k<n))];
 return {n,words,bounds:internal,first:words[0]?.n??null,last:words.at(-1)?.n??null,letters:[...s].filter(c=>/\p{L}/u.test(c)).length,warnings,status:n===null?'unprocessed':'automatic',caesura:n===null?[]:internal,metricalType:null,version:V}}
const count=(xs,f)=>{let m={};for(let x of xs){let k=f(x);if(k!=null)m[k]=(m[k]||0)+1}return m};
function histogram(rows,basis='line',metric='n'){let val=x=>metric==='words'?x.a.words.length:x.a[metric];let good=rows.filter(x=>val(x)!=null&&(basis!=='person'||x.personKey)), groups={};for(let l of good){let p=groups[l.poem]??=[];p.push(l)}let mins=good.map(val), keys=mins.length?Array.from({length:Math.max(...mins)-Math.min(...mins)+1},(_,i)=>Math.min(...mins)+i):[], all=count(good,val);let pm=Object.values(groups).map(ls=>({rows:ls,m:count(ls,val),person:ls[0].personKey}));
 let people={};for(let p of pm)if(p.person)(people[p.person]??=[]).push(p);let pp=Object.values(people);return keys.map(k=>({k,n:all[k]||0,poems:pm.filter(p=>p.m[k]).length,percent:!good.length?null:basis==='person'?100*pp.reduce((s,ps)=>s+ps.reduce((a,p)=>a+(p.m[k]||0)/p.rows.length,0)/ps.length,0)/pp.length:basis==='poem'?100*pm.reduce((s,p)=>s+(p.m[k]||0)/p.rows.length,0)/pm.length:basis==='presence'?100*pm.filter(p=>p.m[k]).length/pm.length:100*(all[k]||0)/good.length,denom:basis==='line'?good.length:basis==='person'?pp.length:pm.length}))}
function matrix(rows,pos){let o={};for(let l of rows){let n=l.a.n,k=l.a[pos];if(n===null)continue;let m=o[n]??={known:0,missing:0,counts:{}};if(k===null)m.missing++;else{m.known++;m.counts[k]=(m.counts[k]||0)+1}}return o}
function transitions(rows,cross=true){let m={},total=0,same=0,change=0;for(let i=1;i<rows.length;i++){let a=rows[i-1],b=rows[i];if(a.poem!==b.poem||a.position+1!==b.position||(!cross&&a.stanza!==b.stanza)||a.a.n===null||b.a.n===null)continue;let k=a.a.n+'→'+b.a.n;m[k]=(m[k]||0)+1;total++;same+=a.a.n===b.a.n;change+=Math.abs(a.a.n-b.a.n)}return {m,total,same,mean:total?change/total:null}}
const api={V,lat,cyr,norm,split,analyze,histogram,matrix,transitions,count};if(typeof module==='object')module.exports=api;else g.Metrum=api;
})(typeof window==='undefined'?globalThis:window);
