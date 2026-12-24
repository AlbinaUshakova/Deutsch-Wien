"use strict";
// Original word-and-grid game. The question pool follows completed textbook vocabulary tasks.
const BLOCKS_SIZE=8, BLOCKS_POINTS=10, BLOCKS_STORE="deutsch-wien-blocks-v1";
const BLOCKS_SHAPES=[
 [[0,0]],[[0,0],[0,1]],[[0,0],[1,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0]],
 [[0,0],[0,1],[1,0],[1,1]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1]],[[0,0],[0,1],[1,0]],[[0,1],[1,0],[1,1]],
 [[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[2,0],[2,1]],[[0,0],[0,1],[0,2],[1,0]],[[0,0],[0,1],[1,1],[2,1]],[[0,2],[1,0],[1,1],[1,2]],
 [[0,0],[0,1],[0,2],[1,1]],[[0,1],[1,0],[1,1],[2,1]],[[0,0],[0,1],[1,1],[1,2]],[[0,1],[0,2],[1,0],[1,1]],[[0,0],[1,0],[1,1],[2,1]],
 [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]],[[0,0],[0,1],[1,0],[1,1],[2,0],[2,1]],[[0,0],[0,1],[0,2],[1,0],[2,0]],[[0,0],[0,1],[0,2],[1,2],[2,2]],
 [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]]
];
function blocksShuffle(a,random=Math.random){const out=[...a];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
function blocksWordPool(){
 const byGerman=new Map();
 function add(de,ru,kind){
  de=String(de||"").trim();ru=String(ru||"").trim();if(!de||!ru||!/[a-zäöüß]/i.test(de))return;
  const key=normalizedWord(de),meaning=normalizedWord(ru);if(!key||!meaning)return;
  let item=byGerman.get(key);
  if(!item){item={key,de,ru,kind,meanings:[]};byGerman.set(key,item)}
  if(!item.meanings.includes(meaning))item.meanings.push(meaning);
 }
 for(const [key,refs] of Object.entries(BOOK_WORD_REFS)){
  // Do not add a whole thematic list simply because the lesson started.
  if(!mappedWord(key)||!refs.some(([n,i])=>taskDone(n,"words-"+i)))continue;
  const article=articleText(key),de=translationFor(key);
  add(article?article+" "+de:de,russianWord(key),key.split("-")[2]);
 }
 for(const [id,list] of Object.entries(state.extraWords)){
  if(!/^lesson-(?:[0-9]|[12][0-9]|3[0-2])$/.test(id))continue;
  // Words entered by the learner in a textbook lesson are available for practice,
  // without falsely marking them mastered in the study tracker.
  for(const item of list)add(item.de,item.ru,"0");
 }
 return [...byGerman.values()];
}
function blocksChoices(pool,word,random=Math.random){
 const used=new Set(word.meanings),out=[];
 const others=pool.filter(x=>x.key!==word.key);
 const candidates=[...blocksShuffle(others.filter(x=>x.kind===word.kind),random),...blocksShuffle(others.filter(x=>x.kind!==word.kind),random)];
 for(const x of candidates){const meaning=normalizedWord(x.ru);if(used.has(meaning))continue;used.add(meaning);out.push(x.ru);if(out.length===3)break}
 if(out.length!==3)return null;
 return blocksShuffle([word.ru,...out],random);
}
function blocksEligible(pool){return pool.filter(w=>{const options=new Set(pool.filter(x=>x.key!==w.key&&!w.meanings.includes(normalizedWord(x.ru))).map(x=>normalizedWord(x.ru)));return options.size>=3})}
function blocksQuestion(g,pool,random=Math.random){
 const eligible=blocksEligible(pool);if(!eligible.length)return null;
 let choices=eligible.filter(w=>!g.used.includes(w.key));
 if(!choices.length){const last=g.question?.key;g.used=[];choices=eligible.length>1?eligible.filter(w=>w.key!==last):eligible}
 const word=choices[Math.floor(random()*choices.length)],options=blocksChoices(pool,word,random);
 if(!options)return null;
 g.used.push(word.key);
 return {key:word.key,de:word.de,ru:word.ru,options,correct:options.indexOf(word.ru),wrong:[]};
}
function blocksNewGame(){return {board:Array(BLOCKS_SIZE*BLOCKS_SIZE).fill(0),score:0,phase:"quiz",pieces:[null,null,null],selected:null,question:null,used:[],answered:0,lines:0,gain:0}}
function blocksCells(shape,r,c){
 if(!BLOCKS_SHAPES[shape]||!Number.isInteger(r)||!Number.isInteger(c))return null;
 const cells=BLOCKS_SHAPES[shape].map(([dy,dx])=>[r+dy,c+dx]);
 if(cells.some(([y,x])=>y<0||x<0||y>=BLOCKS_SIZE||x>=BLOCKS_SIZE))return null;
 return cells.map(([y,x])=>y*BLOCKS_SIZE+x);
}
function blocksCanPlace(board,shape,r,c){const cells=blocksCells(shape,r,c);return !!cells&&cells.every(i=>board[i]===0)}
function blocksFits(board,shape){for(let r=0;r<BLOCKS_SIZE;r++)for(let c=0;c<BLOCKS_SIZE;c++)if(blocksCanPlace(board,shape,r,c))return true;return false}
function blocksAnyFit(g){return g.pieces.some(shape=>shape!==null&&blocksFits(g.board,shape))}
function blocksClear(board){
 const rows=[],cols=[],removed=new Set();
 for(let r=0;r<BLOCKS_SIZE;r++)if(Array.from({length:BLOCKS_SIZE},(_,c)=>board[r*BLOCKS_SIZE+c]).every(Boolean))rows.push(r);
 for(let c=0;c<BLOCKS_SIZE;c++)if(Array.from({length:BLOCKS_SIZE},(_,r)=>board[r*BLOCKS_SIZE+c]).every(Boolean))cols.push(c);
 for(const r of rows)for(let c=0;c<BLOCKS_SIZE;c++)removed.add(r*BLOCKS_SIZE+c);
 for(const c of cols)for(let r=0;r<BLOCKS_SIZE;r++)removed.add(r*BLOCKS_SIZE+c);
 for(const i of removed)board[i]=0;
 return rows.length+cols.length;
}
function blocksDeal(random=Math.random){
 const pick=()=>Math.floor(random()*BLOCKS_SHAPES.length);
 return [pick(),pick(),pick()];
}
function blocksAnswer(g,index,random=Math.random){
 if(g.phase!=="quiz"||!g.question||!Number.isInteger(index)||index<0||index>=4||g.question.wrong.includes(index))return false;
 if(index!==g.question.correct){g.question.wrong.push(index);return false}
 g.answered++;g.gain=0;g.pieces=blocksDeal(random);g.selected=0;g.phase=blocksAnyFit(g)?"place":"over";return true;
}
function blocksPlace(g,index,row,col,pool,random=Math.random){
 if(g.phase!=="place"||!Number.isInteger(index)||index<0||index>2)return false;
 const shape=g.pieces[index];if(shape===null||!blocksCanPlace(g.board,shape,row,col))return false;
 for(const cell of blocksCells(shape,row,col))g.board[cell]=index+1;
 g.pieces[index]=null;
 const lines=blocksClear(g.board);g.gain=lines*BLOCKS_POINTS;g.score+=g.gain;g.lines+=lines;
 if(g.pieces.every(x=>x===null)){
  g.phase="quiz";g.selected=null;g.question=blocksQuestion(g,pool,random);
 }else{
  g.selected=g.pieces.findIndex(x=>x!==null&&blocksFits(g.board,x));if(g.selected<0){g.selected=null;g.phase="over"}
 }
 return true;
}
function blocksValidQuestion(q){return q&&typeof q.key==="string"&&typeof q.de==="string"&&typeof q.ru==="string"&&Array.isArray(q.options)&&q.options.length===4&&q.options.every(x=>typeof x==="string")&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4&&q.options[q.correct]===q.ru&&Array.isArray(q.wrong)&&q.wrong.every(x=>Number.isInteger(x)&&x>=0&&x<4&&x!==q.correct)}
function blocksValidGame(g){
 return g&&Array.isArray(g.board)&&g.board.length===BLOCKS_SIZE*BLOCKS_SIZE&&g.board.every(x=>Number.isInteger(x)&&x>=0&&x<=3)&&
 Number.isSafeInteger(g.score)&&g.score>=0&&Number.isSafeInteger(g.lines)&&g.lines>=0&&g.score===g.lines*BLOCKS_POINTS&&
 Number.isSafeInteger(g.answered)&&g.answered>=0&&Number.isSafeInteger(g.gain)&&g.gain>=0&&
 ["quiz","place","over"].includes(g.phase)&&Array.isArray(g.pieces)&&g.pieces.length===3&&g.pieces.every(x=>x===null||(Number.isInteger(x)&&x>=0&&x<BLOCKS_SHAPES.length))&&
 (g.selected===null||(Number.isInteger(g.selected)&&g.selected>=0&&g.selected<3&&g.pieces[g.selected]!==null))&&
 (g.question===null||blocksValidQuestion(g.question))&&Array.isArray(g.used)&&g.used.every(x=>typeof x==="string");
}
let blocksGame=null,blocksBest=0,blocksLoaded=false,blocksFocusCell=0;
function blocksLoad(){
 if(blocksLoaded)return;blocksLoaded=true;
 try{const data=JSON.parse(localStorage.getItem(BLOCKS_STORE)||"null");if(data){if(Number.isSafeInteger(data.best)&&data.best>=0)blocksBest=data.best;if(blocksValidGame(data.game))blocksGame=data.game}}catch{}
}
function blocksSave(){
 if(blocksGame)blocksBest=Math.max(blocksBest,blocksGame.score);
 try{localStorage.setItem(BLOCKS_STORE,JSON.stringify({best:blocksBest,game:blocksGame}))}catch{}
}
function blocksEnsure(pool){
 blocksLoad();
 if(!blocksEligible(pool).length)return;
 if(!blocksGame)blocksGame=blocksNewGame();
 const g=blocksGame;
 if(g.phase==="quiz"){
  const word=pool.find(w=>w.key===g.question?.key);
  const allMeanings=new Set(pool.map(w=>normalizedWord(w.ru)));
  if(!word||word.de!==g.question.de||word.ru!==g.question.ru||!g.question.options.every(ru=>allMeanings.has(normalizedWord(ru)))||g.question.options.some((ru,i)=>i!==g.question.correct&&word.meanings.includes(normalizedWord(ru)))){
   g.question=blocksQuestion(g,pool);blocksSave()
  }
 }
 if(g.phase==="place"&&!blocksAnyFit(g)){g.phase="over";g.selected=null;blocksSave()}
}
function blocksMini(shape,color){
 const cells=BLOCKS_SHAPES[shape],height=Math.max(...cells.map(x=>x[0]))+1,width=Math.max(...cells.map(x=>x[1]))+1,filled=new Set(cells.map(([r,c])=>r*width+c));
 return '<span class="blocks-mini" aria-hidden="true" style="--piece-width:'+width+';--piece-height:'+height+'">'+Array.from({length:width*height},(_,i)=>'<i '+(filled.has(i)?'class="blocks-mini-cell blocks-color-'+color+'" data-piece-row="'+Math.floor(i/width)+'" data-piece-col="'+i%width+'"':'')+'></i>').join("")+'</span>';
}
function blocksBoard(g){
 return '<div class="blocks-board" aria-label="Игровое поле 8 на 8">'+g.board.map((v,i)=>'<button type="button" class="blocks-cell'+(v?' blocks-color-'+v:'')+'" data-block-cell="'+i+'" tabindex="'+(i===blocksFocusCell?0:-1)+'" '+(g.phase!=="place"?'disabled':'')+' aria-label="Строка '+(Math.floor(i/BLOCKS_SIZE)+1)+', столбец '+(i%BLOCKS_SIZE+1)+(v?', занято':', свободно')+'"></button>').join("")+'</div>';
}
function blocksTray(g){
 return '<div class="blocks-tray" aria-label="Фигуры">'+g.pieces.map((shape,i)=>{
 if(shape===null)return '<div class="blocks-piece-slot blocks-placeholder" aria-hidden="true"></div>';
 const available=g.phase==="place",fits=available&&blocksFits(g.board,shape),selected=g.selected===i;
 return '<div class="blocks-piece-slot"><button type="button" class="blocks-piece'+(selected?' selected':'')+(!fits?' unavailable':'')+'" data-block-piece="'+i+'" '+(available?'':'disabled')+' aria-pressed="'+selected+'" aria-label="Фигура '+(i+1)+(fits?'':', нет свободного места')+'">'+blocksMini(shape,i+1)+'</button></div>'
 }).join("")+'</div>';
}
function blocksQuiz(g,pool){
 if(g.phase==="over")return '<div class="blocks-quiz"><div class="blocks-question"><span class="minor">Игра окончена</span><h3>Нет места для фигур</h3><div class="blocks-result"><strong>'+g.score+'</strong><span>очков · '+g.answered+' слов</span></div><button type="button" class="primary full" data-block-new>Играть ещё</button></div></div>';
 const q=g.question;if(!q)return '<div class="blocks-quiz"><p class="note">Нет доступных слов для следующего вопроса.</p></div>';
 if(g.phase==="place")return '<div class="blocks-quiz"><div class="blocks-question blocks-placement"><span class="blocks-correct">✓ Верно</span><h3>Размести фигуры</h3>'+blocksTray(g)+'<p class="note">Перетащи фигуру на поле или выбери её и клетку.</p></div></div>';
 return '<div class="blocks-quiz"><div class="blocks-question"><span class="minor">Выбери перевод</span><h3 lang="de">'+escapeAttr(q.de)+'</h3><div class="blocks-answers">'+q.options.map((answer,i)=>'<button type="button" data-block-answer="'+i+'" '+(q.wrong.includes(i)?'class="wrong" disabled':'')+'>'+escapeAttr(answer)+'</button>').join("")+'</div><p class="blocks-feedback" role="status">'+(q.wrong.length?'Попробуй ещё раз.':'')+'</p></div></div>';
}
function blocksAddLessonWord(n,de,ru){
 n=Number(n);de=String(de||"").trim();ru=String(ru||"").trim();
 if(!Number.isInteger(n)||n<1||n>32||!de||!ru||de.length>500||ru.length>300||!/[a-zäöüß]/i.test(de))return {status:"invalid"};
 const id="lesson-"+n,pair=canonicalPair(ru,de),list=extraList(id);
 if(list.some(x=>canonicalPair(x.ru,x.de)===pair))return {status:"duplicate"};
 (state.extraWords[id]||(state.extraWords[id]=[])).push({id:newId(),ru,de,done:false});
 const ok=save();
 return {status:ok?"added":"unsaved"};
}
function blocksAddDialog(){
 const current=Math.max(1,state.book.current);
 openDialog("Слово из учебника",'<form id="blocks-word-form"><label class="field">Урок<select name="lesson" required>'+LISTVIN_LESSONS.filter(l=>l.n>0).map(l=>'<option value="'+l.n+'" '+(l.n===current?'selected':'')+'>Урок '+l.n+' · '+escapeAttr(l.ru)+'</option>').join("")+'</select></label><label class="field">Немецкое слово<input name="de" lang="de" autocomplete="off" spellcheck="false" placeholder="С артиклем, если есть" maxlength="500" required></label><label class="field">Русский перевод<input name="ru" lang="ru" placeholder="Перевод" maxlength="300" required></label><button type="submit" class="primary full">Добавить в игру</button><p class="blocks-add-result note" id="blocks-add-result" role="status">Слово также появится в «Мои слова» выбранного урока.</p></form>');
 const form=$("#blocks-word-form");
 form.elements.de.focus();
 form.addEventListener("submit",e=>{
  e.preventDefault();
  const result=blocksAddLessonWord(form.elements.lesson.value,form.elements.de.value,form.elements.ru.value),message=$("#blocks-add-result");
  if(result.status==="invalid"){message.textContent="Введи немецкое слово и русский перевод.";return}
  if(result.status==="duplicate"){message.textContent="Это слово уже есть в выбранном уроке.";return}
  if(result.status==="unsaved"){message.textContent="Слово добавлено, но сохранить данные не удалось.";blocksRefresh();return}
  message.textContent="Добавлено · слов в игре: "+blocksWordPool().length;
  form.elements.de.value="";form.elements.ru.value="";form.elements.de.focus();
  blocksRefresh();
 });
}
function blocks(){
 const pool=blocksWordPool(),eligible=blocksEligible(pool);blocksEnsure(pool);
 const g=blocksGame;
 if(!eligible.length)return '<section class="blocks-empty"><div class="between"><h2>Блоки</h2><span class="minor">'+pool.length+' слов</span></div><p class="note">Отметь лексику в учебнике или добавь слова с переводом. Для игры нужны минимум 4 разных слова.</p><div class="blocks-empty-actions"><button class="primary" data-block-add>+ Слово из учебника</button><button class="text-button" data-section="book">К учебнику</button></div></section>';
 return '<section class="blocks-panel"><div class="blocks-header"><div><h2>Блоки</h2><div class="blocks-meta"><p class="minor">'+pool.length+' слов из учебника</p><button type="button" class="text-button blocks-add" data-block-add>+ Слово</button></div></div><div class="blocks-score"><div><span>Очки</span><strong>'+g.score+'</strong></div><div><span>Рекорд</span><strong>'+blocksBest+'</strong></div></div></div>'+
 '<div class="blocks-layout">'+blocksQuiz(g,pool)+'<div class="blocks-play"><div class="blocks-board-wrap">'+blocksBoard(g)+'</div><div class="blocks-under"><p class="minor" id="blocks-status" role="status">'+(g.gain?'+'+g.gain+' очков · ':'')+(g.phase==="quiz"?'Ответь, чтобы получить 3 фигуры.':g.phase==="over"?'Игра окончена.':'Осталось фигур: '+g.pieces.filter(x=>x!==null).length)+'</p><button class="text-button blocks-reset" type="button" data-block-new aria-label="Начать новую игру">Заново</button></div></div></div></section>';
}
function blocksRefresh(focus){
 if(view!=="blocks")return;
 const panel=document.querySelector('.workspace-content[data-view="blocks"]');if(!panel){render();return}
 panel.innerHTML=blocks();
 if(focus){const el=panel.querySelector(focus);el?.focus({preventScroll:true})}
}
function blocksSelect(index,refresh=true){
 const g=blocksGame;if(!g||g.phase!=="place"||g.pieces[index]==null)return false;
 g.selected=index;blocksSave();
 if(refresh)blocksRefresh('[data-block-piece="'+index+'"]');
 else document.querySelectorAll("[data-block-piece]").forEach(el=>{const yes=Number(el.dataset.blockPiece)===index;el.classList.toggle("selected",yes);el.setAttribute("aria-pressed",String(yes))});
 return true;
}
function blocksPreviewAt(r,c){
 document.querySelectorAll(".blocks-cell.preview,.blocks-cell.invalid-preview").forEach(el=>el.classList.remove("preview","invalid-preview"));
 const g=blocksGame;if(!g||g.phase!=="place"||g.selected===null||!Number.isInteger(r)||!Number.isInteger(c))return;
 const shape=g.pieces[g.selected],ok=blocksCanPlace(g.board,shape,r,c);
 for(const [y,x] of BLOCKS_SHAPES[shape]){
  const row=r+y,col=c+x;if(row<0||col<0||row>=BLOCKS_SIZE||col>=BLOCKS_SIZE)continue;
  document.querySelector('[data-block-cell="'+(row*BLOCKS_SIZE+col)+'"]')?.classList.add(ok?"preview":"invalid-preview");
 }
}
function blocksPreview(cell){if(!Number.isInteger(cell)){blocksPreviewAt(null,null);return}blocksPreviewAt(Math.floor(cell/BLOCKS_SIZE),cell%BLOCKS_SIZE)}
function blocksTryAt(row,col){
 const g=blocksGame;if(!g||g.phase!=="place"||g.selected===null)return false;
 if(!blocksPlace(g,g.selected,row,col,blocksWordPool())){
  const el=document.querySelector("#blocks-status");if(el)el.textContent="Здесь фигура не помещается.";blocksPreviewAt(row,col);return false
 }
 const i=Math.max(0,Math.min(BLOCKS_SIZE*BLOCKS_SIZE-1,row*BLOCKS_SIZE+col));
 blocksFocusCell=i;blocksSave();blocksRefresh(g.phase==="place"?'[data-block-cell="'+i+'"]':g.phase==="quiz"?"[data-block-answer]":"[data-block-new]");return true;
}
function blocksTryCell(i){return blocksTryAt(Math.floor(i/BLOCKS_SIZE),i%BLOCKS_SIZE)}
function blocksClick(d){
 if(Object.hasOwn(d,"blockAdd")){blocksAddDialog();return true}
 const g=blocksGame;
 if(Object.hasOwn(d,"blockNew")){
  if(g&&g.phase!=="over"&&(g.answered>0||g.score>0)&&!confirm("Начать новую игру? Текущий результат останется в рекорде."))return true;
  blocksGame=blocksNewGame();blocksGame.question=blocksQuestion(blocksGame,blocksWordPool());blocksFocusCell=0;blocksSave();blocksRefresh("[data-block-answer]");return true
 }
 if(Object.hasOwn(d,"blockAnswer")&&g){const index=Number(d.blockAnswer),wasCorrect=blocksAnswer(g,index);blocksSave();blocksRefresh(wasCorrect?(g.phase==="place"?"[data-block-piece]":"[data-block-new]"):'[data-block-answer]:not([disabled])');return true}
 if(Object.hasOwn(d,"blockPiece")){blocksSelect(Number(d.blockPiece),false);return true}
 if(Object.hasOwn(d,"blockCell")){blocksTryCell(Number(d.blockCell));return true}
 return false;
}
// Pointer-based drag; the grabbed occupied tile is retained when the preview
// expands to the actual board tile size. No native HTML drag image/card.
let blocksDrag=null,blocksSuppressClick=0;
function blocksBoardGeometry(){
 const first=document.querySelector('[data-block-cell="0"]'),right=document.querySelector('[data-block-cell="1"]'),bottom=document.querySelector('[data-block-cell="'+BLOCKS_SIZE+'"]');
 if(!first||!right||!bottom)return null;
 const a=first.getBoundingClientRect(),b=right.getBoundingClientRect(),d=bottom.getBoundingClientRect();
 const stepX=b.left-a.left,stepY=d.top-a.top;
 if(a.width<=0||a.height<=0||stepX<=0||stepY<=0)return null;
 return {x:a.left,y:a.top,w:a.width,h:a.height,stepX,stepY,right:a.left+(BLOCKS_SIZE-1)*stepX+a.width,bottom:a.top+(BLOCKS_SIZE-1)*stepY+a.height};
}
function blocksDragPosition(geo,grab,x,y){
 const left=x-grab.col*geo.stepX-grab.fx*geo.w,top=y-grab.row*geo.stepY-grab.fy*geo.h;
 const col=Math.round((left-geo.x)/geo.stepX),row=Math.round((top-geo.y)/geo.stepY);
 const inside=x>=geo.x&&x<=geo.right&&y>=geo.y&&y<=geo.bottom;
 return {left,top,row,col,inside,snapX:geo.x+col*geo.stepX,snapY:geo.y+row*geo.stepY};
}
function blocksMakeGhost(d,geo){
 const el=document.createElement("div");el.className="blocks-drag-ghost";el.setAttribute("aria-hidden","true");
 for(const [row,col] of BLOCKS_SHAPES[d.shape]){
  const tile=document.createElement("i");tile.className="blocks-drag-tile blocks-color-"+(d.index+1);
  Object.assign(tile.style,{left:col*geo.stepX+"px",top:row*geo.stepY+"px",width:geo.w+"px",height:geo.h+"px"});el.appendChild(tile)
 }
 document.body.appendChild(el);d.ghost=el;d.source.classList.add("dragging")
}
function blocksMoveGhost(d,x,y){
 const geo=blocksBoardGeometry();if(!geo)return null;
 if(!d.ghost)blocksMakeGhost(d,geo);
 const pos=blocksDragPosition(geo,d.grab,x,y);
 // Snap in the grid, retaining the same anchor for preview and final placement.
 const valid=pos.inside&&blocksCanPlace(blocksGame.board,d.shape,pos.row,pos.col);
 d.ghost.style.left=(pos.inside?pos.snapX:pos.left)+"px";d.ghost.style.top=(pos.inside?pos.snapY:pos.top)+"px";
 d.ghost.classList.toggle("invalid",pos.inside&&!valid);
 if(pos.inside)blocksPreviewAt(pos.row,pos.col);else blocksPreviewAt(null,null);
 return {...pos,valid};
}
function blocksStopDrag(){
 const d=blocksDrag;if(!d)return;
 blocksDrag=null;d.ghost?.remove();d.source.classList.remove("dragging");
 try{if(d.capture.hasPointerCapture(d.id))d.capture.releasePointerCapture(d.id)}catch{}
 blocksPreviewAt(null,null)
}
document.addEventListener("pointerdown",e=>{
 blocksSuppressClick=0;
 if(view!=="blocks"||blocksDrag||e.isPrimary===false||(e.pointerType==="mouse"&&e.button!==0))return;
 const tile=e.target.closest?.(".blocks-mini-cell"),source=tile?.closest("[data-block-piece]");
 if(!tile||!source||blocksGame?.phase!=="place")return;
 const index=Number(source.dataset.blockPiece),shape=blocksGame.pieces[index];
 if(shape===null||!blocksSelect(index,false))return;
 const rect=tile.getBoundingClientRect();if(!rect.width||!rect.height)return;
 const grab={row:Number(tile.dataset.pieceRow),col:Number(tile.dataset.pieceCol),fx:Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width)),fy:Math.max(0,Math.min(1,(e.clientY-rect.top)/rect.height))};
 blocksDrag={id:e.pointerId,index,shape,source,capture:tile,grab,startX:e.clientX,startY:e.clientY,ghost:null,moved:false};
 try{tile.setPointerCapture(e.pointerId)}catch{}
 e.preventDefault();
},{passive:false});
document.addEventListener("pointermove",e=>{
 const d=blocksDrag;if(!d||e.pointerId!==d.id)return;
 if(view!=="blocks"||!d.source.isConnected||blocksGame?.phase!=="place"||blocksGame.pieces[d.index]!==d.shape){blocksStopDrag();return}
 if(!d.moved&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<5)return;
 d.moved=true;e.preventDefault();blocksMoveGhost(d,e.clientX,e.clientY)
},{passive:false});
document.addEventListener("pointerup",e=>{
 const d=blocksDrag;if(!d||e.pointerId!==d.id)return;
 if(!d.moved&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>=5)d.moved=true;
 const pos=d.moved&&view==="blocks"&&d.source.isConnected&&blocksGame?.phase==="place"&&blocksGame.pieces[d.index]===d.shape?blocksMoveGhost(d,e.clientX,e.clientY):null;
 if(d.moved){blocksSuppressClick=Date.now()+350;e.preventDefault()}
 blocksStopDrag();
 if(pos?.valid){blocksTryAt(pos.row,pos.col)}
 else if(d.moved&&pos?.inside){const el=document.querySelector("#blocks-status");if(el)el.textContent="Здесь фигура не помещается."}
},{passive:false});
document.addEventListener("pointercancel",e=>{if(blocksDrag?.id===e.pointerId)blocksStopDrag()});
document.addEventListener("lostpointercapture",e=>{if(blocksDrag?.id===e.pointerId)blocksStopDrag()});
document.addEventListener("click",e=>{if(blocksSuppressClick>Date.now()&&e.detail!==0&&e.target.closest?.(".blocks-panel")){blocksSuppressClick=0;e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener("pointerover",e=>{if(blocksDrag||e.pointerType==="touch")return;const b=e.target.closest?.("[data-block-cell]");if(b)blocksPreview(Number(b.dataset.blockCell))});
document.addEventListener("pointerout",e=>{if(!blocksDrag&&e.target.closest?.(".blocks-board")&&!e.relatedTarget?.closest?.(".blocks-board"))blocksPreview(null)});
document.addEventListener("dragstart",e=>{if(e.target.closest?.(".blocks-piece"))e.preventDefault()});
window.addEventListener("resize",()=>blocksStopDrag());
document.addEventListener("visibilitychange",()=>{if(document.hidden)blocksStopDrag()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&blocksDrag){blocksStopDrag();return}const b=e.target.closest?.("[data-block-cell]");if(!b||view!=="blocks")return;const i=Number(b.dataset.blockCell),r=Math.floor(i/BLOCKS_SIZE),c=i%BLOCKS_SIZE,offset={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];if(!offset)return;e.preventDefault();const next=Math.max(0,Math.min(BLOCKS_SIZE-1,r+offset[0]))*BLOCKS_SIZE+Math.max(0,Math.min(BLOCKS_SIZE-1,c+offset[1]));b.tabIndex=-1;const cell=document.querySelector('[data-block-cell="'+next+'"]');if(cell){cell.tabIndex=0;blocksFocusCell=next;cell.focus();blocksPreview(next)}});
