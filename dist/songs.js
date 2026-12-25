"use strict";
// One selected song has its own vocabulary, game saves and review marks.
let selectedSongId="",practiceSongId="",songSortId="",songSortDrag=null;
function songById(id){return SONGS.find(s=>s.id===id)}
function songMarks(id){return state.songMarks?.[id]||{}}
function songPool(id){
 const song=songById(id);if(!song)return [];
 return song.words.filter(w=>!w.foreign).map(w=>({...w,key:normalizedWord(w.de),kind:"song",family:normalizedWord(w.lemma||w.de),meanings:[normalizedWord(w.ru)]}));
}
function songCount(song){const m=songMarks(song.id);return song.words.filter(w=>m[w.key]).length}
function normalizeSongMarks(raw){
 const result={};for(const song of SONGS){const m={};for(const w of song.words)if(raw?.[song.id]?.[w.key]===true)m[w.key]=true;if(Object.keys(m).length)result[song.id]=m}return result
}

function normalizeSongOrder(raw){
 const result={};for(const song of SONGS){
  if(!Array.isArray(raw?.[song.id]))continue;
  const keys=new Set(song.words.map(w=>w.key)),seen=new Set(),order=[];
  for(const key of raw[song.id])if(keys.has(key)&&!seen.has(key)){seen.add(key);order.push(key)}
  for(const w of song.words)if(!seen.has(w.key))order.push(w.key);
  result[song.id]=order;
 }return result
}
function orderedSongWords(song){
 const order=state.songOrder?.[song.id];if(!Array.isArray(order))return song.words;
 const words=new Map(song.words.map(w=>[w.key,w])),out=[];
 for(const key of order)if(words.has(key)){out.push(words.get(key));words.delete(key)}
 return out.concat([...words.values()])
}
function songSortList(words,label){
 if(!words.length)return "";
 return (label?'<h3 class="song-sort-heading">'+label+'</h3>':'')+'<div class="song-sort-list" role="list">'+words.map(w=>'<div class="song-sort-row" role="listitem" data-sort-word="'+escapeAttr(w.key)+'" data-gender="'+w.gender+'"><button type="button" class="song-sort-grip" data-song-grip aria-label="Перетащить '+escapeAttr(w.de)+'"><svg viewBox="0 0 16 20" width="16" height="20" aria-hidden="true" fill="currentColor">'+[4,10,16].map(y=>'<circle cx="5" cy="'+y+'" r="1.3"/><circle cx="11" cy="'+y+'" r="1.3"/>').join("")+'</svg></button><span class="song-sort-label"><strong lang="'+(w.foreign?"":"de")+'">'+escapeAttr(w.de)+'</strong><small>'+escapeAttr(w.ru)+'</small></span><button type="button" data-song-order-move="up" aria-label="Выше: '+escapeAttr(w.de)+'">↑</button><button type="button" data-song-order-move="down" aria-label="Ниже: '+escapeAttr(w.de)+'">↓</button></div>').join("")+'</div>'
}
function songSortBody(song){
 const words=orderedSongWords(song),other=words.filter(w=>w.foreign);
 return '<div class="song-sort-editor"><p class="minor">Перетаскивай слова или используй стрелки. Порядок сохраняется автоматически.</p>'+songSortList(words.filter(w=>!w.foreign),"")+songSortList(other,"Другие языки")+'<button type="button" class="primary song-sort-done" data-song-sort-done>Готово</button></div>'
}
function songSortButtons(){
 for(const list of document.querySelectorAll(".song-sort-list")){
  const rows=[...list.children];rows.forEach((row,i)=>{
   row.querySelector('[data-song-order-move="up"]').disabled=i===0;
   row.querySelector('[data-song-order-move="down"]').disabled=i===rows.length-1
  })
 }
}
function songSortOpen(){
 const song=songById(selectedSongId);if(!song)return;
 songSortId=song.id;openDialog("Порядок слов",songSortBody(song));songSortButtons()
}
function songSortSave(){
 const song=songById(songSortId);if(!song)return false;
 const keys=[...document.querySelectorAll(".song-sort-row")].map(row=>row.dataset.sortWord);
 const next=normalizeSongOrder({[song.id]:keys})[song.id],previous=state.songOrder?.[song.id];
 const expected=orderedSongWords(song).filter(w=>!w.foreign).concat(orderedSongWords(song).filter(w=>w.foreign)).map(w=>w.key);
 if(next.length!==song.words.length||keys.length!==next.length||new Set(keys).size!==next.length)return false;
 if(next.every((key,i)=>key===expected[i])){songSortButtons();return true}
 state.songOrder||={};state.songOrder[song.id]=next;
 if(!save()){
  if(previous)state.songOrder[song.id]=previous;else delete state.songOrder[song.id];
  document.querySelector("#dialog-body").innerHTML=songSortBody(song);songSortButtons();return false
 }
 songSortButtons();practiceRefresh();return true
}
function songSortMove(button,direction){
 const row=button.closest(".song-sort-row"),list=row?.parentElement;if(!row||!list)return;
 if(direction==="up"&&row.previousElementSibling)list.insertBefore(row,row.previousElementSibling);
 else if(direction==="down"&&row.nextElementSibling)list.insertBefore(row.nextElementSibling,row);
 if(songSortSave()){if(button.disabled)row.querySelector('[data-song-grip]')?.focus({preventScroll:true});else button.focus({preventScroll:true})}
}
function songSortPosition(y){
 const drag=songSortDrag;if(!drag||!drag.moved)return;
 const {row,list}=drag,rect=row.getBoundingClientRect();
 if(y<rect.top){
  let target=row;for(const item of list.children){if(item===row)break;const box=item.getBoundingClientRect();if(y<box.top+box.height/2){target=item;break}}
  if(target!==row)list.insertBefore(row,target)
 }else if(y>rect.bottom){
  let target=null;for(let item=row.nextElementSibling;item;item=item.nextElementSibling){const box=item.getBoundingClientRect();if(y>box.top+box.height/2)target=item;else break}
  if(target)list.insertBefore(row,target.nextElementSibling)
 }
}
function songSortScroll(){
 const drag=songSortDrag;if(!drag)return;
 if(drag.moved){
  const dialog=document.querySelector("#modal"),box=dialog.getBoundingClientRect(),top=Math.max(0,box.top)+64,bottom=Math.min(window.innerHeight,box.bottom)-12;
  const dy=drag.y<top+45?-Math.min(16,(top+45-drag.y)/3):drag.y>bottom-45?Math.min(16,(drag.y-bottom+45)/3):0;
  if(dy){const before=dialog.scrollTop;dialog.scrollTop+=dy;if(before!==dialog.scrollTop)songSortPosition(drag.y)}
 }
 drag.frame=requestAnimationFrame(songSortScroll)
}
function songSortEnd(cancelled){
 const drag=songSortDrag;if(!drag)return;songSortDrag=null;cancelAnimationFrame(drag.frame);drag.row.classList.remove("sorting");
 try{if(drag.capture.hasPointerCapture(drag.id))drag.capture.releasePointerCapture(drag.id)}catch{}
 if(cancelled){
  const song=songById(songSortId),body=document.querySelector("#dialog-body");if(song&&body){body.innerHTML=songSortBody(song);songSortButtons()}
 }else if(drag.moved)songSortSave();
}
document.addEventListener("pointerdown",e=>{
 const grip=e.target.closest("[data-song-grip]");if(!grip||songSortDrag||e.button!==0)return;
 const row=grip.closest(".song-sort-row"),capture=document.querySelector("#modal");if(!row||!capture)return;try{capture.setPointerCapture(e.pointerId)}catch{return}songSortDrag={id:e.pointerId,capture,row,list:row.parentElement,startY:e.clientY,y:e.clientY,moved:false,frame:0};e.preventDefault();songSortDrag.frame=requestAnimationFrame(songSortScroll)
});
document.addEventListener("pointermove",e=>{
 const drag=songSortDrag;if(!drag||e.pointerId!==drag.id)return;
 drag.y=e.clientY;if(!drag.moved&&Math.abs(drag.y-drag.startY)>=5){drag.moved=true;drag.row.classList.add("sorting")}
 if(drag.moved){e.preventDefault();songSortPosition(drag.y)}
},{passive:false});
document.addEventListener("pointerup",e=>{if(songSortDrag?.id===e.pointerId)songSortEnd(false)});
document.addEventListener("pointercancel",e=>{if(songSortDrag?.id===e.pointerId)songSortEnd(true)});
document.addEventListener("lostpointercapture",e=>{if(songSortDrag?.id===e.pointerId)songSortEnd(true)});
document.addEventListener("close",e=>{if(e.target.id==="modal"&&songSortId){songSortEnd(true);songSortId=""}},true);

function songActions(song){
 return '<div class="song-activities" aria-label="Практика песни">'+[["blocks","Блоки"],["pairs","Пары"],["write","Напиши"]].map(([id,label])=>'<button type="button" class="secondary" data-song-mode="'+id+'">'+label+'</button>').join("")+'</div>'
}
function songLink(word){
 const base=word.lemma?word.lemma.replace(/^(der|die|das)\s+/,"").split(" / ")[0]:word.de;
 if(word.foreign)return "";
 const query=encodeURIComponent(base);
 return '<span class="song-dictionaries"><a href="'+escapeAttr(LEO_URL+query)+'" target="_blank" rel="noopener noreferrer" aria-label="LEO: '+escapeAttr(word.de)+'">LEO</a><a href="'+escapeAttr(PONS_DE_URL+query)+'" target="_blank" rel="noopener noreferrer" aria-label="PONS: '+escapeAttr(word.de)+'">PONS</a></span>'
}
function songWordRow(song,w){
 const marked=!!songMarks(song.id)[w.key];
 return '<div class="song-word-row" data-gender="'+w.gender+'"><button type="button" class="song-check" data-song-word="'+escapeAttr(w.key)+'" aria-pressed="'+marked+'" aria-label="'+escapeAttr((marked?"Снять отметку: ":"Изучено: ")+w.de)+'">'+(marked?"✓":"")+'</button><div class="song-word-text"><div class="song-word-top"><strong lang="'+(w.foreign?"":"de")+'">'+escapeAttr(w.de)+'</strong>'+songLink(w)+'</div><div class="song-translation">'+escapeAttr(w.ru)+'</div>'+(w.lemma&&w.lemma!==w.de?'<div class="minor song-lemma">'+escapeAttr(w.lemma)+'</div>':'')+'<div class="song-pronunciation"><span lang="de-fonipa">['+escapeAttr(w.ipa)+']</span><span>≈ '+escapeAttr(w.reading)+'</span></div></div></div>'
}
function songView(){
 const song=songById(selectedSongId);
 if(!song)return '<section class="practice-panel songs-panel"><h2 class="songs-title">Песни</h2><div class="song-list">'+SONGS.map(s=>'<button type="button" class="song-row" data-song-open="'+s.id+'"><span><strong>'+escapeAttr(s.title)+'</strong><small>Rammstein</small></span><span class="minor">'+songCount(s)+' / '+s.words.length+' ›</span></button>').join("")+'</div></section>';
 const ordered=orderedSongWords(song),german=ordered.filter(w=>!w.foreign),other=ordered.filter(w=>w.foreign);
 return '<section class="practice-panel songs-panel"><button type="button" class="text-button song-back" data-song-list>‹ Песни</button><div class="between song-heading"><h2>'+escapeAttr(song.title)+'</h2><span class="minor">'+songCount(song)+' / '+song.words.length+'</span></div><div class="song-resources"><a href="'+escapeAttr(song.listen)+'" target="_blank" rel="noopener noreferrer">Слушать</a>'+(song.source?'<a href="'+escapeAttr(song.source)+'" target="_blank" rel="noopener noreferrer">Текст песни</a>':'')+ '<button type="button" class="text-button song-sort-link" data-song-sort>Порядок слов</button></div>'+songActions(song)+'<div class="song-words">'+german.map(w=>songWordRow(song,w)).join("")+'</div>'+(other.length?'<details class="song-foreign"><summary>Другие языки · '+other.length+'</summary>'+other.map(w=>songWordRow(song,w)).join("")+'</details>':'')+'</section>'
}
function songGameHeader(){
 const song=songById(practiceSongId);if(!song)return "";
 return '<div class="song-game-nav"><button class="text-button song-back" data-song-return type="button">‹ '+escapeAttr(song.title)+'</button><div class="song-game-switch">'+[["blocks","Блоки"],["pairs","Пары"],["write","Напиши"]].map(([id,label])=>'<button type="button" data-song-mode="'+id+'" aria-pressed="'+(gameMode===id)+'" class="'+(gameMode===id?"active":"")+'">'+label+'</button>').join("")+'</div></div>'
}
function switchPracticeScope(id){
 if(practiceSongId===id)return;
 blocksStopDrag();blocksStopKeyboard();practiceSongId=id;
 // Never reuse the current textbook game/round under a different song.
 blocksGame=null;blocksBest=0;blocksLoaded=false;blocksFocusCell=0;
 practiceState={pairs:null,write:null};practiceLoaded=false;writeShift=false;
}
function songClick(d,button){
 if(Object.hasOwn(d,"songSort")){songSortOpen();return true}
 if(Object.hasOwn(d,"songSortDone")){document.querySelector("#modal")?.close();return true}
 if(d.songOrderMove&&songSortId){songSortMove(button,d.songOrderMove);return true}
 if(Object.hasOwn(d,"songGrip"))return true;
 if(d.songOpen&&songById(d.songOpen)){switchPracticeScope("");selectedSongId=d.songOpen;gameMode="songs";practiceRefresh();window.scrollTo(0,0);return true}
 if(Object.hasOwn(d,"songList")){switchPracticeScope("");selectedSongId="";gameMode="songs";practiceRefresh();window.scrollTo(0,0);return true}
 if(Object.hasOwn(d,"songReturn")){switchPracticeScope("");gameMode="songs";practiceRefresh();window.scrollTo(0,0);return true}
 if(d.songMode&&["blocks","pairs","write"].includes(d.songMode)&&songById(selectedSongId)){blocksStopDrag();blocksStopKeyboard();switchPracticeScope(selectedSongId);gameMode=d.songMode;practiceRefresh();window.scrollTo(0,0);return true}
 if(d.songWord&&gameMode==="songs"){
  const song=songById(selectedSongId);if(!song?.words.some(w=>w.key===d.songWord))return true;
  const m=state.songMarks[song.id]||(state.songMarks[song.id]={});const prev=!!m[d.songWord];if(prev)delete m[d.songWord];else m[d.songWord]=true;
  if(!save()){if(prev)m[d.songWord]=true;else delete m[d.songWord];return true}
  practiceRefresh();return true
 }
 return false
}
