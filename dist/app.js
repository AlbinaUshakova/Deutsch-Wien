"use strict";
const KEY="deutsch-wien-v1", TARGET=15000, DEADLINE="2027-05-31", labels=["Не изучала","Изучаю","Освоила"];
const $=s=>document.querySelector(s);
const app=$("#app"), modal=$("#modal");
let homeLevel="A1";
try{if(localStorage.getItem("deutsch-wien-level")==="A2")homeLevel="A2"}catch{}
let section="book", examType=0;
let view="book",group=homeLevel==="A2"?2:0,filter="all",query="",toastTimer;
function selectHomeLevel(level){if(!["A1","A2"].includes(level))return;homeLevel=level;group=(level==="A2"?2:0)+examType;filter="all";query="";try{localStorage.setItem("deutsch-wien-level",level)}catch{}}

const blank=()=>({version:1,topics:{},logs:[],vocab:{},translations:{},genders:{},sources:{},book:{current:0,lessons:{}},timer:null});
const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const dateFrom=s=>new Date(s+"T12:00:00");
const formatDate=s=>dateFrom(s).toLocaleDateString("ru-RU",{day:"numeric",month:"long"});
const calendarNumber=s=>Date.parse(s+"T00:00:00Z")/86400000;
const validDate=s=>typeof s==="string"&&/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(dateFrom(s))&&dateKey(dateFrom(s))===s;
const validKeys=new Set(GROUPS.flatMap((g,i)=>g.items.map((_,j)=>i+"-"+j)));
function validSourceKey(key){if(!/^\d+-\d+$/.test(key))return false;const [g,j]=key.split("-").map(Number);return !!VOCAB[g]?.[j]}
function sourceUrl(value){try{const url=new URL(value.trim());return ["https:","http:"].includes(url.protocol)?url.href:""}catch{return ""}}
function sourceField(id){const value=state.sources[id]||"",url=sourceUrl(value);return '<div class="source-row"><input class="source-input" data-source="'+id+'" type="url" inputmode="url" maxlength="2048" value="'+escapeAttr(value)+'" placeholder="Ссылка на источник" aria-label="Ссылка на источник"><a data-source-link="'+id+'" class="source-link" '+(url?'href="'+escapeAttr(url)+'"':'hidden')+' target="_blank" rel="noopener noreferrer" aria-label="Открыть источник">Открыть</a></div>'}
function validWordKey(key){if(!/^\d+-\d+-\d+-\d+$/.test(key))return false;const [g,j,a,b]=key.split("-").map(Number);return !!VOCAB[g]?.[j]?.[a]?.[b]}
function genderFromTranslation(value,key){const text=value.trim();if(!text||key.split("-")[2]==="2")return null;
 if(/(?:\bplural\b|\bpl\.?\s*\)|\[pl\.?\]|\(pl\.?\)|мн\.\s*ч)/i.test(text))return "-";
 const match=text.match(/^(der|die|das)\s+\S/i);return match?({der:"m",die:"f",das:"n"})[match[1].toLowerCase()]:null}
function wordGender(key){return genderFromTranslation(state.translations[key]||"",key)||state.genders[key]||GENDER_HINTS[key]||"-"}
const ARTICLES={m:"der",f:"die",n:"das"};
function articleText(key){if(key.split("-")[2]==="2"||/^(der|die|das)(?:\s|$)/i.test((state.translations[key]||"").trim()))return "";return ARTICLES[wordGender(key)]||""}
function escapeAttr(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c])}
function normalize(v){
 if(!v||v.version!==1||!v.topics||typeof v.topics!=="object"||!Array.isArray(v.logs))throw Error("Неверный формат файла");
 let topics={};for(const [k,s] of Object.entries(v.topics))if(validKeys.has(k)&&[1,2].includes(s))topics[k]=s;
 let ids=new Set();let logs=v.logs.map(l=>{if(!l||typeof l.id!=="string"||!/^[-a-zA-Z0-9_]+$/.test(l.id)||ids.has(l.id)||!validDate(l.date)||!["A1","A2"].includes(l.level)||!Number.isInteger(l.minutes)||l.minutes<1||l.minutes>1440)throw Error("Некорректная запись занятия");ids.add(l.id);return {id:l.id,date:l.date,level:l.level,minutes:l.minutes}});
 const vocab={};for(const [k,checked] of Object.entries(v.vocab||{})){const [g,j,a,b]=k.split("-").map(Number);if(checked===true&&VOCAB[g]?.[j]?.[a]?.[b])vocab[k]=true;}const translations={},genders={};
 for(const [k,value] of Object.entries(v.translations||{}))if(validWordKey(k)&&typeof value==="string"&&value.trim())translations[k]=value.slice(0,500);
 for(const [k,value] of Object.entries(v.genders||{}))if(validWordKey(k)&&["m","f","n","-"].includes(value))genders[k]=value;
 const sources={};for(const [k,value] of Object.entries(v.sources||{}))if(validSourceKey(k)&&typeof value==="string"&&value.trim())sources[k]=value.slice(0,2048);
 const book={current:0,lessons:{}};
 const current=v.book?.current;if(Number.isInteger(current)&&current>=0&&current<=32)book.current=current;
 for(const [key,raw] of Object.entries(v.book?.lessons||{})){if(!/^(?:[0-9]|[12][0-9]|3[0-2])$/.test(key)||!raw||typeof raw!=="object")continue;
 const item={done:{}};const tasks=bookTasks(Number(key));
 for(const task of tasks){if(raw.done&&typeof raw.done==="object"){if(raw.done[task.id]===true)item.done[task.id]=true;}
 else if(raw[task.group]===true)item.done[task.id]=true;}
 if(typeof raw.note==="string")item.note=raw.note.slice(0,4000);
 if(Number.isInteger(raw.page)&&raw.page>=1&&raw.page<=514)item.page=raw.page;
 book.lessons[key]=item;}
 const t=v.timer;const timer=t&&["A1","A2"].includes(t.level)&&Number.isFinite(t.elapsed)&&t.elapsed>=0&&(t.runningSince===null||Number.isFinite(t.runningSince))?{level:t.level,elapsed:t.elapsed,runningSince:t.runningSince}:null;
 return {version:1,topics,logs,vocab,translations,genders,sources,book,timer};
}
let state=blank(),storageOK=true;
try{const raw=localStorage.getItem(KEY);if(raw)state=normalize(JSON.parse(raw));}catch(e){storageOK=false;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;return true}catch(e){storageOK=false;notify("Не удалось сохранить. Сделай резервную копию.");return false}}
function notify(s){$("#toast").textContent=s;$("#toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("#toast").classList.remove("show"),3000)}
const sum=(logs=state.logs)=>logs.reduce((n,l)=>n+l.minutes,0);
const minutesFor=d=>sum(state.logs.filter(l=>l.date===d));
const hours=m=>new Intl.NumberFormat("ru-RU",{maximumFractionDigits:2}).format(m/60);
const time=m=>m<60?m+" мин":Math.floor(m/60)+" ч"+(m%60?" "+m%60+" мин":"");
const pct=(n,t)=>Math.round(n/t*100);
const bar=(n,t)=>'<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+t+'" aria-valuenow="'+Math.min(n,t)+'"><i style="width:'+Math.min(100,n/t*100)+'%"></i></div>';
// Textbook grammar cross-references; related vocabulary is not equivalent to mastery.
const GRAMMAR_LINKS={
"0-0":["0-0","2-3"],"0-1":["1-0","1-3"],"0-2":["1-1","5-1"],"0-3":["1-0","2-0"],"0-4":["1-0","2-0"],"0-5":["4-0"],"0-6":["3-0"],"0-7":["3-0"],"0-8":["3-1"],"0-9":["3-0"],"0-10":["5-0"],"0-11":["10-0"],"0-12":["7-0","8-0","10-2"],"0-13":["4-1"],"0-14":["1-2"],"0-16":["2-1"],"0-17":["9-0","10-1","15-0","16-1","22-0"],"0-18":["5-2"],"0-19":["14-0"],"0-20":["13-0"],"0-22":["11-0","12-0"],"0-23":["12-0","13-1","17-0"],"0-25":["18-0"],"0-26":["19-1"],"0-27":["1-4","2-2","15-1"],
"2-1":["3-0","5-0","10-0"],"2-2":["28-1","28-2"],"2-3":["19-0"],"2-4":["7-0","8-0","10-2"],"2-5":["20-0"],"2-6":["18-0","18-1","18-2"],"2-7":["18-0"],"2-9":["19-1"],"2-10":["25-0"],"2-11":["24-0"],"2-12":["17-0"],"2-13":["17-0","17-1"],"2-15":["28-0","29-0"],"2-16":["27-0","29-0"],"2-18":["23-0"],"2-19":["23-0"],"2-20":["27-1"],"2-21":["26-1"],"2-22":["26-2"],"2-26":["26-0"],"2-27":["32-0","32-3"],"2-28":["32-1"],"2-31":["16-0"]};
function bookEvidence(id){
 const [g]=id.split("-").map(Number);
 if(g%2===0)return (GRAMMAR_LINKS[id]||[]).map(key=>{const [n,i]=key.split("-").map(Number);return {n,id:"grammar-"+i}}).filter(t=>LISTVIN_LESSONS[t.n]?.grammar[Number(t.id.split("-")[1])]);
 return LISTVIN_LESSONS.filter(l=>l.topics.includes(id)).flatMap(l=>l.vocab.map((_,i)=>({n:l.n,id:"words-"+i})));
}
function topicState(id){return state.topics[id]||((Number(id.split("-")[0])%2===0&&bookEvidence(id).some(t=>taskDone(t.n,t.id)))?1:0)}
function referenceLabel(id){
 const tasks=bookEvidence(id);if(!tasks.length)return "";
 const done=tasks.filter(t=>taskDone(t.n,t.id)).length, lessons=[...new Set(tasks.map(t=>t.n))].join(", ");
 return '<small class="book-reference">Листвин · ур. '+lessons+(done?' · '+done+'/'+tasks.length+' пройдено':'')+'</small>';
}
function counts(i){let a=0,b=0;GROUPS[i].items.forEach((_,j)=>{const s=topicState(i+"-"+j);if(s===2)a++;if(s===1)b++});return {done:a,doing:b,total:GROUPS[i].items.length}}
function weekDates(){const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return Array.from({length:7},(_,i)=>{const x=new Date(d);x.setDate(d.getDate()+i);return dateKey(x)})}
function weekStrip(){return '<div class="week">'+weekDates().map((d,i)=>{let n=minutesFor(d);return '<div class="'+(d===dateKey()?'today ':'')+(n>=150?'complete ':'')+(i===6?'rest':'')+'">'+["Пн","Вт","Ср","Чт","Пт","Сб","Вс"][i]+'<b title="'+time(n)+'">'+(n>=150?'✓':n?n:i===6?'—':'·')+'</b></div>'}).join("")+'</div>'}
function tile(i){let c=counts(i);return '<button class="tile" data-group="'+i+'"><h3>'+GROUPS[i].type+'</h3><span class="percent">'+pct(c.done,c.total)+'%</span>'+bar(c.done,c.total)+'<div class="minor">'+c.done+' из '+c.total+' тем'+(c.doing?' · '+c.doing+' в работе':'')+'</div></button>'}
function circleFill(minutes,index){return Math.max(0,Math.min(60,minutes-index*60))}
function hourCircles(level){
 const target=level==="A1"?100:150, total=sum(state.logs.filter(l=>l.level===level)),today=minutesFor(dateKey()),rest=new Date().getDay()===0;
 const circles=Array.from({length:target},(_,i)=>{const filled=circleFill(total,i);return '<span class="hour-dot'+(filled===60?' full-dot':'')+'" style="--fill:'+filled*6+'deg" data-filled="'+filled+'" aria-hidden="true"></span>'}).join("");
 return '<section class="hour-card" aria-label="Учебные часы '+level+'"><div class="hours-label">Цель уровня '+level+'</div><div class="hours-summary"><div class="hours-total">'+hours(total)+' <small>/ '+target+' ч</small></div><span class="minor">Осталось '+time(Math.max(0,target*60-total))+'</span></div><div class="today-line"><span>Сегодня</span><strong>'+hours(today)+' / '+(rest?'0':'2,5')+' ч</strong></div><div class="daily-mini">'+bar(today,rest?1:150)+'</div><div class="hour-toolbar" aria-label="Добавить минуты '+level+'">'+[15,30,45,60].map(n=>'<button class="hour-quick" data-hour-level="'+level+'" data-hour-min="'+n+'" aria-label="Добавить '+n+' минут '+level+'"><span class="mini-dot" style="--fill:'+n*6+'deg" aria-hidden="true"></span><span>+'+n+' мин</span></button>').join("")+'</div><button class="hour-grid" data-circle-level="'+level+'" aria-label="'+level+': '+time(total)+' из '+target+' часов. Добавить занятие">'+circles+'</button><p class="hour-hint">1 кружок = 1 час</p></section>';
}
function addHourMark(level,minutes){
 if(!["A1","A2"].includes(level)||![15,30,45,60].includes(minutes))return;
 state.logs.push({id:crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2),date:dateKey(),level,minutes});
 const ok=save();if(modal.open)modal.close();render();if(ok)notify(level+" · +"+minutes+" мин");
}
function openHourMark(level){
 openDialog("Добавить время · "+level,'<p class="note">Выбери, сколько времени ты занималась сегодня.</p><div class="hour-choices">'+[15,30,45,60].map((n,i)=>'<button class="hour-choice" data-hour-level="'+level+'" data-hour-min="'+n+'"><span class="mini-dot" style="--fill:'+n*6+'deg" aria-hidden="true"></span><span>'+["¼ часа","½ часа","¾ часа","1 час"][i]+'<small>'+n+' мин</small></span></button>').join("")+'</div><p class="note">Время автоматически появится в журнале занятий.</p>');
}
function levelControls(){
 return '<div class="level-controls">'+((section==="book"||view==="progress")?"":'<div class="level-tabs" aria-label="Уровень обучения">'+["A1","A2"].map((l,i)=>'<button class="'+(homeLevel===l?'active':'')+'" data-home-level="'+l+'" aria-pressed="'+(homeLevel===l)+'"><span>'+l+'</span>'+(section==="hours"?'<small>'+(i===0?'100':'150')+' ч</small>':'')+'</button>').join("")+'</div>')+'<div class="section-tabs" aria-label="Раздел">'+[["book","Учебник"],["hours","Часы"],["exam","К экзамену"]].map(([k,l])=>'<button data-section="'+k+'" class="'+(view!=="progress"&&section===k?'active':'')+'" aria-pressed="'+(view!=="progress"&&section===k)+'">'+l+'</button>').join("")+'</div></div>';
}
function home(){return hourCircles(homeLevel)}
function timerMs(now=Date.now()){const t=state.timer;return t?Math.max(0,t.elapsed+(t.runningSince===null?0:Math.max(0,now-t.runningSince))):0}
function timerText(){const sec=Math.floor(timerMs()/1000);return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,"0")).join(":")}
function timerPanel(){const t=state.timer;return '<section class="study-timer" aria-label="Таймер занятия"><div class="timer-display"><span class="timer-value" id="timer-value">'+timerText()+'</span>'+(t?'<small>'+t.level+'</small>':'<select id="timer-level" aria-label="Уровень занятия"><option '+(homeLevel==="A1"?"selected":"")+'>A1</option><option '+(homeLevel==="A2"?"selected":"")+'>A2</option></select>')+'</div><div class="timer-actions">'+(!t?'<button data-timer="start" class="timer-start">Старт</button>':(t.runningSince===null?'<button data-timer="resume">Продолжить</button>':'<button data-timer="pause">Пауза</button>')+'<button data-timer="finish" class="timer-start">Финиш</button>')+'</div></section>'}
function timerAction(action){
 const t=state.timer;
 if(action==="start"&&!t){const level=$("#timer-level")?.value||homeLevel;state.timer={level,elapsed:0,runningSince:Date.now()};}
 else if(action==="pause"&&t&&t.runningSince!==null){t.elapsed=timerMs();t.runningSince=null;}
 else if(action==="resume"&&t&&t.runningSince===null)t.runningSince=Date.now();
 else if(action==="finish"&&t){const minutes=Math.min(1440,Math.round(timerMs()/60000));if(minutes>0){state.logs.push({id:crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2),date:dateKey(),level:t.level,minutes});}state.timer=null;const ok=save();render();if(ok)notify(minutes?t.level+" · +"+minutes+" мин":"Менее 30 секунд — время не записано");return;}
 else return;
 save();render();
}

const BOOK_PDF="https://distance-skfat.ru/wp-content/uploads/2020/11/D_Listvin_-_2015_-_Polny_kurs_nemetskogo_yazyka-1.pdf";
const BOOK_AUDIO="https://www.listvin.ru/full_course_audio";

function bookTasks(n){
 const lesson=LISTVIN_LESSONS[n];if(!lesson)return [];
 const all=[];
 for(const [group,rows] of [["grammar",lesson.grammar],["words",lesson.vocab],["reading",lesson.reading]])rows.forEach(([page,label],i)=>all.push({id:group+"-"+i,group,page,label}));
 lesson.exercises.forEach(([page,num,stage],i)=>all.push({id:"exercise-"+i,group:"practice",page,label:"№ "+num,stage}));
 if(lesson.audio)all.push({id:"audio-0",group:"audio",label:"Аудиозапись урока"});
 const byId=new Map(all.map(t=>[t.id,t]));return [...lesson.order.map(id=>byId.get(id)).filter(Boolean),...all.filter(t=>!lesson.order.includes(t.id))];
}
function taskDone(n,id){return state.book.lessons[n]?.done?.[id]===true}
function lessonComplete(n){const tasks=bookTasks(n);return tasks.length>0&&tasks.every(t=>taskDone(n,t.id))}
const openedBookGroups=new Set(),seenBookGroups=new Set();
function pageLink(p,caption){return '<a class="book-page-link" href="'+BOOK_PDF+'#page='+p+'" target="_blank" rel="noopener noreferrer" aria-label="Открыть страницу '+(p-1)+'">'+(caption||"с. "+(p-1))+' ↗</a>'}
function bookCheck(n,t){return '<div class="book-task"><label class="book-check"><input type="checkbox" data-book-task="'+t.id+'" '+(taskDone(n,t.id)?"checked":"")+'><span>'+escapeAttr(t.label)+'</span></label>'+(t.page?pageLink(t.page):'<a class="book-page-link" href="'+BOOK_AUDIO+'" target="_blank" rel="noopener noreferrer">Слушать ↗</a>')+'</div>'}
function bookGroup(n,key,label,tasks,defaultOpen=false){
 if(!tasks.length)return "";
 const count=tasks.filter(t=>taskDone(n,t.id)).length,pages=tasks.map(t=>t.page).filter(Boolean);
 const range=pages.length?'с. '+(pages[0]-1)+(pages.at(-1)!==pages[0]?'–'+(pages.at(-1)-1):''):"";
 const open=seenBookGroups.has(key)?openedBookGroups.has(key):defaultOpen;
 return '<details class="book-group" data-book-group="'+key+'" '+(open?"open":"")+'><summary><span>'+label+(range?'<small class="book-range"> '+range+'</small>':'')+'</span><small>'+count+'/'+tasks.length+'</small></summary><div class="book-group-content">'+tasks.map(t=>bookCheck(n,t)).join("")+'</div></details>';
}
function bookSequence(n,tasks){
 const chunks=[];
 const type=t=>t.group==="words"?(t.label==="Лексика урока"||t.label==="Слова к текстам"?"words":"text-words"):t.group==="practice"?(t.stage==="practice"?"practice":"text-practice"):t.group;
 const titles={grammar:"Грамматика",words:"Лексика", "text-words":"Слова к тексту / диалогу",practice:"Упражнения",reading:"Текст / диалог","text-practice":"Задания к тексту / диалогу",audio:"Аудирование"};
 for(const t of tasks){const k=type(t),prev=chunks.at(-1);if(prev?.type===k)prev.tasks.push(t);else chunks.push({type:k,tasks:[t]})}
 const next=chunks.findIndex(c=>c.tasks.some(t=>!taskDone(n,t.id)));
 return chunks.map((c,i)=>bookGroup(n,n+"-"+c.tasks[0].id,titles[c.type],c.tasks,i===(next<0?0:next))).join("");
}
function book(){
 const n=state.book.current,meta=LISTVIN_LESSONS[n],tasks=bookTasks(n);
 const complete=LISTVIN_LESSONS.slice(1).filter(x=>lessonComplete(x.n)).length,totalDone=tasks.filter(t=>taskDone(n,t.id)).length;
 const page=meta.start;
 const links=meta.topics.map(id=>{const [g,j]=id.split("-").map(Number),c=vocabCount(g,j);return '<button class="book-topic" data-vocab="'+id+'"><span>'+escapeAttr(GROUPS[g].items[j])+'</span><small>'+GROUPS[g].level+' · '+c.done+'/'+c.total+' ›</small></button>'}).join("");
 const groups=bookSequence(n,tasks);
 return '<section class="book-panel"><div class="between"><h2>Листвин</h2><span class="minor">'+complete+' / 32 уроков</span></div>'+bar(complete,32)+
 '<div class="book-select-row"><button class="book-arrow" data-lesson="'+(n-1)+'" aria-label="Предыдущий урок" '+(n===0?"disabled":"")+'>‹</button><select id="lesson-select" aria-label="Выбрать урок">'+LISTVIN_LESSONS.map(i=>'<option value="'+i.n+'" '+(i.n===n?"selected":"")+'>'+(lessonComplete(i.n)?"✓ ":"")+'Lektion '+i.n+' · '+escapeAttr(i.de)+'</option>').join("")+'</select><button class="book-arrow" data-lesson="'+(n+1)+'" aria-label="Следующий урок" '+(n===32?"disabled":"")+'>›</button></div>'+
 '<div class="book-heading"><h3>'+escapeAttr(meta.ru)+'</h3><span class="minor">с. '+(meta.start-1)+'–'+(meta.end-1)+' · '+totalDone+'/'+tasks.length+'</span></div>'+
 '<div class="book-resources"><a class="book-pdf" href="'+BOOK_PDF+'#page='+page+'" target="_blank" rel="noopener noreferrer">Открыть урок ↗</a>'+(meta.keys?pageLink(meta.keys,"Ключи"):"")+'</div>'+
 groups+
 (links?'<details class="book-group" data-book-group="links" '+(openedBookGroups.has("links")?"open":"")+'><summary><span>Словарь по темам</span></summary><div class="book-group-content">'+links+'</div></details>':'')+
 '</section>';
}
function selectLesson(n){if(!Number.isInteger(n)||n<0||n>32)return;state.book.current=n;save();render();if(window.matchMedia?.("(min-width: 900px)").matches)window.scrollTo(0,0);}
function currentLesson(){const l=state.book.lessons[state.book.current]||(state.book.lessons[state.book.current]={done:{}});l.done||(l.done={});return l;}
function rememberBookGroups(){document.querySelectorAll("details[data-book-group]").forEach(el=>{seenBookGroups.add(el.dataset.bookGroup);if(el.open)openedBookGroups.add(el.dataset.bookGroup);else openedBookGroups.delete(el.dataset.bookGroup)})}
function vocabCount(g,j){const list=VOCAB[g]?.[j]||[];let done=0,total=0;list.forEach((a,i)=>a.forEach((_,k)=>{total++;if(state.vocab[g+"-"+j+"-"+i+"-"+k])done++}));return {done,total}}
function topicBody(){let g=GROUPS[group];let rows=g.items.map((t,j)=>({t,j,s:topicState(group+"-"+j)})).filter(o=>(filter==="all"||String(o.s)===filter)&&o.t.toLocaleLowerCase("ru").includes(query.toLocaleLowerCase("ru")));return rows.length?rows.map(o=>{
 const id=group+"-"+o.j, mark='<span class="mark">'+["","·","✓"][o.s]+'</span>', title='<span class="topic-title">'+escapeAttr(o.t)+referenceLabel(id)+'</span>';
 if(!VOCAB[group])return '<button class="topic" data-topic="'+id+'" data-state="'+o.s+'" aria-label="'+o.t+' — '+labels[o.s]+'. Изменить статус">'+mark+title+'</button>';
 const c=vocabCount(group,o.j);
 return '<div class="vocab-row"><button class="topic vocab-status" data-topic="'+id+'" data-state="'+o.s+'" aria-label="'+o.t+' — '+labels[o.s]+'. Изменить статус">'+mark+'</button><button class="vocab-open" data-vocab="'+id+'">'+title+'<span class="vocab-count">'+c.done+'/'+c.total+' <span aria-hidden="true">›</span></span></button></div>';
 }).join(""):'<p class="empty">Нет тем по этому фильтру.</p>'}
function openVocab(id){const [g,j]=id.split("-").map(Number),list=VOCAB[g]?.[j];if(!list)return;const c=vocabCount(g,j);
 openDialog(GROUPS[g].items[j],'<div class="vocab-summary"><span id="vocab-progress">'+c.done+' / '+c.total+' изучено</span></div>'+sourceField(id)+list.map((a,i)=>'<section class="vocab-section"><h3>'+["Слова","Словосочетания","Разговорные фразы"][i]+'</h3>'+a.map((word,k)=>{const key=id+"-"+i+"-"+k,gender=wordGender(key),article=articleText(key);return '<div class="vocab-entry" data-entry="'+key+'" data-gender="'+gender+'"><label class="vocab-item"><input type="checkbox" data-word="'+key+'" '+(state.vocab[key]?"checked":"")+'><span>'+escapeAttr(word)+'</span></label><div class="translation-row"><span class="article-prefix" data-article="'+key+'" '+(article?"":"hidden")+'>'+article+'</span><input class="translation-input" type="text" data-translation="'+key+'" value="'+escapeAttr(state.translations[key]||"")+'" placeholder="Перевод" aria-label="Перевод: '+escapeAttr(word)+'" lang="de" autocomplete="off" spellcheck="false" maxlength="500"></div></div>'}).join("")+'</section>').join(""));
}
function refreshWordColor(key){const entry=document.querySelector('[data-entry="'+key+'"]');if(entry){entry.dataset.gender=wordGender(key);const prefix=entry.querySelector("[data-article]");if(prefix){prefix.textContent=articleText(key);prefix.hidden=!prefix.textContent}}}
function topics(){const c=counts(group);return '<div class="exam-tabs" aria-label="Темы к экзамену">'+["Грамматика","Лексика"].map((name,i)=>'<button data-exam-type="'+i+'" aria-pressed="'+(examType===i)+'" class="'+(examType===i?"active":"")+'">'+name+'</button>').join("")+'</div><section class="topics-panel"><div class="between"><strong id="topic-count">'+c.done+' / '+c.total+' освоено</strong><span id="topic-doing" class="minor">'+c.doing+' изучаю</span></div><div id="topic-bar">'+bar(c.done,c.total)+'</div><input class="search" id="search" placeholder="Найти тему" aria-label="Найти тему"><div class="filters" aria-label="Фильтр">'+["Все","Не изучала","Изучаю","Освоила"].map((s,i)=>'<button data-filter="'+(i===0?'all':i-1)+'" class="'+(filter===(i===0?'all':String(i-1))?'active':'')+'">'+s+'</button>').join("")+'</div><p class="topic-hint">'+(VOCAB[group]?'Отмечай только выученные слова.':'Нажми на тему, чтобы сменить статус.')+'</p><div id="topic-list" class="topic-list">'+topicBody()+'</div></section>'}
function progress(){let dates=weekDates(),weekly=dates.reduce((n,d)=>n+minutesFor(d),0),done=GROUPS.reduce((n,_,i)=>n+counts(i).done,0);return '<div class="between journal-heading"><h1>Журнал</h1><button class="text-button" data-nav="home">К учёбе</button></div><section class="stats-card"><div class="between"><strong>Всего '+hours(sum())+' / 250 ч</strong><span class="minor">31 мая 2027</span></div>'+bar(sum(),TARGET)+'<div class="minor">До подачи: '+Math.max(0,calendarNumber(DEADLINE)-calendarNumber(dateKey()))+' дн.</div></section><section class="stats-card"><div class="between"><h2>Освоено тем</h2><strong>'+done+' / 133</strong></div>'+bar(done,133)+[0,1,2,3].map(i=>{let c=counts(i);return '<div class="statline"><span>'+GROUPS[i].level+' · '+GROUPS[i].type+'</span><strong>'+c.done+' / '+c.total+'</strong></div>'}).join("")+'</section><section class="stats-card"><div class="between"><h2>Эта неделя</h2><strong>'+time(weekly)+' / 15 ч</strong></div>'+bar(weekly,900)+'<div class="chart">'+dates.map((d,i)=>'<div class="column"><small>'+minutesFor(d)+'</small><i style="height:'+Math.min(76,minutesFor(d)/Math.max(150,...dates.map(minutesFor))*76)+'px"></i><small>'+["Пн","Вт","Ср","Чт","Пт","Сб","Вс"][i]+'</small></div>').join("")+'</div></section><section class="stats-card"><h2>Учебные часы</h2>'+["A1","A2"].map((l,i)=>{let n=sum(state.logs.filter(x=>x.level===l));return '<div class="between"><strong>'+l+'</strong><span>'+hours(n)+' / '+(i?150:100)+' ч</span></div>'+bar(n,i?9000:6000)}).join("")+'</section><div class="between history-title"><h2>Журнал занятий</h2><button class="primary" data-log>+ Занятие</button></div><section class="stats-card">'+(state.logs.length?[...state.logs].sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id)).map(l=>'<div class="statline"><div><strong>'+formatDate(l.date)+'</strong><div class="minor">'+l.level+' · '+time(l.minutes)+'</div></div><button class="log-edit" data-edit="'+l.id+'">Изменить</button></div>').join(""):'<p class="minor">Пока нет записей.</p>')+'</section>'}
function desktopLessons(){
 if(view!=="book")return "";
 return '<div role="navigation" class="desktop-lessons" aria-label="Уроки учебника"><div class="lesson-list-title">Уроки</div><div class="lesson-list" id="desktop-lesson-list">'+LISTVIN_LESSONS.map(l=>{const current=l.n===state.book.current,done=lessonComplete(l.n);return '<button class="lesson-list-item'+(current?' current':'')+'" data-lesson="'+l.n+'" '+(current?'aria-current="page"':'')+'><span class="lesson-number">'+String(l.n).padStart(2,"0")+'</span><span class="lesson-title">'+escapeAttr(l.ru)+'</span>'+(done?'<span class="lesson-done" aria-label="Пройден">✓</span>':'')+'</button>'}).join("")+'</div></div>';
}
function render(){
 if(view==="book"&&app.querySelector("details[data-book-group]"))rememberBookGroups();
 const previousList=$("#desktop-lesson-list"),previousScroll=previousList?.scrollTop;
 app.innerHTML='<aside class="workspace-rail">'+timerPanel()+levelControls()+desktopLessons()+'</aside><div class="workspace-content" data-view="'+view+'">'+(storageOK?'':'<p class="note danger">Локальное хранилище недоступно. Сделай резервную копию.</p>')+({home,book,topics,progress}[view]())+'</div>';
 if(view==="topics")$("#search").value=query;
 const list=$("#desktop-lesson-list"),active=list?.querySelector(".current");if(list&&active&&list.clientHeight){if(previousScroll!==undefined)list.scrollTop=previousScroll;const y=active.offsetTop;if(y<list.scrollTop)list.scrollTop=y;else if(y+active.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=y+active.offsetHeight-list.clientHeight;}
}
function navigate(v){if(v==="home"){section="book";v="book"}view=v;render();window.scrollTo(0,0)}
function refreshTopics(){const c=counts(group);$("#topic-count").textContent=c.done+" / "+c.total+" освоено";$("#topic-doing").textContent=c.doing+" изучаю";$("#topic-bar").innerHTML=bar(c.done,c.total);$("#topic-list").innerHTML=topicBody()}
function openDialog(title,html){$("#dialog-title").textContent=title;$("#dialog-body").innerHTML=html;modal.showModal()}
function openLog(id){const l=state.logs.find(x=>x.id===id);const slots=[15,30,45,60];if(l&&!slots.includes(l.minutes))slots.push(l.minutes);openDialog(l?"Изменить занятие":"Добавить занятие",'<form id="log-form"><label class="field">Дата<input type="date" name="date" required max="'+dateKey()+'" value="'+(l?l.date:dateKey())+'"></label><label class="field">Уровень<select name="level"><option>A1</option><option '+((l?l.level:view==="home"?homeLevel:sum(state.logs.filter(x=>x.level==="A1"))>=6000?"A2":"A1")==="A2"?"selected":"")+'>A2</option></select></label><label class="field">Минуты<select name="minutes">'+slots.map(n=>'<option value="'+n+'" '+(n===(l?l.minutes:15)?'selected':'')+'>'+n+' мин</option>').join("")+'</select></label><button class="primary full" type="submit">Сохранить</button>'+(l?'<button class="secondary full danger" type="button" data-delete="'+l.id+'">Удалить занятие</button>':"")+'</form>');$("#log-form").addEventListener("submit",e=>{e.preventDefault();let f=new FormData(e.target),entry={id:l?l.id:(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)),date:String(f.get("date")),level:String(f.get("level")),minutes:Number(f.get("minutes"))};if(!validDate(entry.date)||entry.date>dateKey()||!slots.includes(entry.minutes))return;state.logs=l?state.logs.map(x=>x.id===l.id?entry:x):[...state.logs,entry];const ok=save();modal.close();render();if(ok)notify("Занятие сохранено")})}
function settings(){openDialog("Настройки",'<h3>Учебные материалы</h3><div class="links study-links"><a href="https://distance-skfat.ru/wp-content/uploads/2020/11/D_Listvin_-_2015_-_Polny_kurs_nemetskogo_yazyka-1.pdf" target="_blank" rel="noopener noreferrer">Учебник Листвина · PDF</a><a href="https://www.listvin.ru/full_course_audio" target="_blank" rel="noopener noreferrer">Аудио Листвина</a><a href="https://ru.pons.com/перевод/русский-немецкий" target="_blank" rel="noopener noreferrer">Словарь PONS</a><a href="https://www.youtube.com/watch?v=4-eDoThe6qo" target="_blank" rel="noopener noreferrer">Nicos Weg · A1</a><a href="https://www.youtube.com/watch?v=Lg5P2w_Ro1c" target="_blank" rel="noopener noreferrer">Nicos Weg · A2</a><a href="https://www.goethe.de/de/spr/prf/ueb/pa1.html" target="_blank" rel="noopener">Goethe · пробный экзамен A1</a><a href="https://www.goethe.de/de/spr/prf/ueb/pa2.html" target="_blank" rel="noopener">Goethe · пробный экзамен A2</a></div><h3 style="margin-top:20px">Установка на iPhone</h3><p class="note">Safari → Поделиться → На экран «Домой».</p><p class="note" id="offline-state">Проверяю готовность офлайн-режима…</p><h3 style="margin-top:20px">Данные</h3><p class="note">Прогресс хранится на устройстве. Сохраняй резервную копию.</p><button class="secondary full" id="export">Скачать резервную копию</button><button class="secondary full" id="import">Восстановить из копии</button><input type="file" id="file" accept=".json,application/json" hidden>');$("#offline-state").textContent=navigator.serviceWorker?.controller?"Офлайн-режим готов.":"Офлайн-режим ещё не подтверждён. Открой приложение онлайн и обнови страницу.";$("#export").onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="Deutsch-Wien-"+dateKey()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};$("#import").onclick=()=>$("#file").click();$("#file").onchange=async e=>{try{let file=e.target.files[0];if(!file)return;let newState=normalize(JSON.parse(await file.text()));if(!confirm("Заменить текущий прогресс данными из резервной копии?"))return;state=newState;let ok=save();modal.close();render();if(ok)notify("Прогресс восстановлен")}catch(e){notify("Не удалось прочитать резервную копию")}}}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.homeLevel){selectHomeLevel(d.homeLevel);render();document.querySelector('[data-home-level="'+homeLevel+'"]').focus({preventScroll:true});return}if(d.timer){timerAction(d.timer);return}if(d.examType!==undefined){examType=Number(d.examType);group=(homeLevel==="A2"?2:0)+examType;filter="all";query="";render();return}if(d.section){section=d.section;group=(homeLevel==="A2"?2:0)+examType;filter="all";query="";view=section==="book"?"book":section==="hours"?"home":"topics";render();if(window.matchMedia?.("(min-width: 900px)").matches)window.scrollTo(0,0);document.querySelector('[data-section="'+section+'"]').focus({preventScroll:true});return}if(d.lesson!==undefined){rememberBookGroups();selectLesson(Number(d.lesson));return}if(d.circleLevel){openHourMark(d.circleLevel);return}if(d.hourLevel){addHourMark(d.hourLevel,Number(d.hourMin));return}if(d.nav){navigate(d.nav);return}if(d.group!==undefined){group=Number(d.group);filter="all";query="";navigate("topics");return}if(d.level!==undefined||d.type!==undefined){group=d.level!==undefined?Number(d.level)*2+group%2:Math.floor(group/2)*2+Number(d.type);filter="all";query="";render();return}if(d.filter!==undefined){filter=d.filter;render();return}if(d.vocab){openVocab(d.vocab);return}if(d.topic){let cur=topicState(d.topic),next=(cur+1)%3;if(next)state.topics[d.topic]=next;else delete state.topics[d.topic];save();refreshTopics();const nextButton=document.querySelector('[data-topic="'+d.topic+'"]');if(nextButton)nextButton.focus({preventScroll:true});return}if("log" in d){openLog();return}if(d.edit){openLog(d.edit);return}if(d.delete){if(confirm("Удалить это занятие?")){state.logs=state.logs.filter(l=>l.id!==d.delete);save();modal.close();render()}return}if(b.id==="settings")settings()});
document.addEventListener("change",e=>{
 if(e.target.id==="lesson-select"){rememberBookGroups();selectLesson(Number(e.target.value));return}
 const task=e.target.dataset.bookTask;if(task&&bookTasks(state.book.current).some(t=>t.id===task)){rememberBookGroups();const l=currentLesson();if(e.target.checked)l.done[task]=true;else delete l.done[task];save();render();document.querySelector('[data-book-task="'+task+'"]')?.focus({preventScroll:true});return}


 const key=e.target.dataset.word;if(!key)return;if(e.target.checked)state.vocab[key]=true;else delete state.vocab[key];save();const [g,j]=key.split("-").map(Number),c=vocabCount(g,j);$("#vocab-progress").textContent=c.done+" / "+c.total+" изучено";if(view==="topics")refreshTopics()});
document.addEventListener("input",e=>{if(e.target.id==="book-note"){currentLesson().note=e.target.value.slice(0,4000);save();return}const source=e.target.dataset.source;if(source&&validSourceKey(source)){const value=e.target.value.slice(0,2048);if(value.trim())state.sources[source]=value;else delete state.sources[source];const link=document.querySelector('[data-source-link="'+source+'"]'),url=sourceUrl(value);if(link){link.hidden=!url;if(url)link.href=url;else link.removeAttribute("href")}save();return}const key=e.target.dataset.translation;if(key&&validWordKey(key)){const value=e.target.value.slice(0,500);if(value.trim())state.translations[key]=value;else delete state.translations[key];refreshWordColor(key);save();return}if(e.target.id==="search"){query=e.target.value;$("#topic-list").innerHTML=topicBody()}});
modal.addEventListener("close",()=>{if(view==="book")render()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!modal.open)render()});
window.addEventListener("storage",e=>{if(e.key===KEY){try{state=e.newValue?normalize(JSON.parse(e.newValue)):blank();render()}catch{}}});
render();
setInterval(()=>{const el=$("#timer-value");if(el)el.textContent=timerText()},1000);
if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(()=>console.warn("Offline setup unavailable"));
