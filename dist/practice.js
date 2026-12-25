"use strict";
// Independent mini-games share the exact curated vocabulary pool with Blocks.
let gameMode="blocks";
const PRACTICE_STORE="deutsch-wien-practice-v1";
let practiceState={pairs:null,write:null},practiceLoaded=false,writeShift=false;
function practicePool(){return blocksWordPool()}
function practiceMap(){return new Map(practicePool().map(w=>[w.key,w]))}
function practiceStoreKey(){return PRACTICE_STORE+(typeof practiceSongId!=="undefined"&&practiceSongId?"-song-"+practiceSongId:"")}
function practiceSave(){try{localStorage.setItem(practiceStoreKey(),JSON.stringify(practiceState))}catch{}}
function practiceLoad(){
 if(practiceLoaded)return;practiceLoaded=true;
 try{const s=JSON.parse(localStorage.getItem(practiceStoreKey())||"null");if(s&&typeof s==="object")practiceState={pairs:s.pairs||null,write:s.write||null}}catch{}
}
function practiceUnique(pool,count,random=Math.random){
 const keys=new Set(),meanings=new Set(),result=[];
 for(const w of blocksShuffle(pool,random)){const ru=normalizedWord(w.ru);if(keys.has(w.key)||meanings.has(ru))continue;keys.add(w.key);meanings.add(ru);result.push(w);if(result.length>=count)break}
 return result;
}
function pairsRound(pool=practicePool(),random=Math.random){
 const keys=practiceUnique(pool,6,random).map(w=>w.key);
 return {keys,de:blocksShuffle(keys,random),ru:blocksShuffle(keys,random),matched:[],selected:null,mismatch:null};
}
function pairsValid(g,map){
 const arr=x=>Array.isArray(x)&&new Set(x).size===x.length;
 return g&&arr(g.keys)&&g.keys.length<=6&&g.keys.length>0&&g.keys.every(k=>map.has(k))&&arr(g.de)&&arr(g.ru)&&g.de.length===g.keys.length&&g.ru.length===g.keys.length&&g.de.every(k=>g.keys.includes(k))&&g.ru.every(k=>g.keys.includes(k))&&arr(g.matched)&&g.matched.every(k=>g.keys.includes(k));
}
function pairsPick(g,side,key){
 if(!["de","ru"].includes(side)||!g.keys.includes(key)||g.matched.includes(key))return false;
 g.mismatch=null;
 if(!g.selected||g.selected.side===side){g.selected=g.selected?.key===key&&g.selected?.side===side?null:{side,key};return true}
 const first=g.selected;g.selected=null;
 if(first.key===key){g.matched.push(key)}else g.mismatch={de:side==="de"?key:first.key,ru:side==="ru"?key:first.key};
 return true;
}
function pairsView(pool){
 if(!pool.length)return practiceEmpty();
 const map=new Map(pool.map(w=>[w.key,w]));if(!pairsValid(practiceState.pairs,map)){practiceState.pairs=pairsRound(pool);practiceSave()}
 const g=practiceState.pairs;if(!g.keys.length)return practiceEmpty();
 const done=g.matched.length===g.keys.length;
 function column(side){return '<div class="pair-column"><span class="minor">'+(side==="de"?"Deutsch":"Русский")+'</span>'+g[side].map(key=>{
  const w=map.get(key),matched=g.matched.includes(key),selected=g.selected?.side===side&&g.selected.key===key,wrong=g.mismatch?.[side]===key;
  return '<button type="button" data-pair-side="'+side+'" data-pair-key="'+escapeAttr(key)+'" class="pair-option'+(matched?' matched':selected?' selected':wrong?' wrong':'')+'" aria-pressed="'+selected+'" '+(matched?'disabled':'')+' lang="'+side+'">'+escapeAttr(side==="de"?w.de:w.ru)+(matched?'<span aria-hidden="true">✓</span>':'')+'</button>'
 }).join("")+'</div>'}
 return '<section class="practice-panel"><div class="between practice-heading"><h2>Пары</h2><span class="minor">'+g.matched.length+' / '+g.keys.length+'</span></div><p class="minor practice-instruction">Соедини слово и перевод.</p><div class="pair-grid">'+column("de")+column("ru")+'</div><div class="practice-bottom"><span class="minor" role="status">'+(done?'Все пары найдены!':g.mismatch?'Не пара. Попробуй ещё.':'')+'</span>'+(done?'<button type="button" class="primary" data-pairs-new>Следующий раунд</button>':'')+'</div></section>'
}
function writeRound(pool=practicePool(),random=Math.random){return {keys:practiceUnique(pool,10,random).map(w=>w.key),index:0,correct:0,draft:"",result:null,feedback:""}}
function writeValid(g,map){return g&&Array.isArray(g.keys)&&g.keys.length>0&&g.keys.length<=10&&new Set(g.keys).size===g.keys.length&&g.keys.every(k=>map.has(k))&&Number.isInteger(g.index)&&g.index>=0&&g.index<=g.keys.length&&Number.isInteger(g.correct)&&g.correct>=0&&g.correct<=g.keys.length&&typeof g.draft==="string"&&[null,"correct","revealed"].includes(g.result)}
function practiceSpelling(v){return String(v||"").normalize("NFC").replace(/[\p{P}\p{S}]/gu,"").replace(/\s+/g," ").trim()}
function writeCheck(g,pool,input){
 const w=pool.find(w=>w.key===g.keys[g.index]);if(!w||g.result)return false;
 const answer=practiceSpelling(input);g.draft=String(input).slice(0,350);if(!answer){g.feedback="Набери перевод на клавиатуре.";return false}
 const variants=pool.filter(x=>normalizedWord(x.ru)===normalizedWord(w.ru)).map(x=>practiceSpelling(x.de));
 if(variants.includes(answer)){g.correct++;g.result="correct";g.feedback="";return true}
 if(variants.some(x=>x.toLocaleLowerCase("de")===answer.toLocaleLowerCase("de")))g.feedback="Проверь заглавные буквы.";
 else g.feedback="Не совсем. Попробуй ещё.";
 return false;
}
function writeKeyboard(){
 const rows=["qwertzuiopü","asdfghjklöä","yxcvbnmß"];
 const key=c=>{const value=writeShift&&c!=="ß"?c.toLocaleUpperCase("de"):c;return '<button type="button" data-write-char="'+escapeAttr(value)+'">'+escapeAttr(value)+'</button>'};
 return rows.map((r,i)=>'<div class="writing-key-row">'+(i===2?'<button type="button" class="keyboard-shift'+(writeShift?' active':'')+'" data-write-key="shift" aria-label="Заглавная буква" aria-pressed="'+writeShift+'">⇧</button>':'')+[...r].map(key).join("")+(i===2?'<button type="button" class="keyboard-delete" data-write-key="delete" aria-label="Удалить символ">⌫</button>':'')+'</div>').join("")+
 '<div class="writing-key-row writing-space-row"><button type="button" class="keyboard-space" data-write-key="space">Пробел</button></div>';
}
function writeView(pool){
 if(!pool.length)return practiceEmpty();
 const map=new Map(pool.map(w=>[w.key,w]));if(!writeValid(practiceState.write,map)){practiceState.write=writeRound(pool);practiceSave()}
 const g=practiceState.write;if(!g.keys.length)return practiceEmpty();
 if(g.index===g.keys.length)return '<section class="practice-panel writing-panel"><div class="between practice-heading"><h2>Напиши по-немецки</h2></div><div class="practice-summary"><h3>'+g.correct+' / '+g.keys.length+'</h3><p class="minor">Верных ответов</p><button class="primary" type="button" data-write-new>Следующий раунд</button></div></section>';
 const w=map.get(g.keys[g.index]);
 const revealed=g.result!==null;
 return '<section class="practice-panel writing-panel"><div class="between practice-heading"><h2>Напиши по-немецки</h2><span class="minor">'+(g.index+1)+' / '+g.keys.length+'</span></div>'+(w.kind==="noun"?'<p class="minor practice-instruction">С артиклем</p>':'')+'<h3 class="writing-prompt">'+escapeAttr(w.ru)+'</h3>'+(revealed?'<div class="practice-reveal" role="status">'+(g.result==="correct"?'<span class="blocks-correct">✓ Верно</span>':'')+'<div lang="de">'+escapeAttr(w.de)+'</div>'+blocksQuestionReading(w)+'</div><button type="button" class="primary" data-write-next>Дальше</button>':'<form id="write-form"><label class="sr-only" for="write-answer">Немецкий перевод</label><input id="write-answer" name="answer" lang="de" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="none" readonly maxlength="350" placeholder="По-немецки" value="'+escapeAttr(g.draft)+'"><div id="writing-keyboard" class="writing-keys" aria-label="Немецкая экранная клавиатура">'+writeKeyboard()+'</div><p class="writing-feedback" role="status">'+escapeAttr(g.feedback||"")+'</p><div class="writing-actions"><button class="primary" type="submit">Проверить</button><button class="text-button" type="button" data-write-skip>Не знаю перевод</button></div></form>')+'</section>'
}
function practiceEmpty(){return '<section class="practice-panel"><p class="note">В текущем и предыдущих уроках пока нет слов для практики.</p><button class="text-button" data-section="book">К учебнику</button></section>'}
function games(){
 practiceLoad();const pool=gameMode==="songs"?[]:practicePool(),active=practiceSongId?"songs":gameMode;
 return '<div class="game-tabs'+(practiceSongId?' song-scoped':'')+'" role="navigation" aria-label="Практика">'+[["blocks","Блоки"],["pairs","Пары"],["write","Напиши по-немецки"],["songs","Песни"]].map(([id,label])=>'<button type="button" data-game-mode="'+id+'" aria-pressed="'+(active===id)+'" class="'+(active===id?'active':'')+'"' +(id==="write"?' aria-label="Напиши по-немецки"':'')+'>'+(id==="write"?'<span class="game-label-full">'+label+'</span><span class="game-label-short" aria-hidden="true">Напиши</span>':label)+'</button>').join("")+'</div>'+(practiceSongId?songGameHeader():"")+(gameMode==="songs"?songView():gameMode==="blocks"?blocks():gameMode==="pairs"?pairsView(pool):writeView(pool));
}
function practiceRefresh(focus){const panel=document.querySelector('.workspace-content[data-view="blocks"]');if(!panel)return;panel.innerHTML=games();if(focus)panel.querySelector(focus)?.focus({preventScroll:true})}
function practiceClick(d,button){
 if(songClick(d,button))return true;
 if(d.gameMode&&["blocks","pairs","write","songs"].includes(d.gameMode)){blocksStopDrag();blocksStopKeyboard();switchPracticeScope("");gameMode=d.gameMode;practiceRefresh('[data-game-mode="'+gameMode+'"]');window.scrollTo(0,0);return true}
 if(gameMode==="pairs"){
  if(d.pairSide&&practiceState.pairs){pairsPick(practiceState.pairs,d.pairSide,d.pairKey);practiceSave();practiceRefresh();return true}
  if(Object.hasOwn(d,"pairsNew")){practiceState.pairs=pairsRound();practiceSave();practiceRefresh(".pair-option");return true}
 }
 if(gameMode==="write"){
  const g=practiceState.write;
  if(Object.hasOwn(d,"writeNew")){practiceState.write=writeRound();writeShift=false;practiceSave();practiceRefresh("#write-answer");return true}
  if(Object.hasOwn(d,"writeSkip")&&g&&!g.result){g.result="revealed";practiceSave();practiceRefresh("[data-write-next]");return true}
  if(Object.hasOwn(d,"writeNext")&&g?.result){g.index++;g.draft="";g.result=null;g.feedback="";writeShift=false;practiceSave();practiceRefresh("#write-answer");return true}
  if(d.writeChar||d.writeKey){const input=document.querySelector("#write-answer"),keyboard=document.querySelector("#writing-keyboard");if(!input||!g)return true;
   if(d.writeKey==="shift"){writeShift=!writeShift;keyboard.innerHTML=writeKeyboard();keyboard.querySelector('[data-write-key="shift"]')?.focus({preventScroll:true});return true}
   const start=input.selectionStart??input.value.length,end=input.selectionEnd??start;
   if(d.writeKey==="delete"){input.setRangeText("",start===end?Math.max(0,start-1):start,end,"end")}
   else{const char=d.writeKey==="space"?" ":d.writeChar;if(input.value.length-(end-start)+char.length<=350)input.setRangeText(char,start,end,"end")}
   if(writeShift&&d.writeChar&&/[A-ZÄÖÜ]/u.test(d.writeChar)){writeShift=false;keyboard.innerHTML=writeKeyboard()}
   g.draft=input.value;g.feedback="";const feedback=document.querySelector(".writing-feedback");if(feedback)feedback.textContent="";practiceSave();input.focus({preventScroll:true});return true
  }
 }
 return false;
}
document.addEventListener("submit",e=>{if(e.target.id!=="write-form"||view!=="blocks"||gameMode!=="write")return;e.preventDefault();const input=document.querySelector("#write-answer"),g=practiceState.write;if(!g||!input)return;writeCheck(g,practicePool(),input.value);practiceSave();practiceRefresh(g.result?"[data-write-next]":"#write-answer")});
document.addEventListener("input",e=>{if(e.target.id==="write-answer"&&practiceState.write){practiceState.write.draft=e.target.value.slice(0,350);practiceSave()}});
