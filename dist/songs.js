"use strict";
// One selected song has its own vocabulary, game saves and review marks.
let selectedSongId="",practiceSongId="";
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
 const german=song.words.filter(w=>!w.foreign),other=song.words.filter(w=>w.foreign);
 return '<section class="practice-panel songs-panel"><button type="button" class="text-button song-back" data-song-list>‹ Песни</button><div class="between song-heading"><h2>'+escapeAttr(song.title)+'</h2><span class="minor">'+songCount(song)+' / '+song.words.length+'</span></div><div class="song-resources"><a href="'+escapeAttr(song.listen)+'" target="_blank" rel="noopener noreferrer">Слушать</a>'+(song.source?'<a href="'+escapeAttr(song.source)+'" target="_blank" rel="noopener noreferrer">Текст песни</a>':'')+'</div>'+songActions(song)+'<div class="song-words">'+german.map(w=>songWordRow(song,w)).join("")+'</div>'+(other.length?'<details class="song-foreign"><summary>Другие языки · '+other.length+'</summary>'+other.map(w=>songWordRow(song,w)).join("")+'</details>':'')+'</section>'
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
function songClick(d){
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
