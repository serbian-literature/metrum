/* Apply exact-source analytical decisions after validating immutable published raw index. */
(function(root){
'use strict';
function apply(poems,lines,aliases,ledger,M){
 const byId=new Map(lines.map(l=>[l.id,l])),removed=new Set(),old={...aliases.removed},redirect={...aliases.aliases};let corrections=0;
 const source=ledger?.versions||{};
 for(const p of poems){
  const e=source[p.version];
  if(!e||p.source!=='poesia'||e.work!==p.poesiaId||p.sourceHash!==(e.text_sha256||e.source_sha256))continue;
  for(const ed of e.edits){
   const ids=ed.raw_ids.map(id=>p.version+':'+id),ls=ids.map(id=>byId.get(id));
   if(ls.some((l,j)=>!l||l.text!==ed.texts[j]))continue;
   if(ed.type==='paratext'){
    const a=ls[0];removed.add(a.id);old[a.id]={reason:'editorial-paratext',poem:p.id,sourceUrl:a.sourceUrl,evidence:ed.evidence};corrections++;
   }else if(ed.type==='join'){
    const [a,b]=ls;if(a.stanza!==b.stanza||b.position!==a.position+1)continue;
    const text=a.text+' '+b.text,an=M.analyze(text),words=a.a.words.concat(b.a.words);
    if(words.length!==an.words.length||an.words.some((w,i)=>w.word!==words[i].word))continue;
    an.words.forEach((w,i)=>{w.morph=words[i].morph});a.text=text;a.a=an;a.layout_source_ids=ids;a.detail=null;removed.add(b.id);redirect[b.id]=a.id;corrections++;
   }
  }
  // The retained sourceLine value is a physical source locator, not the renumbered analytical position.
  p.lines=p.lines.filter(id=>!removed.has(id));p.lines.forEach((id,i)=>{const l=byId.get(id);if(l)l.position=i+1});
 }
 return {lines:lines.filter(l=>!removed.has(l.id)),aliases:{...aliases,removed:old,aliases:redirect},corrections,removed:removed.size};
}
root.MetrumVerseLayout={apply};if(typeof module==='object')module.exports=root.MetrumVerseLayout;
})(typeof globalThis==='object'?globalThis:this);
