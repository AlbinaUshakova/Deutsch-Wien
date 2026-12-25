"use strict";
const KEY="deutsch-wien-v1", TARGET=15000, DEADLINE="2027-05-31", labels=["Не изучала","Изучаю","Освоила"];
const $=s=>document.querySelector(s);
const app=$("#app"), modal=$("#modal");
let homeLevel="A1";
try{if(localStorage.getItem("deutsch-wien-level")==="A2")homeLevel="A2"}catch{}
let section="book", examType=0, journalOpen=false, lastTimerLog=null,timerLevel=null;
let view="book",group=homeLevel==="A2"?2:0,filter="all",query="",toastTimer;
function selectHomeLevel(level){if(!["A1","A2"].includes(level))return;homeLevel=level;group=(level==="A2"?2:0)+Math.min(examType,1);filter="all";query="";try{localStorage.setItem("deutsch-wien-level",level)}catch{}}

// Personal admission plan; dates are planning targets, not verified university deadlines.
const ADMISSION_PLAN=[
 ["documents","Январь — февраль","Документы, апостили, переводы","2027-02-28"],
 ["a1","28 февраля","Завершить A1","2027-02-28"],
 ["a2","30 апреля","Завершить A2","2027-04-30"],
 ["exam","1–15 мая","Сдать экзамен A2","2027-05-15"],
 ["certificate","До 31 мая","Получить сертификат","2027-05-31"],
 ["uni-wien","31 мая — 28 июня","Подача в Universität Wien","2027-06-28",true],
 ["tu-wien","До 15 июля","Подача в TU Wien","2027-07-15",true],
 ["decision","Июнь — август","Решение университета, два ВНЖ","2027-08-31"],
 ["move","Август — сентябрь","Жильё, страховка, переезд","2027-09-30"],
 ["start","1 октября","Начало учёбы","2027-10-01"]
];
function admissionNext(done){return ADMISSION_PLAN.find(([id])=>!done[id])}
function admissionSummary(){
 const next=admissionNext(state.admission);
 return '<button type="button" class="admission-summary" data-admission-plan><span><span class="admission-title">Поступление 2027</span><span class="admission-next">'+(next?escapeAttr(next[2])+' · '+escapeAttr(next[1]):'Все этапы выполнены')+'</span></span><span aria-hidden="true" class="admission-arrow">›</span></button>';
}
function admissionDialog(){
 const done=state.admission;
 openDialog("Поступление 2027",'<section class="admission-plan"><p class="admission-subtitle">Вена · Зимний семестр 2027/28</p><div class="between admission-progress"><span>Выполнено</span><strong id="admission-count">'+ADMISSION_PLAN.filter(([id])=>done[id]).length+' / '+ADMISSION_PLAN.length+'</strong></div><div class="admission-list">'+ADMISSION_PLAN.map(([id,date,title,end,provisional])=>'<label class="admission-item"><input type="checkbox" data-admission-done="'+id+'" '+(done[id]?'checked':'')+'><span><span class="admission-date">'+escapeAttr(date)+'</span><span class="admission-task">'+escapeAttr(title)+'</span>'+(provisional?'<small>Предварительно</small>':'')+'</span></label>').join("")+'</div><p class="minor admission-note">Сроки подачи уточнить по специальности.</p></section>');
}
const blank=()=>({version:1,topics:{},logs:[],vocab:{},translations:{},genders:{},sources:{},extraWords:{},skills:{},checkpoints:{},examScores:{},admission:{},songMarks:{},songOrder:{},book:{current:0,lessons:{}},timer:null});
const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const dateFrom=s=>new Date(s+"T12:00:00");
const formatDate=s=>dateFrom(s).toLocaleDateString("ru-RU",{day:"numeric",month:"long"});
const calendarNumber=s=>Date.parse(s+"T00:00:00Z")/86400000;
const validDate=s=>typeof s==="string"&&/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(dateFrom(s))&&dateKey(dateFrom(s))===s;
const validKeys=new Set(GROUPS.flatMap((g,i)=>g.items.map((_,j)=>i+"-"+j)));
function validSourceKey(key){if(!/^\d+-\d+$/.test(key))return false;const [g,j]=key.split("-").map(Number);return !!VOCAB[g]?.[j]}
function sourceUrl(value){try{const url=new URL(value.trim());return ["https:","http:"].includes(url.protocol)?url.href:""}catch{return ""}}
function sourceField(id){const url=sourceUrl(state.sources[id]||"");return url?'<div class="source-row"><a class="source-link" href="'+escapeAttr(url)+'" target="_blank" rel="noopener noreferrer">Сохранённый материал</a></div>':""}
function validWordKey(key){if(!/^\d+-\d+-\d+-\d+$/.test(key))return false;const [g,j,a,b]=key.split("-").map(Number);return !!VOCAB[g]?.[j]?.[a]?.[b]}
const KNOWN_PLURALS=new Set("Eltern Leute Kinder Socken Ferien Geschwister Großeltern Lebensmittel Kosten Hausaufgaben Sehenswürdigkeiten Nachrichten Schuhe Bücher Häuser Männer Frauen Freunde Freundinnen Schüler Schülerinnen Lehrerinnen Studenten Studentinnen Äpfel Birnen Bananen Kartoffeln Tomaten Eier Brötchen Blumen Hosen Jacken Hemden Kleider Röcke Mäntel Stiefel Sandalen Taschen Koffer Tassen Teller Gläser Gabeln Löffel Messer Stühle Tische Fenster Türen Zimmer Betten Handtücher Schränke Wohnungen Autos Züge Busse Fahrräder Flugzeuge Straßen Plätze Bahnhöfe Städte Länder Dörfer Berge Seen Flüsse Bäume Tiere Hunde Katzen Vögel Fische Wörter Sätze Fragen Antworten Aufgaben Übungen Texte Briefe E-Mails Fotos Bilder Filme Lieder Spiele Bücher Zeitungen Zeitschriften Museen Theater Restaurants Hotels Geschäfte Märkte Preise Rechnungen Termine Tage Wochen Monate Jahre Stunden Minuten Sekunden Menschen Gäste Ärzte Ärztinnen Krankenhäuser Medikamente Schmerzen Zähne Augen Ohren Hände Füße Beine Arme Ferien Feiertage Hobbys Sprachen Namen Nummern Zahlen Farben Berufe Schulen Universitäten Kollegen Kolleginnen Nachbarn Nachbarinnen".split(" ").map(x=>x.toLowerCase()));
function isPluralTranslation(value){
 const text=value.trim();if(/(?:\bplural\b|\bpl\.?\s*\)|\[pl\.?\]|\bpl\.|мн\.\s*ч)/i.test(text))return true;
 const noun=text.match(/^die\s+([^\s,;()]+)(?:\s|$|[,;])/i);
 return !!noun&&KNOWN_PLURALS.has(noun[1].toLowerCase());
}
function genderFromTranslation(value,key){const text=value.trim();if(!text||key.split("-")[2]==="2")return null;
 if(isPluralTranslation(text))return "-";
 const match=text.match(/^(der|die|das)\s+\S/i);return match?({der:"m",die:"f",das:"n"})[match[1].toLowerCase()]:null}
// Starter hints only for ambiguous frequent words and fixed expressions.
// A personally entered or deliberately cleared value always wins.
const LEO_URL="https://dict.leo.org/немецкий-русский/";
const STARTER_ROWS={
 "привет":["Hallo!","haˈloː","hallo"],
 "здравствуйте":["Guten Tag!","ˈɡuːtn̩ taːk","Guten Tag"],
 "пока":["Tschüss!","tʃʏs","tschüss"],
 "до свидания":["Auf Wiedersehen!","aʊ̯f ˈviːdɐˌzeːən","Auf Wiedersehen"],
 "доброе утро":["Guten Morgen!","ˈɡuːtn̩ ˈmɔʁɡn̩","Guten Morgen"],
 "добрый день":["Guten Tag!","ˈɡuːtn̩ taːk","Guten Tag"],
 "Добрый день!":["Guten Tag!","ˈɡuːtn̩ taːk","Guten Tag"],
 "добрый вечер":["Guten Abend!","ˈɡuːtn̩ ˈaːbn̩t","Guten Abend"],
 "спокойной ночи":["Gute Nacht!","ˈɡuːtə naxt","Gute Nacht"],
 "до завтра":["Bis morgen!","bɪs ˈmɔʁɡn̩","Bis morgen"],
 "до скорого":["Bis bald!","bɪs balt","Bis bald"],
 "до встречи":["Bis später!","bɪs ˈʃpɛːtɐ","Bis später"],
 "хорошего дня":["Schönen Tag!","ˈʃøːnən taːk","Schönen Tag"],
 "приятного вечера":["Schönen Abend!","ˈʃøːnən ˈaːbn̩t","Schönen Abend"],
 "счастливого пути":["Gute Reise!","ˈɡuːtə ˈʁaɪ̯zə","Gute Reise"],
 "Как дела?":["Wie geht's?","viː ɡeːts","Wie geht es"],
 "Всё хорошо.":["Alles gut.","ˈaləs ɡuːt","gut"],
 "Очень приятно.":["Freut mich.","fʁɔɪ̯t mɪç","Freut mich"],
 "Всего хорошего!":["Alles Gute!","ˈaləs ˈɡuːtə","Alles Gute"],
 "пожалуйста":["Bitte!","ˈbɪtə","bitte"],
 "спасибо":["Danke!","ˈdaŋkə","danke"],
 "простите":["Entschuldigen Sie!","ɛntˈʃʊldɪɡn̩ ziː","entschuldigen"],
 "Большое спасибо!":["Vielen Dank!","ˈfiːlən daŋk","Vielen Dank"],
 "Не за что.":["Gern geschehen.","ɡɛʁn ɡəˈʃeːən","Gern geschehen"],
 "Извините пожалуйста.":["Entschuldigen Sie bitte.","ɛntˈʃʊldɪɡn̩ ziː ˈbɪtə","entschuldigen"],
 "Можно спросить?":["Darf ich fragen?","daʁf ɪç ˈfʁaːɡn̩","fragen"],
 "Повторите пожалуйста.":["Wiederholen Sie bitte.","viːdɐˈhoːlən ziː ˈbɪtə","wiederholen"],
 "Я не понимаю.":["Ich verstehe nicht.","ɪç fɛɐ̯ˈʃteːə nɪçt","verstehen"],
 "родители":["die Eltern","diː ˈɛltɐn","Eltern","-"],
 "брюки":["die Hose","diː ˈhoːzə","Hose","f"],
 "обувь":["die Schuhe","diː ˈʃuːə","Schuhe","-"],
 "носки":["die Socken","diː ˈzɔkn̩","Socken","-"],
 "учитель":["der Lehrer","deːɐ̯ ˈleːʁɐ","Lehrer","m","Женский род: die Lehrerin."],
 "ребёнок":["das Kind","das kɪnt","Kind","n"],
 "у себя дома":["zu Hause","tsuː ˈhaʊ̯zə","zu Hause"],
 "Я дома.":["Ich bin zu Hause.","ɪç bɪn tsuː ˈhaʊ̯zə","zu Hause"],
 "учить слова":["Wörter lernen","ˈvœʁtɐ ˈlɛʁnən","lernen"],
 "Я не знаю ответа.":["Ich weiß die Antwort nicht.","ɪç vaɪ̯s diː ˈantvɔʁt nɪçt","wissen"],
 "Мне нравится этот цвет.":["Diese Farbe gefällt mir.","ˈdiːzə ˈfaʁbə ɡəˈfɛlt miːɐ̯","gefallen"]
};
const STARTER_TRANSLATIONS={};
for(const g of [1,3])for(const [j,sets] of Object.entries(VOCAB[g]))sets.forEach((words,a)=>words.forEach((word,b)=>{if(Object.hasOwn(STARTER_ROWS,word))STARTER_TRANSLATIONS[g+"-"+j+"-"+a+"-"+b]=STARTER_ROWS[word]}));
function defaultTranslation(key){return STARTER_TRANSLATIONS[key]?.[0]||DEFAULT_TRANSLATIONS[key]||""}
function translationFor(key){return Object.hasOwn(state.translations,key)?state.translations[key]:defaultTranslation(key)}
const PONS_DE_URL="https://ru.pons.com/перевод/немецкий-русский/";
const IPA_CASEFOLD=new Map();
for(const [word,ipa] of Object.entries(IPA_WORDS)){const lower=word.toLocaleLowerCase("de");if(!IPA_CASEFOLD.has(lower))IPA_CASEFOLD.set(lower,ipa)}
function cleanGerman(value){return String(value||"").normalize("NFC").replace(/\(\s*Pl\.?\s*\)/gi,"").trim()}
function germanTokens(value){return cleanGerman(value).match(/[\p{L}]+(?:[-’'][\p{L}]+)*/gu)||[]}
function ipaFor(value){
 const tokens=germanTokens(value);if(!tokens.length)return "";
 const parts=tokens.map(w=>Object.hasOwn(IPA_WORDS,w)?IPA_WORDS[w]:IPA_CASEFOLD.get(w.toLocaleLowerCase("de")));
 return parts.every(Boolean)?parts.join(" "):"";
}
function dictionaryQuery(value){return cleanGerman(value).replace(/^[„“"«]+|[.!?,;:»”"]+$/g,"").replace(/^(der|die|das)\s+(?=[\p{Lu}])/u,"").trim()}
function pronunciationLinks(value,ipa="",lookup="",note=""){
 const query=lookup||dictionaryQuery(value);if(!query)return "";
 const href=encodeURIComponent(query),label=escapeAttr(query);
 return '<span class="starter-reading">'+(ipa?'<span lang="de-fonipa" class="starter-ipa" title="IPA · словарное произношение; у фраз интонация может отличаться">['+escapeAttr(ipa)+']</span> ':'')+'<a href="'+LEO_URL+href+'" target="_blank" rel="noopener noreferrer" aria-label="LEO: '+label+'">LEO</a> <a href="'+PONS_DE_URL+href+'" target="_blank" rel="noopener noreferrer" aria-label="PONS: '+label+'">PONS</a>'+(note?'<span class="starter-suggestion">'+escapeAttr(note)+'</span>':'')+'</span>';
}
function starterHint(key){
 const row=STARTER_TRANSLATIONS[key],value=translationFor(key);if(!value.trim())return "";
 if(row&&value.trim()===row[0])return pronunciationLinks(value,row[1],row[2],row[4]);
 const article=articleText(key),spoken=article?article+" "+value:value;
 return pronunciationLinks(value,ipaFor(spoken));
}
function wordGender(key){
 const value=translationFor(key),row=STARTER_TRANSLATIONS[key],part=key.split("-")[2],fallback=defaultTranslation(key);
 if(row&&(!Object.hasOwn(state.translations,key)||value===row[0]))return row[3]||"-";
 if(part!=="0")return "-";
 if(!Object.hasOwn(state.translations,key)||value===fallback)return genderFromTranslation(fallback,key)||"-";
 return genderFromTranslation(value,key)||state.genders[key]||genderFromTranslation(fallback,key)||"-";
}
const ARTICLES={m:"der",f:"die",n:"das"};
function articleText(key){if(key.split("-")[2]==="2"||/^(der|die|das)(?:\s|$)/i.test(translationFor(key).trim()))return "";return ARTICLES[wordGender(key)]||""}
function escapeAttr(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c])}
function normalize(v){
 if(!v||v.version!==1||!v.topics||typeof v.topics!=="object"||!Array.isArray(v.logs))throw Error("Неверный формат файла");
 let topics={};for(const [k,s] of Object.entries(v.topics))if(validKeys.has(k)&&[0,1,2].includes(s))topics[k]=s;
 let ids=new Set();let logs=v.logs.map(l=>{if(!l||typeof l.id!=="string"||!/^[-a-zA-Z0-9_]+$/.test(l.id)||ids.has(l.id)||!validDate(l.date)||!["A1","A2"].includes(l.level)||!Number.isInteger(l.minutes)||l.minutes<1||l.minutes>1440)throw Error("Некорректная запись занятия");ids.add(l.id);return {id:l.id,date:l.date,level:l.level,minutes:l.minutes}});
 const vocab={};for(const [k,checked] of Object.entries(v.vocab||{})){const [g,j,a,b]=k.split("-").map(Number);if(checked===true&&VOCAB[g]?.[j]?.[a]?.[b])vocab[k]=true;}const translations={},genders={};
 for(const [k,value] of Object.entries(v.translations||{}))if(validWordKey(k)&&typeof value==="string"&&(value.trim()||Object.hasOwn(DEFAULT_TRANSLATIONS,k)))translations[k]=value.slice(0,500);
 for(const [k,value] of Object.entries(v.genders||{}))if(validWordKey(k)&&["m","f","n","-"].includes(value))genders[k]=value;
 const sources={};for(const [k,value] of Object.entries(v.sources||{}))if(validSourceKey(k)&&typeof value==="string"&&value.trim())sources[k]=value.slice(0,2048);
 const extraWords={},skills={},checkpoints={},examScores={};
 for(const [k,items] of Object.entries(v.extraWords||{}))if((validSourceKey(k)||/^lesson-(?:[0-9]|[12][0-9]|3[0-2])$/.test(k))&&Array.isArray(items)){const seen=new Set();extraWords[k]=items.filter(x=>x&&typeof x.id==="string"&&/^[-a-zA-Z0-9_]+$/.test(x.id)&&!seen.has(x.id)&&seen.add(x.id)&&typeof x.ru==="string"&&x.ru.trim()&&typeof x.de==="string").map(x=>({id:x.id,ru:x.ru.slice(0,300),de:x.de.slice(0,500),done:x.done===true}));}
 for(const [k,a] of Object.entries(v.skills||{}))if(/^(A1|A2)-(reading|listening|writing|speaking)$/.test(k)&&Number.isInteger(a)&&a>=0&&a<=2)skills[k]=a;
 for(const level of ["A1","A2"]){const result=v.checkpoints?.[level];if(result&&["review","passed"].includes(result.status)&&validDate(result.date))checkpoints[level]={status:result.status,date:result.date};}
 for(const [key,value] of Object.entries(v.examScores||{}))if(/^(A1|A2)-(reading|listening|writing|speaking)$/.test(key)&&Number.isInteger(value)&&value>=0&&value<=100)examScores[key]=value;
 const book={current:0,lessons:{}};
 const current=v.book?.current;if(Number.isInteger(current)&&current>=0&&current<=32)book.current=current;
 for(const [key,raw] of Object.entries(v.book?.lessons||{})){if(!/^(?:[0-9]|[12][0-9]|3[0-2])$/.test(key)||!raw||typeof raw!=="object")continue;
 const item={done:{}};const tasks=bookTasks(Number(key));
 for(const task of tasks){if(raw.done&&typeof raw.done==="object"){if(raw.done[task.id]===true)item.done[task.id]=true;}
 else if(raw[task.group]===true)item.done[task.id]=true;}
 if(typeof raw.note==="string")item.note=raw.note.slice(0,4000);
 if(Number.isInteger(raw.page)&&raw.page>=1&&raw.page<=514)item.page=raw.page;
 book.lessons[key]=item;}
 const t=v.timer;const timer=t&&["A1","A2"].includes(t.level)&&Number.isFinite(t.elapsed)&&t.elapsed>=0&&(t.runningSince===null||Number.isFinite(t.runningSince))?{level:t.level,elapsed:t.elapsed,runningSince:t.runningSince,days:normalizeTimerDays(t.days,t.elapsed)}:null;
 const admission={};for(const [id] of ADMISSION_PLAN)if(v.admission?.[id]===true)admission[id]=true;
 return {version:1,topics,logs,vocab,translations,genders,sources,extraWords,skills,checkpoints,examScores,admission,songMarks:normalizeSongMarks(v.songMarks),songOrder:normalizeSongOrder(v.songOrder),book,timer};
}
const BACKUP_KEY=KEY+"-last-good", RECOVERY_KEY=KEY+"-recovery";
let reviewIndex=null,activeReviewKeys=null;
let state=blank(),storageOK=true,storageBlocked=false,recovered=false,recoveryRaw=null;
function storedRecovery(){try{return localStorage.getItem(RECOVERY_KEY)}catch{return null}}
try{const raw=localStorage.getItem(KEY);if(raw)try{state=normalize(JSON.parse(raw));}catch(e){recoveryRaw=raw;try{localStorage.setItem(RECOVERY_KEY,raw)}catch{}try{const backup=localStorage.getItem(BACKUP_KEY);if(!backup)throw Error();state=normalize(JSON.parse(backup));recovered=true;}catch{storageOK=false;storageBlocked=true;}}}catch(e){storageOK=false;storageBlocked=true;}
function save(){reviewIndex=null;if(storageBlocked){notify("Восстанови прогресс из копии в настройках, чтобы продолжить.");return false}try{const next=JSON.stringify(state),old=localStorage.getItem(KEY);if(old){try{normalize(JSON.parse(old));localStorage.setItem(BACKUP_KEY,old)}catch{}}localStorage.setItem(KEY,next);storageOK=true;return true}catch(e){storageOK=false;notify("Не удалось сохранить. Сделай резервную копию.");return false}}
function notify(s,undo=false){const toast=$("#toast");toast.textContent=s;if(undo){const b=document.createElement("button");b.dataset.undoTimer="true";b.textContent="Отменить";toast.appendChild(b)}toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),undo?9000:3500)}
function newId(){return crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)}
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
function topicState(id){const [g,j]=id.split("-").map(Number);if(g%2===1){const c=vocabCount(g,j);return c.total>0&&c.done===c.total?2:c.done>0||state.topics[id]>0?1:0;}return Object.hasOwn(state.topics,id)?state.topics[id]:bookEvidence(id).some(t=>taskDone(t.n,t.id))?1:0}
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
 return '<section class="hour-card" aria-label="Учебные часы '+level+'"><div class="hours-summary"><div class="hours-total">'+time(total)+' <small>/ '+target+' ч</small></div><span class="minor">Осталось '+time(Math.max(0,target*60-total))+'</span></div><div class="today-line"><span>Сегодня</span><strong>'+time(today)+' / '+(rest?'0 мин':'2 ч 30 мин')+'</strong></div><div class="daily-mini">'+bar(today,rest?1:150)+'</div><div class="hour-toolbar" aria-label="Добавить минуты '+level+'">'+[15,30,45,60].map(n=>'<button class="hour-quick" data-hour-level="'+level+'" data-hour-min="'+n+'" aria-label="Добавить '+n+' минут '+level+'"><span class="mini-dot" style="--fill:'+n*6+'deg" aria-hidden="true"></span><span>+'+n+' мин</span></button>').join("")+'</div><button class="hour-grid" data-circle-level="'+level+'" aria-label="'+level+': '+time(total)+' из '+target+' часов. Добавить занятие">'+circles+'</button><p class="hour-hint">1 кружок = 1 час</p></section>';
}
function addHourMark(level,minutes){
 if(!["A1","A2"].includes(level)||![15,30,45,60].includes(minutes))return;
 if(state.timer&&!confirm("Таймер запущен. Добавить отдельное занятие вручную?"))return;
 state.logs.push({id:newId(),date:dateKey(),level,minutes});
 const ok=save();if(modal.open)modal.close();render();if(ok)notify(level+" · +"+minutes+" мин");
}
function openHourMark(level){
 openDialog("Добавить время · "+level,'<div class="hour-choices">'+[15,30,45,60].map((n,i)=>'<button class="hour-choice" data-hour-level="'+level+'" data-hour-min="'+n+'"><span class="mini-dot" style="--fill:'+n*6+'deg" aria-hidden="true"></span><span>'+n+' мин</span></button>').join("")+'</div>');
}
function levelControls(){
 return '<div class="level-controls">'+((section==="book"||section==="blocks"||view==="progress")?"":'<div class="level-tabs" aria-label="Уровень обучения">'+["A1","A2"].map((l,i)=>'<button class="'+(homeLevel===l?'active':'')+'" data-home-level="'+l+'" aria-pressed="'+(homeLevel===l)+'"><span>'+l+'</span>'+(section==="hours"?'<small>'+(i===0?'100':'150')+' ч</small>':'')+'</button>').join("")+'</div>')+'<div class="section-tabs" aria-label="Раздел">'+[["book","Учебник"],["hours","Часы"],["exam","К экзамену"],["blocks","Практика"]].map(([k,l])=>'<button data-section="'+k+'" class="'+(view!=="progress"&&section===k?'active':'')+'" aria-pressed="'+(view!=="progress"&&section===k)+'">'+l+'</button>').join("")+'</div></div>';
}
function home(){return hourCircles(homeLevel)+'<details class="hours-journal" id="hours-journal" '+(journalOpen?"open":"")+'><summary>Журнал и статистика</summary>'+progress()+'</details>'}
function normalizeTimerDays(raw,elapsed){
 const out={};let total=0;
 if(raw&&typeof raw==="object")for(const [date,ms] of Object.entries(raw)){if(validDate(date)&&Number.isFinite(ms)&&ms>0&&total+ms<=elapsed+1){out[date]=ms;total+=ms}}
 if(elapsed>total)out[dateKey()]=(out[dateKey()]||0)+elapsed-total;
 return out;
}
function timerDays(t,now=Date.now()){
 const days={...normalizeTimerDays(t.days,t.elapsed)};
 if(t.runningSince!==null){let from=t.runningSince;while(from<now){
 const d=new Date(from),key=dateKey(d);d.setHours(24,0,0,0);const end=Math.min(now,d.getTime());if(end<=from)break;
 days[key]=(days[key]||0)+end-from;from=end;
 }}
 return days;
}
function pauseTimer(t,now=Date.now()){t.days=timerDays(t,now);t.elapsed=timerMs(now);t.runningSince=null;}
function splitMinutes(days,minutes){
 const entries=Object.entries(days).filter(([,ms])=>ms>0).sort(([a],[b])=>a.localeCompare(b)),total=entries.reduce((n,[,ms])=>n+ms,0);
 if(minutes===0)return [];
 if(!total)return [{date:dateKey(),minutes}];
 let used=0;const result=entries.map(([date,ms])=>{const exact=ms*minutes/total,n=Math.floor(exact);used+=n;return {date,minutes:n,remainder:exact-n}});
 const ranked=[...result].sort((a,b)=>b.remainder-a.remainder||b.date.localeCompare(a.date));
 for(let i=0;i<minutes-used;i++)ranked[i].minutes++;
 return result.filter(x=>x.minutes>0).map(({date,minutes})=>({date,minutes}));
}
function suggestedTimerLevel(){return state.book.current>19?"A2":"A1"}
function activeTimerLevel(){return timerLevel||suggestedTimerLevel()}
function timerMs(now=Date.now()){const t=state.timer;return t?Math.max(0,t.elapsed+(t.runningSince===null?0:Math.max(0,now-t.runningSince))):0}
function timerText(){const sec=Math.floor(timerMs()/1000);return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,"0")).join(":")}
function timerPanel(){const t=state.timer;
 if(!t&&view!=="book"){
  if(view!=="topics")return "";
  return '<div class="timer-compact" aria-label="Таймер занятия"><button type="button" data-timer="start" aria-label="Начать занятие '+homeLevel+'">Старт</button></div>';
 }
 return '<section class="study-timer '+(t?(t.runningSince===null?"timer-paused":"timer-running"):"")+'" aria-label="Таймер занятия"><div class="timer-display"><span class="timer-value" id="timer-value">'+timerText()+'</span>'+(t?'<small>'+t.level+' · '+(t.runningSince===null?"Пауза":"Идёт")+'</small>':'<select id="timer-level" aria-label="Уровень занятия"><option '+((activeTimerLevel())==="A1"?"selected":"")+'>A1</option><option '+((activeTimerLevel())==="A2"?"selected":"")+'>A2</option></select>')+'</div><div class="timer-actions">'+(!t?'<button data-timer="start" class="timer-start">Старт</button>':(t.runningSince===null?'<button data-timer="resume">Продолжить</button>':'<button data-timer="pause">Пауза</button>')+'<button data-timer="finish" class="timer-start">Финиш</button>'+(t.runningSince===null?'<button data-timer="cancel" class="timer-cancel" aria-label="Отменить занятие">×</button>':''))+'</div></section>'}
function finishTimer(minutes){const t=state.timer;if(!t||!Number.isInteger(minutes)||minutes<0||minutes>1440)return;const entries=splitMinutes(timerDays(t),minutes).map(x=>({...x,id:newId(),level:t.level}));state.logs.push(...entries);state.timer=null;lastTimerLog=entries.length?entries.map(x=>x.id):null;const ok=save();if(modal.open)modal.close();render();if(ok)notify(minutes?t.level+" · +"+minutes+" мин":"Менее 30 секунд — время не записано",minutes>0);}
function reviewTimer(minutes){openDialog("Проверь время занятия",'<form id="timer-review"><p class="note">Таймер: '+time(minutes)+'.</p>'+(Object.keys(timerDays(state.timer)).length>1?'<p class="note">Если изменишь время, оно распределится между днями занятия.</p>':'')+'<label class="field">Минуты<input type="number" min="1" max="1440" step="1" name="minutes" required value="'+Math.min(1440,minutes)+'"></label><button class="primary full" type="submit">Сохранить</button><button type="button" class="secondary full" data-timer="cancel">Отменить занятие</button></form>');$("#timer-review").addEventListener("submit",e=>{e.preventDefault();finishTimer(Number(new FormData(e.target).get("minutes")))})}
function timerAction(action){
 const t=state.timer;
 if(action==="start"&&!t){const level=view==="topics"?homeLevel:($("#timer-level")?.value||activeTimerLevel());state.timer={level,elapsed:0,runningSince:Date.now(),days:{}};}
 else if(action==="pause"&&t&&t.runningSince!==null){pauseTimer(t);}
 else if(action==="resume"&&t&&t.runningSince===null)t.runningSince=Date.now();
 else if(action==="finish"&&t){const minutes=Math.round(timerMs()/60000);if(minutes>180){pauseTimer(t);save();render();reviewTimer(minutes);return}finishTimer(minutes);return;}
 else if(action==="cancel"&&t){if(!confirm("Отменить текущее занятие без записи времени?"))return;state.timer=null;if(modal.open)modal.close();}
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
function pageLink(p,caption){return '<a class="book-page-link" href="'+BOOK_PDF+'#page='+p+'" target="_blank" rel="noopener noreferrer" aria-label="Открыть страницу '+(p-1)+'">'+(caption||"с. "+(p-1))+'</a>'}
function bookCheck(n,t){return '<div class="book-task"><label class="book-check"><input type="checkbox" data-book-task="'+t.id+'" '+(taskDone(n,t.id)?"checked":"")+'><span>'+escapeAttr(t.label)+'</span></label>'+(t.page?pageLink(t.page):'<a class="book-page-link" href="'+BOOK_AUDIO+'" target="_blank" rel="noopener noreferrer">Слушать</a>')+'</div>'+bookVocabReview(n,t)}
function lessonGrammarIds(n,tasks){
 const related=new Set(tasks.filter(t=>t.group==="grammar").map(t=>n+"-"+t.id.slice("grammar-".length)));
 return Object.entries(GRAMMAR_LINKS).filter(([id,refs])=>validKeys.has(id)&&refs.some(ref=>related.has(ref))).map(([id])=>id);
}
function bookGrammarTopics(n,tasks){
 const ids=lessonGrammarIds(n,tasks);if(!ids.length)return "";
 return '<div class="book-grammar-topics"><div class="book-grammar-label">К экзамену</div>'+ids.map(id=>{const [g,j]=id.split("-").map(Number),status=topicState(id),name=GROUPS[g].items[j];return '<button type="button" class="topic book-grammar-topic" data-book-grammar="'+id+'" data-state="'+status+'" aria-label="'+escapeAttr(name)+' — '+labels[status]+'. Изменить статус"><span class="mark">'+["","·","✓"][status]+'</span><span class="topic-title">'+escapeAttr(name)+'</span><small class="book-grammar-state">'+GROUPS[g].level+' · '+labels[status]+'</small></button>'}).join("")+'</div>';
}
function bookGroup(n,key,label,tasks,defaultOpen=false,related=""){
 if(!tasks.length)return "";
 const count=tasks.filter(t=>taskDone(n,t.id)).length,pages=tasks.map(t=>t.page).filter(Boolean);
 const range=pages.length?'с. '+(pages[0]-1)+(pages.at(-1)!==pages[0]?'–'+(pages.at(-1)-1):''):"";
 const open=seenBookGroups.has(key)?openedBookGroups.has(key):defaultOpen;
 return '<details class="book-group" data-book-group="'+key+'" '+(open?"open":"")+'><summary><span>'+label+(range?'<small class="book-range"> '+range+'</small>':'')+'</span><small>'+count+'/'+tasks.length+'</small></summary><div class="book-group-content">'+tasks.map(t=>bookCheck(n,t)).join("")+bookGrammarTopics(n,tasks)+related+'</div></details>';
}
function bookSequence(n,tasks,related=""){
 const chunks=[];
 const type=t=>t.group==="words"?(t.label==="Лексика урока"||t.label==="Слова к текстам"?"words":"text-words"):t.group==="practice"?(t.stage==="practice"?"practice":"text-practice"):t.group;
 const titles={grammar:"Грамматика",words:"Лексика", "text-words":"Слова к тексту / диалогу",practice:"Упражнения",reading:"Текст / диалог","text-practice":"Задания к тексту / диалогу",audio:"Аудирование"};
 for(const t of tasks){const k=type(t),prev=chunks.at(-1);if(prev?.type===k)prev.tasks.push(t);else chunks.push({type:k,tasks:[t]})}
 const next=chunks.findIndex(c=>c.tasks.some(t=>!taskDone(n,t.id)));
 const firstWords=chunks.findIndex(c=>c.type==="words"||c.type==="text-words");
 return chunks.map((c,i)=>bookGroup(n,n+"-"+c.tasks[0].id,titles[c.type],c.tasks,i===(next<0?0:next),i===firstWords?related:"")).join("")+(firstWords<0?related:"");
}
const CHECKPOINTS={19:"A1",29:"A2"};
function checkpointUrl(level){return "https://www.goethe.de/de/spr/prf/ueb/pa"+(level==="A1"?1:2)+".html"}
function checkpointStatus(level){const x=state.checkpoints[level];return x?.status==="passed"?"Пробный экзамен пройден":x?.status==="review"?"Нужно повторить":"Ещё не проходила"}
const EXAM_SCORE_LABELS=[["reading","Чтение"],["listening","Аудирование"],["writing","Письмо"],["speaking","Говорение"]];
function checkpointScores(level){const scores=EXAM_SCORE_LABELS.filter(([k])=>Number.isInteger(state.examScores[level+"-"+k]));return scores.length?'<div class="checkpoint-scores">'+scores.map(([k,label])=>'<div><span>'+label+'</span><strong>'+state.examScores[level+"-"+k]+'%</strong></div>').join("")+'</div>':""}
function checkpointCard(level){const result=state.checkpoints[level];return '<section class="checkpoint-card" id="checkpoint-'+level+'" aria-label="Проверка уровня '+level+'"><div class="between"><h3>Проверка уровня '+level+'</h3><span class="checkpoint-status" data-status="'+(result?.status||"pending")+'">'+checkpointStatus(level)+'</span></div><p class="minor">Пробный экзамен не заменяет официальный.</p>'+checkpointScores(level)+'<div class="checkpoint-actions"><a href="'+checkpointUrl(level)+'" target="_blank" rel="noopener noreferrer" class="checkpoint-link">Пробный экзамен</a><button data-check-result="'+level+'" class="text-button">'+(result||EXAM_SCORE_LABELS.some(([k])=>Number.isInteger(state.examScores[level+'-'+k]))?"Изменить результат":"Отметить результат")+'</button></div></section>'}
function checkpointDialog(level){if(!["A1","A2"].includes(level))return;const current=state.checkpoints[level];
 openDialog("Проверка уровня "+level,'<form id="checkpoint-form"><label class="field">Результат<select name="status">'+[["pending","Ещё не проходила"],["review","Нужно повторить"],["passed","Пробный экзамен пройден"]].map(([v,l])=>'<option value="'+v+'" '+((current?.status||"pending")===v?"selected":"")+'>'+l+'</option>').join("")+'</select></label><div class="exam-score-fields">'+EXAM_SCORE_LABELS.map(([k,label])=>'<label class="field">'+label+' (%)<input type="number" inputmode="numeric" min="0" max="100" step="1" name="'+k+'" value="'+(state.examScores[level+"-"+k]??"")+'" placeholder="—"></label>').join("")+'</div><button type="submit" class="primary full">Сохранить</button></form>');
 $("#checkpoint-form").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target),status=String(f.get("status"));if(!["pending","review","passed"].includes(status))return;for(const [k] of EXAM_SCORE_LABELS){const v=String(f.get(k)||"");if(v!==""&&(!Number.isInteger(Number(v))||Number(v)<0||Number(v)>100))return;}for(const [k] of EXAM_SCORE_LABELS){const v=String(f.get(k)||"");if(v==="")delete state.examScores[level+"-"+k];else state.examScores[level+"-"+k]=Number(v)}if(status==="pending")delete state.checkpoints[level];else state.checkpoints[level]={status,date:dateKey()};const ok=save();modal.close();render();if(ok)notify("Результат сохранён")});
}
const GERMAN_ALPHABET=[["A a","a","Apfel",0,1,"aː"],["B b","b","Brot",0,1,"beː"],["C c","k","Café",0,1,"tseː"],["D d","d","Danke",0,1,"deː"],["E e","ɛ","Ente",0,1,"eː"],["F f","f","Fisch",0,1,"ɛf"],["G g","ɡ","Geld",0,1,"ɡeː"],["H h","h","Haus",0,1,"haː"],["I i","iː","Igel",0,1,"iː"],["J j","j","ja",0,1,"jɔt"],["K k","k","Kind",0,1,"kaː"],["L l","l","Land",0,1,"ɛl"],["M m","m","Maus",0,1,"ɛm"],["N n","n","Nacht",0,1,"ɛn"],["O o","oː","Obst",0,1,"oː"],["P p","p","Post",0,1,"peː"],["Q q","kv","Quelle",0,2,"kuː"],["R r","ʁ","rot",0,1,"ɛʁ"],["S s","z","Sonne",0,1,"ɛs"],["T t","t","Tag",0,1,"teː"],["U u","uː","Uhr",0,1,"uː"],["V v","f","Vater",0,1,"faʊ̯"],["W w","v","Wasser",0,1,"veː"],["X x","ks","Taxi",2,1,"ɪks"],["Y y","yː","Typ",1,1,"ˈʏpsilɔn"],["Z z","ts","Zeit",0,1,"tsɛt"],["ß","s","Straße",4,1,"ɛsˈtsɛt"],["Ä ä","ɛ","Äpfel",0,1,"ɛː"],["Ö ö","øː","Öl",0,1,"øː"],["Ü ü","yː","Übung",0,1,"yː"]];
const ALPHABET_AUDIO_WINDOWS=[[0.065,1.025],[0.065,0.745],[0.055,1.055],[0,1.06],[0.065,1.015],[0.115,0.715],[0.045,0.625],[0.115,0.675],[0.035,1.105],[0,1.12],[0.085,0.735],[0.005,0.715],[0.015,0.975],[0,0.67],[0.085,0.935],[0.105,0.415],[0.105,1.005],[0.035,0.775],[0.075,0.795],[0.175,0.745],[0.075,0.825],[0,1.04],[0,0.97],[0.005,0.985],[0.105,0.675],[0.065,0.635],[0,1.07],[0.015,1.035],[0.145,0.845],[0,1.02]];
// A recording by a single generated German voice, divided into six audio
// sprites, each containing five short example words with silent boundaries.
let alphabetContext=null,alphabetSource=null,alphabetRequest=0;
const alphabetBuffers=new Map();
function stopAlphabetAudio(){
 alphabetRequest++;
 if(alphabetSource){try{alphabetSource.stop()}catch{}alphabetSource=null}
 document.querySelectorAll(".alphabet-letter-button.playing").forEach(b=>{b.classList.remove("playing");b.setAttribute("aria-pressed","false")});
}
async function playAlphabetLetter(index,button){
 if(!Number.isInteger(index)||index<0||index>=GERMAN_ALPHABET.length)return;
 stopAlphabetAudio();
 const request=alphabetRequest,status=document.querySelector("#alphabet-status");
 if(status)status.textContent="";
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(!AudioContextClass){if(status)status.textContent="В этом браузере звук недоступен.";return}
 try{
  // Resume on the direct button click, including Safari and iOS.
  alphabetContext ||= new AudioContextClass();
  if(alphabetContext.state==="suspended"||alphabetContext.state==="interrupted")await alphabetContext.resume();
  const group=Math.floor(index/5);
  let pending=alphabetBuffers.get(group);
  if(!pending){
   pending=fetch("./alphabet/reading-"+group+".mp3").then(r=>{if(!r.ok)throw Error("Audio unavailable");return r.arrayBuffer()}).then(data=>alphabetContext.decodeAudioData(data));
   alphabetBuffers.set(group,pending);
   pending.catch(()=>alphabetBuffers.delete(group));
  }
  const buffer=await pending;
  if(request!==alphabetRequest||!modal.open||!button.isConnected)return;
  const source=alphabetContext.createBufferSource();source.buffer=buffer;source.connect(alphabetContext.destination);
  alphabetSource=source;button.classList.add("playing");button.setAttribute("aria-pressed","true");
  source.onended=()=>{if(alphabetSource===source){alphabetSource=null;button.classList.remove("playing");button.setAttribute("aria-pressed","false")}};
  const [lead,duration]=ALPHABET_AUDIO_WINDOWS[index];
  source.start(0,(index%5)*1.5+lead,duration);
 }catch{if(request===alphabetRequest&&status)status.textContent="Не удалось воспроизвести звук. Нажми ещё раз."}
}
function alphabetGrid(rows,label,offset=0){
 return '<ul class="alphabet-grid" aria-label="'+escapeAttr(label)+'">'+rows.map(([letters,ipa,word,pos,len,name],i)=>{
  const highlight=escapeAttr(word.slice(0,pos))+'<strong>'+escapeAttr(word.slice(pos,pos+len))+'</strong>'+escapeAttr(word.slice(pos+len));
  return '<li><button type="button" class="alphabet-card alphabet-letter-button" data-alphabet-letter="'+(offset+i)+'" aria-label="Прослушать '+escapeAttr(word)+' · '+escapeAttr(letters)+'" aria-pressed="false" title="Название буквы: ['+escapeAttr(name)+']"><span class="alphabet-letter" lang="de">'+escapeAttr(letters)+'</span><span class="alphabet-ipa" lang="de-fonipa">['+escapeAttr(ipa)+']</span><span class="alphabet-example" lang="de">'+highlight+'</span></button></li>'
 }).join("")+'</ul>';
}
function alphabetDialog(){
 openDialog("Алфавит",'<p class="minor alphabet-hint">Нажми на букву, чтобы услышать её в слове.</p>'+alphabetGrid(GERMAN_ALPHABET.slice(0,26),"26 букв немецкого алфавита")+'<div class="alphabet-extra">'+alphabetGrid(GERMAN_ALPHABET.slice(26),"Дополнительные буквы",26)+'</div><p id="alphabet-status" class="alphabet-status" role="status"></p>');
}
function book(){
 const n=state.book.current,meta=LISTVIN_LESSONS[n],tasks=bookTasks(n),checkpoint=CHECKPOINTS[n];
 const complete=LISTVIN_LESSONS.slice(1).filter(x=>lessonComplete(x.n)).length,totalDone=tasks.filter(t=>taskDone(n,t.id)).length;
 const allTasks=LISTVIN_LESSONS.slice(1).flatMap(l=>bookTasks(l.n).map(t=>({n:l.n,id:t.id}))),allDone=allTasks.filter(t=>taskDone(t.n,t.id)).length;
 const upcoming=tasks.find(t=>!taskDone(n,t.id));
 const nextHref=upcoming?(upcoming.page?BOOK_PDF+"#page="+upcoming.page:BOOK_AUDIO):BOOK_PDF+"#page="+meta.start;
 const nextLabel=upcoming?"Далее: "+upcoming.label+(upcoming.page?" · с. "+(upcoming.page-1):""):"Открыть урок";
 const nextLink='<a class="book-pdf book-next-link" href="'+nextHref+'" target="_blank" rel="noopener noreferrer" '+(upcoming?'data-next-task="'+escapeAttr(upcoming.id)+'" aria-label="'+escapeAttr("Открыть "+upcoming.label+(upcoming.page?" на странице "+(upcoming.page-1):""))+'"':'')+'>'+escapeAttr(nextLabel)+'</a>';
 const links=meta.topics.map(id=>{const [g,j]=id.split("-").map(Number),c=vocabCount(g,j);return '<button class="book-topic" data-vocab="'+id+'"><span>'+escapeAttr(GROUPS[g].items[j])+'</span><small>'+GROUPS[g].level+' · '+c.done+'/'+c.total+' ›</small></button>'}).join("");
 const groups=bookSequence(n,tasks,links?'<div class="book-related"><div class="book-grammar-label">Лексика к экзамену</div>'+links+'</div>':"");
 return admissionSummary()+'<section class="book-panel"><div class="between book-progress-heading"><h2>Прогресс</h2><span class="minor">'+complete+'/32 уроков · '+allDone+'/'+allTasks.length+' заданий</span></div>'+bar(allDone,allTasks.length)+
 '<div class="book-select-row"><button class="book-arrow" data-lesson="'+(n-1)+'" aria-label="Предыдущий урок" '+(n===0?"disabled":"")+'>‹</button><select id="lesson-select" aria-label="Выбрать урок">'+LISTVIN_LESSONS.map(i=>'<option value="'+i.n+'" '+(i.n===n?"selected":"")+'>'+(lessonComplete(i.n)?"✓ ":"")+'Lektion '+i.n+' · '+escapeAttr(i.de)+(CHECKPOINTS[i.n]?' · Проверка '+CHECKPOINTS[i.n]:'')+'</option>').join("")+'</select><button class="book-arrow" data-lesson="'+(n+1)+'" aria-label="Следующий урок" '+(n===32?"disabled":"")+'>›</button></div>'+
 '<div class="book-heading"><h3><small class="desktop-lesson-label">Lektion '+n+' · </small>'+escapeAttr(meta.ru)+'</h3><span class="minor">с. '+(meta.start-1)+'–'+(meta.end-1)+' · '+totalDone+'/'+tasks.length+'</span></div>'+
 '<div class="book-resources">'+nextLink+(extraList("lesson-"+n).length?'<button class="text-button lesson-words-button" data-vocab="lesson-'+n+'">Мои слова</button>':'')+'</div>'+
 (!upcoming&&checkpoint&&!state.checkpoints[checkpoint]?'<div class="next-task"><button data-checkpoint-jump="'+checkpoint+'">Далее: проверка '+checkpoint+'</button></div>':!upcoming&&n<32?'<button class="primary next-lesson" data-lesson="'+(n+1)+'">Следующий урок →</button>':'')+
 groups+
 (checkpoint?checkpointCard(checkpoint)+(!upcoming&&n<32&&!state.checkpoints[checkpoint]?'<button class="text-button checkpoint-next" data-lesson="'+(n+1)+'">Следующий урок →</button>':''):'')+
 (meta.keys?'<details class="book-answer-keys"><summary>Ключи к упражнениям</summary>'+pageLink(meta.keys,"Открыть ключи · с. "+(meta.keys-1))+'</details>':'')+
 '</section>';
}
function selectLesson(n){if(!Number.isInteger(n)||n<0||n>32)return;if(state.book.current!==n)timerLevel=null;state.book.current=n;save();render();window.scrollTo(0,0);}
function currentLesson(){const l=state.book.lessons[state.book.current]||(state.book.lessons[state.book.current]={done:{}});l.done||(l.done={});return l;}
function rememberBookGroups(){document.querySelectorAll("details[data-book-group]").forEach(el=>{seenBookGroups.add(el.dataset.bookGroup);if(el.open)openedBookGroups.add(el.dataset.bookGroup);else openedBookGroups.delete(el.dataset.bookGroup)})}
function extraList(id){return state.extraWords[id]||[]}
function normalizedWord(v){return String(v||"").normalize("NFC").toLowerCase().trim().replace(/[.!?]+$/g,"").replace(/\s+/g," ").trim()}
function russianWord(key){const [g,j,a,b]=key.split("-").map(Number);return VOCAB[g]?.[j]?.[a]?.[b]||""}
function canonicalPair(ru,de){const a=normalizedWord(ru),b=normalizedWord(de);return a&&b?JSON.stringify([a,b]):""}
function vocabIndex(){
 if(reviewIndex?.state===state)return reviewIndex;
 const pairs=new Map(),byKey=new Map(),byExtra=new Map();
 function group(pair){if(!pair)return null;if(!pairs.has(pair))pairs.set(pair,{keys:[],extras:[]});return pairs.get(pair)}
 for(const key of Object.keys(DEFAULT_TRANSLATIONS)){const g=group(canonicalPair(russianWord(key),translationFor(key)));if(g){g.keys.push(key);byKey.set(key,g)}}
 for(const [id,list] of Object.entries(state.extraWords))for(const x of list){const g=group(canonicalPair(x.ru,x.de));if(g){g.extras.push(x);byExtra.set(id+"/"+x.id,g)}}
 return reviewIndex={state,byKey,byExtra};
}
function linkedDone(g){return !!g&&(g.keys.some(k=>state.vocab[k])||g.extras.some(x=>x.done))}
function isWordDone(k){return !!state.vocab[k]||linkedDone(vocabIndex().byKey.get(k))}
function isExtraDone(id,x){return !!x.done||linkedDone(vocabIndex().byExtra.get(id+"/"+x.id))}
function markWord(k,checked){if(checked)state.vocab[k]=true;else delete state.vocab[k]}
function markGroup(g,checked){if(g){g.keys.forEach(k=>markWord(k,checked));g.extras.forEach(x=>x.done=checked)}}
function setWordDone(k,checked){markWord(k,checked);markGroup(vocabIndex().byKey.get(k),checked)}
function setExtraDone(id,x,checked){x.done=checked;markGroup(vocabIndex().byExtra.get(id+"/"+x.id),checked)}
function refreshVisibleChecks(){document.querySelectorAll("[data-word]").forEach(el=>el.checked=isWordDone(el.dataset.word));document.querySelectorAll("[data-extra-done]").forEach(el=>{const x=extrasFind(el.dataset.extraTopic,el.dataset.extraDone);if(x)el.checked=isExtraDone(el.dataset.extraTopic,x)})}
function mappedWord(k){return normalizedWord(translationFor(k))===normalizedWord(DEFAULT_TRANSLATIONS[k])}
function uniqueReviewKeys(keys){const seen=new Set();return keys.filter(k=>{const pair=canonicalPair(russianWord(k),translationFor(k))||k;if(seen.has(pair))return false;seen.add(pair);return true})}
function goetheKeys(){return uniqueReviewKeys([...GOETHE_WORD_KEYS].filter(mappedWord))}
function bookReferenceKeys(n,i){return uniqueReviewKeys(Object.keys(BOOK_WORD_REFS).filter(k=>mappedWord(k)&&BOOK_WORD_REFS[k].some(r=>r[0]===n&&r[1]===i)))}
function reviewCount(keys){return {done:keys.filter(isWordDone).length,total:keys.length}}
function referenceHints(k){if(!mappedWord(k))return "";const refs=BOOK_WORD_REFS[k]||[],goethe=GOETHE_WORD_KEYS.has(k);if(!refs.length&&!goethe)return "";return '<span class="word-references">'+(goethe?'<a href="'+GOETHE_WORDLIST_URL+'" target="_blank" rel="noopener noreferrer">Goethe A2</a>':'')+refs.map(([n,i,p])=>'<a href="'+BOOK_PDF+'#page='+p+'" target="_blank" rel="noopener noreferrer">Листвин · ур. '+n+', с. '+(p-1)+'</a>').join("")+'</span>'}
function wordHints(k){return starterHint(k)+referenceHints(k)}
function goetheReview(){const c=reviewCount(goetheKeys());return '<button class="book-topic goethe-review" data-goethe-review><span>Слова из списка Goethe A2</span><small id="goethe-count">'+c.done+'/'+c.total+' ›</small></button>'}
function bookVocabReview(n,t){if(!t.id.startsWith("words-"))return "";const i=Number(t.id.slice(6)),c=reviewCount(bookReferenceKeys(n,i));return c.total?'<button class="book-vocab-check" data-book-vocab="'+n+'-'+i+'">Повторить слова · '+c.done+'/'+c.total+' ›</button>':""}
function openReferenceReview(title,keys,goethe=false){activeReviewKeys=keys;const c=reviewCount(keys);openDialog(title,'<div class="vocab-summary"><span id="vocab-progress">'+c.done+' / '+c.total+' изучено</span></div>'+(goethe?'<p class="review-note">Здесь только слова из твоего словаря, которые входят в <a href="'+GOETHE_WORDLIST_URL+'" target="_blank" rel="noopener noreferrer">список Goethe A2</a>.</p>':'')+'<section class="vocab-section">'+keys.map(k=>vocabRow(k,russianWord(k))).join("")+'</section>')}

function vocabCount(g,j){const list=VOCAB[g]?.[j]||[];let done=0,total=0;list.forEach((a,i)=>a.forEach((_,k)=>{total++;if(isWordDone(g+"-"+j+"-"+i+"-"+k))done++}));const extras=extraList(g+"-"+j);return {done:done+extras.filter(x=>isExtraDone(g+"-"+j,x)).length,total:total+extras.length}}
function wordCount(id){if(id.startsWith("lesson-")){let a=extraList(id);return {done:a.filter(x=>isExtraDone(id,x)).length,total:a.length}}return vocabCount(...id.split("-").map(Number))}
function extraGender(de){const match=de.trim().match(/^(der|die|das)\s+/i);if(isPluralTranslation(de))return "-";return match?({der:"m",die:"f",das:"n"})[match[1].toLowerCase()]:"-"}
function extraRows(id){return extraList(id).map(x=>'<div class="vocab-entry custom-entry" data-gender="'+extraGender(x.de)+'"><label class="vocab-item"><input type="checkbox" data-extra-done="'+x.id+'" data-extra-topic="'+id+'" '+(isExtraDone(id,x)?"checked":"")+'><span>'+escapeAttr(x.ru)+'</span></label><div class="custom-translation"><input class="translation-input" data-extra-de="'+x.id+'" data-extra-topic="'+id+'" value="'+escapeAttr(x.de)+'" placeholder="Перевод" aria-label="Перевод: '+escapeAttr(x.ru)+'" maxlength="500"><button class="custom-delete" data-extra-delete="'+x.id+'" data-extra-topic="'+id+'" aria-label="Удалить '+escapeAttr(x.ru)+'">×</button></div><div class="starter-info extra-reading">'+pronunciationLinks(x.de,ipaFor(x.de))+'</div></div>').join("")}
function customSection(id){if(!extraList(id).length)return "";const lesson=id.startsWith("lesson-");return '<section class="vocab-section custom-section">'+(lesson?'':'<h3>Мои слова</h3>')+'<div id="extra-list">'+extraRows(id)+'</div></section>'}
function updateWordProgress(id){const c=activeReviewKeys?reviewCount(activeReviewKeys):wordCount(id);refreshVisibleChecks();const el=$("#vocab-progress");if(el)el.textContent=c.done+" / "+c.total+" изучено";if(view==="topics"&&examType!==2)refreshTopics();}
function extrasFind(id,key){return extraList(id).find(x=>x.id===key)}
function topicBody(){let g=GROUPS[group];let rows=g.items.map((t,j)=>({t,j,s:topicState(group+"-"+j)})).filter(o=>(filter==="all"||String(o.s)===filter)&&o.t.toLocaleLowerCase("ru").includes(query.toLocaleLowerCase("ru")));return rows.length?rows.map(o=>{
 const id=group+"-"+o.j, mark='<span class="mark">'+["","·","✓"][o.s]+'</span>', title='<span class="topic-title">'+escapeAttr(o.t)+referenceLabel(id)+'</span>';
 if(!VOCAB[group])return '<button class="topic" data-topic="'+id+'" data-state="'+o.s+'" aria-label="'+o.t+' — '+labels[o.s]+'. Изменить статус">'+mark+title+'</button>';
 const c=vocabCount(group,o.j);
 return '<div class="vocab-row"><span class="topic vocab-status" data-state="'+o.s+'" aria-label="'+escapeAttr(o.t)+' — '+labels[o.s]+'">'+mark+'</span><button class="vocab-open" data-vocab="'+id+'">'+title+'<span class="vocab-count">'+c.done+'/'+c.total+' <span aria-hidden="true">›</span></span></button></div>';
 }).join(""):'<p class="empty">Нет подходящих тем.</p>'}
function vocabRow(key,word){const gender=wordGender(key),article=articleText(key);return '<div class="vocab-entry" data-entry="'+key+'" data-gender="'+gender+'"><label class="vocab-item"><input type="checkbox" data-word="'+key+'" '+(isWordDone(key)?"checked":"")+'><span>'+escapeAttr(word)+'</span></label><div class="translation-row"><span class="article-prefix" data-article="'+key+'" '+(article?"":"hidden")+'>'+article+'</span><input class="translation-input" type="text" data-translation="'+key+'" value="'+escapeAttr(translationFor(key))+'" placeholder="Перевод" aria-label="Перевод: '+escapeAttr(word)+'" lang="de" autocomplete="off" spellcheck="false" maxlength="500"></div><div class="starter-info" data-starter="'+key+'">'+wordHints(key)+'</div></div>'}
function openVocab(id){activeReviewKeys=null;const own=id.startsWith("lesson-"),[g,j]=id.split("-").map(Number),list=own?[]:VOCAB[g]?.[j];if(!list)return;const c=wordCount(id);
 openDialog(own?"Мои слова · урок "+id.split("-")[1]:GROUPS[g].items[j],'<div class="vocab-summary"><span id="vocab-progress">'+c.done+' / '+c.total+' изучено</span>'+(own?'<a class="dictionary-shortcut" href="https://ru.pons.com/перевод/русский-немецкий" target="_blank" rel="noopener noreferrer">PONS</a><a class="dictionary-shortcut" href="https://dict.leo.org/немецкий-русский/" target="_blank" rel="noopener noreferrer">LEO</a>':'')+'</div>'+(own?'':sourceField(id))+customSection(id)+list.map((a,i)=>'<section class="vocab-section"><h3>'+["Слова","Словосочетания","Разговорные фразы"][i]+'</h3>'+a.map((word,k)=>vocabRow(id+"-"+i+"-"+k,word)).join("")+'</section>').join(""));

}
function refreshWordColor(key){const entry=document.querySelector('[data-entry="'+key+'"]');if(entry){entry.dataset.gender=wordGender(key);const prefix=entry.querySelector("[data-article]");if(prefix){prefix.textContent=articleText(key);prefix.hidden=!prefix.textContent}const hint=entry.querySelector("[data-starter]");if(hint)hint.innerHTML=wordHints(key)}}
function skillsPanel(){const skills=[["reading","Чтение","Понимаю короткие тексты и объявления"],["listening","Аудирование","Понимаю диалоги и объявления на слух"],["writing","Письмо","Могу написать сообщение или заполнить форму"],["speaking","Говорение","Могу представиться и поддержать разговор"]];return '<section class="skills-panel"><div class="between"><strong>Самооценка</strong></div>'+skills.map(([key,name,desc])=>{const id=homeLevel+"-"+key,s=state.skills[id]||0;return '<button class="skill-row" data-skill="'+id+'" data-state="'+s+'"><span class="skill-title">'+name+'<small>'+desc+'</small></span><span class="skill-state">'+["Проверить","Тренирую","Уверенно"][s]+'</span></button>'}).join("")+'</section>'+checkpointCard(homeLevel)}
function lessonWordReview(){const lists=LISTVIN_LESSONS.filter(l=>extraList("lesson-"+l.n).length);if(!lists.length)return "";const total=lists.reduce((n,l)=>n+extraList("lesson-"+l.n).length,0);return '<details class="lesson-word-review"><summary>Мои слова из учебника · '+total+'</summary>'+lists.map(l=>{const id="lesson-"+l.n,c=wordCount(id);return '<button class="book-topic" data-vocab="'+id+'"><span>Урок '+l.n+' · '+escapeAttr(l.ru)+'</span><small>'+c.done+'/'+c.total+' ›</small></button>'}).join("")+'</details>'}
function topics(){const c=counts(group);return '<div class="exam-tabs" aria-label="Темы к экзамену">'+["Грамматика","Лексика","Навыки"].map((name,i)=>'<button data-exam-type="'+i+'" aria-pressed="'+(examType===i)+'" class="'+(examType===i?"active":"")+'">'+name+'</button>').join("")+'</div>'+(examType===1?goetheReview()+lessonWordReview():'')+(examType===2?skillsPanel():'<section class="topics-panel"><div class="between"><strong id="topic-count">'+c.done+' / '+c.total+' освоено</strong><span id="topic-doing" class="minor">'+c.doing+' изучаю</span></div><div id="topic-bar">'+bar(c.done,c.total)+'</div><div class="topic-tools"><input class="search" id="search" placeholder="Найти тему" aria-label="Найти тему"><select class="topic-filter-mobile" data-topic-filter aria-label="Статус темы">'+["Все","Не изучала","Изучаю","Освоила"].map((label,i)=>{const value=i===0?"all":String(i-1);return '<option value="'+value+'" '+(filter===value?'selected':'')+'>'+label+'</option>'}).join("")+'</select></div><div class="filters" aria-label="Фильтр">'+["Все","Не изучала","Изучаю","Освоила"].map((s,i)=>'<button data-filter="'+(i===0?'all':i-1)+'" class="'+(filter===(i===0?'all':String(i-1))?'active':'')+'">'+s+'</button>').join("")+'</div><div id="topic-list" class="topic-list">'+topicBody()+'</div></section>')}
function progress(){let dates=weekDates(),weekly=dates.reduce((n,d)=>n+minutesFor(d),0),done=GROUPS.reduce((n,_,i)=>n+counts(i).done,0);return '<section class="stats-card"><div class="between"><strong>Всего '+time(sum())+' / 250 ч</strong><span class="minor">31 мая 2027</span></div>'+bar(sum(),TARGET)+'<div class="minor">До подачи документов: '+Math.max(0,calendarNumber(DEADLINE)-calendarNumber(dateKey()))+' дн.</div></section><section class="stats-card"><div class="between"><h2>Темы к экзамену</h2><strong>'+done+' / 133</strong></div>'+bar(done,133)+[0,1,2,3].map(i=>{let c=counts(i);return '<div class="statline"><span>'+GROUPS[i].level+' · '+GROUPS[i].type+'</span><strong>'+c.done+' / '+c.total+'</strong></div>'}).join("")+'</section><section class="stats-card"><div class="between"><h2>Эта неделя</h2><strong>'+time(weekly)+' / 15 ч</strong></div>'+bar(weekly,900)+'<div class="chart">'+dates.map((d,i)=>'<div class="column"><small>'+minutesFor(d)+'</small><i style="height:'+Math.min(76,minutesFor(d)/Math.max(150,...dates.map(minutesFor))*76)+'px"></i><small>'+["Пн","Вт","Ср","Чт","Пт","Сб","Вс"][i]+'</small></div>').join("")+'</div></section><div class="between history-title"><h2>Занятия</h2><button class="primary" data-log>+ Занятие</button></div><section class="stats-card">'+(state.logs.length?[...state.logs].sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id)).map(l=>'<div class="statline"><div><strong>'+formatDate(l.date)+'</strong><div class="minor">'+l.level+' · '+time(l.minutes)+'</div></div><button class="log-edit" data-edit="'+l.id+'">Изменить</button></div>').join(""):'<p class="minor">Пока нет записей.</p>')+'</section>'}
function desktopLessons(){
 if(view!=="book")return "";
 return '<div role="navigation" class="desktop-lessons" aria-label="Уроки учебника"><div class="lesson-list-title">Уроки</div><div class="lesson-list" id="desktop-lesson-list">'+LISTVIN_LESSONS.map(l=>{const current=l.n===state.book.current,done=lessonComplete(l.n);return '<button class="lesson-list-item'+(current?' current':'')+'" data-lesson="'+l.n+'" '+(current?'aria-current="page"':'')+'><span class="lesson-number">'+String(l.n).padStart(2,"0")+'</span><span class="lesson-title">'+escapeAttr(l.ru)+(CHECKPOINTS[l.n]?'<small class="lesson-checkpoint">Проверка '+CHECKPOINTS[l.n]+(state.checkpoints[CHECKPOINTS[l.n]]?.status==='passed'?' ✓':'')+'</small>':'')+'</span>'+(done?'<span class="lesson-done" aria-label="Пройден">✓</span>':'')+'</button>'}).join("")+'</div></div>';
}
function render(){
 if(view==="book"&&app.querySelector("details[data-book-group]"))rememberBookGroups();
 const previousList=$("#desktop-lesson-list"),previousScroll=previousList?.scrollTop;const oldJournal=$("#hours-journal");if(oldJournal)journalOpen=oldJournal.open;
 app.innerHTML='<aside class="workspace-rail">'+timerPanel()+levelControls()+desktopLessons()+'</aside><div class="workspace-content" data-view="'+view+'">'+(storageBlocked?'<p class="note danger">Не удалось открыть сохранённый прогресс. Восстанови его из копии в настройках.</p>':!storageOK?'<p class="note danger">Браузер не сохраняет изменения. Скачай резервную копию в настройках.</p>':recovered?'<p class="note">Восстановлен последний сохранённый прогресс. Исходную копию можно скачать в настройках.</p>':'')+({home,book,topics,progress,blocks:games}[view]())+'</div>';
 if(view==="topics"&&examType!==2)$("#search").value=query;
 const list=$("#desktop-lesson-list"),active=list?.querySelector(".current");if(list&&active&&list.clientHeight){if(previousScroll!==undefined)list.scrollTop=previousScroll;const y=active.offsetTop;if(y<list.scrollTop)list.scrollTop=y;else if(y+active.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=y+active.offsetHeight-list.clientHeight;}
}
function navigate(v){if(v==="progress"){section="hours";v="home";journalOpen=true}else if(v==="home"){section="book";v="book"}view=v;render();window.scrollTo(0,0)}
function refreshTopics(){const el=$("#goethe-count");if(el){const r=reviewCount(goetheKeys());el.textContent=r.done+"/"+r.total+" ›"}const c=counts(group);$("#topic-count").textContent=c.done+" / "+c.total+" освоено";$("#topic-doing").textContent=c.doing+" изучаю";$("#topic-bar").innerHTML=bar(c.done,c.total);$("#topic-list").innerHTML=topicBody()}
function openDialog(title,html){$("#dialog-title").textContent=title;$("#dialog-body").innerHTML=html;modal.showModal()}
function openLog(id){const l=state.logs.find(x=>x.id===id);const slots=[15,30,45,60];if(l&&!slots.includes(l.minutes))slots.push(l.minutes);openDialog(l?"Изменить занятие":"Добавить занятие",'<form id="log-form"><label class="field">Дата<input type="date" name="date" required max="'+dateKey()+'" value="'+(l?l.date:dateKey())+'"></label><label class="field">Уровень<select name="level"><option>A1</option><option '+((l?l.level:view==="home"?homeLevel:sum(state.logs.filter(x=>x.level==="A1"))>=6000?"A2":"A1")==="A2"?"selected":"")+'>A2</option></select></label><label class="field">Минуты'+(l?'<input type="number" name="minutes" required min="1" max="1440" step="1" value="'+l.minutes+'">':'<select name="minutes">'+slots.map(n=>'<option value="'+n+'" '+(n===(l?l.minutes:15)?'selected':'')+'>'+n+' мин</option>').join("")+'</select>')+'</label><button class="primary full" type="submit">Сохранить</button>'+(l?'<button class="secondary full danger" type="button" data-delete="'+l.id+'">Удалить занятие</button>':"")+'</form>');$("#log-form").addEventListener("submit",e=>{e.preventDefault();let f=new FormData(e.target),entry={id:l?l.id:(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)),date:String(f.get("date")),level:String(f.get("level")),minutes:Number(f.get("minutes"))};if(!validDate(entry.date)||entry.date>dateKey()||!Number.isInteger(entry.minutes)||entry.minutes<1||entry.minutes>1440||(!l&&!slots.includes(entry.minutes)))return;state.logs=l?state.logs.map(x=>x.id===l.id?entry:x):[...state.logs,entry];const ok=save();modal.close();render();if(ok)notify("Занятие сохранено")})}
function settings(){openDialog("Настройки",'<div class="settings-layout"><section class="settings-section"><h3>Материалы</h3><div class="settings-resource"><span>Учебник Листвина</span><div class="settings-resource-actions"><a href="'+BOOK_PDF+'" target="_blank" rel="noopener noreferrer">PDF</a><a href="'+BOOK_AUDIO+'" target="_blank" rel="noopener noreferrer">Аудио</a></div></div><div class="settings-resource"><span>Словари</span><div class="settings-resource-actions"><a href="https://ru.pons.com/перевод/русский-немецкий" target="_blank" rel="noopener noreferrer">PONS</a><a href="https://dict.leo.org/немецкий-русский/" target="_blank" rel="noopener noreferrer">LEO</a></div></div><div class="settings-resource"><span>Nicos Weg</span><div class="settings-resource-actions"><a href="https://www.youtube.com/watch?v=4-eDoThe6qo" target="_blank" rel="noopener noreferrer" aria-label="Nicos Weg A1">A1</a><a href="https://www.youtube.com/watch?v=Lg5P2w_Ro1c" target="_blank" rel="noopener noreferrer" aria-label="Nicos Weg A2">A2</a><a href="https://www.youtube.com/watch?v=LkufozluseI" target="_blank" rel="noopener noreferrer" aria-label="Nicos Weg B1">B1</a></div></div></section><section class="settings-section settings-exam"><h3>Goethe A2</h3><a class="settings-link" href="'+checkpointUrl("A2")+'" target="_blank" rel="noopener noreferrer">Пробный экзамен</a><a class="settings-link" href="https://www.goethe.de/ins/ge/en/m/spr/prf/gzsd2.cfm" target="_blank" rel="noopener noreferrer">Экзамен в Грузии</a><a class="settings-link" href="'+GOETHE_WORDLIST_URL+'" target="_blank" rel="noopener noreferrer">Список слов · PDF</a></section><section class="settings-data"><div><h3>Резервная копия</h3><p class="note">Прогресс хранится в этом браузере.</p></div><div class="settings-data-actions"><button class="secondary" id="export">Скачать</button><button class="secondary" id="import">Восстановить</button><input type="file" id="file" accept=".json,application/json" hidden>'+(recoveryRaw||storedRecovery()?'<button class="secondary danger" id="export-raw">Скачать исходную копию</button>':'')+'</div></section><details class="settings-help"><summary>Справка</summary><p class="note">Safari → Поделиться → На экран «Домой».</p><p class="note" id="offline-state">Проверяю доступ без интернета…</p><p class="note">Без интернета: отмечай задания и слова, веди учёт времени, повторяй алфавит и тренируй слова в разделе «Практика».</p><p class="note">Для PDF и аудио учебника, словарей, видео и внешних материалов нужен интернет.</p><a href="./pronunciation-sources.txt" target="_blank" rel="noopener noreferrer">Источники транскрипций</a></details></div>');if(window.matchMedia("(max-width:599px)").matches){
 for(const section of document.querySelectorAll(".settings-layout > .settings-section")){
  const details=document.createElement("details"),heading=section.querySelector("h3"),summary=document.createElement("summary");
  details.className="settings-section settings-collapsible";summary.textContent=heading?.textContent||"";details.appendChild(summary);
  heading?.remove();while(section.firstChild)details.appendChild(section.firstChild);section.replaceWith(details);
 }
 }
 $("#offline-state").textContent=navigator.serviceWorker?.controller?"Приложение сохранено для работы без интернета.":"Чтобы заниматься без интернета, открой приложение онлайн и обнови страницу.";$("#export").onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="Deutsch-Wien-"+dateKey()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};if($("#export-raw"))$("#export-raw").onclick=()=>{const url=URL.createObjectURL(new Blob([recoveryRaw||storedRecovery()],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="Deutsch-Wien-recovery.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};$("#import").onclick=()=>$("#file").click();$("#file").onchange=async e=>{try{let file=e.target.files[0];if(!file)return;let newState=normalize(JSON.parse(await file.text()));if(!confirm("Заменить текущий прогресс сохранённой копией?"))return;state=newState;storageBlocked=false;recovered=false;let ok=save();modal.close();render();if(ok)notify("Прогресс восстановлен")}catch(e){notify("Не удалось открыть резервную копию")}}}
document.addEventListener("click",e=>{const link=e.target.closest("a[data-next-task]");if(link&&view==="book"){const task=document.querySelector('[data-book-task="'+link.dataset.nextTask+'"]');if(task){const group=task.closest("details");if(group)group.open=true;task.scrollIntoView({block:"center"});task.focus({preventScroll:true})}return}const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(Object.hasOwn(d,"admissionPlan")){admissionDialog();return}if(view==="blocks"&&practiceClick(d,b))return;if(view==="blocks"&&gameMode==="blocks"&&blocksClick(d,e.detail===0))return;if(Object.hasOwn(d,"alphabet")){alphabetDialog();return}if(Object.hasOwn(d,"alphabetLetter")){playAlphabetLetter(Number(d.alphabetLetter),b);return}if(d.checkpointJump){const el=$("#checkpoint-"+d.checkpointJump);if(el)el.scrollIntoView({block:"center",behavior:"smooth"});return}if(d.checkResult){checkpointDialog(d.checkResult);return}if(d.undoTimer&&lastTimerLog){state.logs=state.logs.filter(l=>!lastTimerLog.includes(l.id));lastTimerLog=null;save();render();notify("Запись отменена");return}if(d.skill){state.skills[d.skill]=((state.skills[d.skill]||0)+1)%3;save();render();return}if(d.extraDelete&&d.extraTopic){if(confirm("Удалить слово?")){state.extraWords[d.extraTopic]=extraList(d.extraTopic).filter(x=>x.id!==d.extraDelete);save();$("#extra-list").innerHTML=extraRows(d.extraTopic);updateWordProgress(d.extraTopic)}return}if(d.homeLevel){selectHomeLevel(d.homeLevel);render();document.querySelector('[data-home-level="'+homeLevel+'"]').focus({preventScroll:true});return}if(d.timer){timerAction(d.timer);return}if(d.examType!==undefined){examType=Number(d.examType);group=(homeLevel==="A2"?2:0)+Math.min(examType,1);filter="all";query="";render();return}if(d.section){section=d.section;group=(homeLevel==="A2"?2:0)+Math.min(examType,1);filter="all";query="";view=section==="book"?"book":section==="hours"?"home":section==="blocks"?"blocks":"topics";render();window.scrollTo(0,0);document.querySelector('[data-section="'+section+'"]').focus({preventScroll:true});return}if(d.lesson!==undefined){rememberBookGroups();selectLesson(Number(d.lesson));return}if(d.circleLevel){openHourMark(d.circleLevel);return}if(d.hourLevel){addHourMark(d.hourLevel,Number(d.hourMin));return}if(d.nav){navigate(d.nav);return}if(d.group!==undefined){group=Number(d.group);filter="all";query="";navigate("topics");return}if(d.level!==undefined||d.type!==undefined){group=d.level!==undefined?Number(d.level)*2+group%2:Math.floor(group/2)*2+Number(d.type);filter="all";query="";render();return}if(d.filter!==undefined){filter=d.filter;render();return}if("goetheReview" in d){openReferenceReview("Слова из списка Goethe A2",goetheKeys(),true);return}if(d.bookVocab){const [n,i]=d.bookVocab.split("-").map(Number);openReferenceReview("Слова · урок "+n,bookReferenceKeys(n,i));return}if(d.vocab){openVocab(d.vocab);return}if(d.bookGrammar||d.topic){const id=d.bookGrammar||d.topic,originGroup=b.closest("details[data-book-group]")?.dataset.bookGroup;if(!validKeys.has(id)||Number(id.split("-")[0])%2!==0)return;state.topics[id]=(topicState(id)+1)%3;save();if(view==="book")render();else if(view==="topics"&&examType!==2)refreshTopics();const selector=d.bookGrammar?"data-book-grammar":"data-topic",nextButton=document.querySelector((originGroup?'details[data-book-group="'+originGroup+'"] ':"")+"["+selector+'="'+id+'"]');if(nextButton)nextButton.focus({preventScroll:true});return}if("log" in d){openLog();return}if(d.edit){openLog(d.edit);return}if(d.delete){if(confirm("Удалить это занятие?")){state.logs=state.logs.filter(l=>l.id!==d.delete);save();modal.close();render()}return}if(b.id==="settings")settings()});
document.addEventListener("change",e=>{
 if(Object.hasOwn(e.target.dataset,"topicFilter")){filter=e.target.value;render();document.querySelector("[data-topic-filter]")?.focus({preventScroll:true});return}
 const admissionId=e.target.dataset.admissionDone;if(admissionId&&ADMISSION_PLAN.some(([id])=>id===admissionId)){
  const previous=!!state.admission[admissionId];
  if(e.target.checked)state.admission[admissionId]=true;else delete state.admission[admissionId];
  if(!save()){if(previous)state.admission[admissionId]=true;else delete state.admission[admissionId];e.target.checked=previous;return}
  $("#admission-count").textContent=ADMISSION_PLAN.filter(([id])=>state.admission[id]).length+" / "+ADMISSION_PLAN.length;return
 }
 if(e.target.id==="timer-level"){timerLevel=e.target.value;return}
 if(e.target.id==="lesson-select"){rememberBookGroups();selectLesson(Number(e.target.value));return}
 const task=e.target.dataset.bookTask;if(task&&bookTasks(state.book.current).some(t=>t.id===task)){rememberBookGroups();const l=currentLesson();if(e.target.checked)l.done[task]=true;else delete l.done[task];save();render();document.querySelector('[data-book-task="'+task+'"]')?.focus({preventScroll:true});return}


 const ex=e.target.dataset.extraDone;if(ex){const id=e.target.dataset.extraTopic,x=extrasFind(id,ex);if(x){setExtraDone(id,x,e.target.checked);save();updateWordProgress(id)}return}const key=e.target.dataset.word;if(!key)return;setWordDone(key,e.target.checked);save();updateWordProgress(key.split("-").slice(0,2).join("-"))});
document.addEventListener("input",e=>{const ex=e.target.dataset.extraDe;if(ex){const x=extrasFind(e.target.dataset.extraTopic,ex);if(x){x.de=e.target.value.slice(0,500);const entry=e.target.closest(".custom-entry");entry.dataset.gender=extraGender(x.de);const hint=entry.querySelector(".extra-reading");if(hint)hint.innerHTML=pronunciationLinks(x.de,ipaFor(x.de));save();updateWordProgress(e.target.dataset.extraTopic)}return}if(e.target.id==="book-note"){currentLesson().note=e.target.value.slice(0,4000);save();return}const source=e.target.dataset.source;if(source&&validSourceKey(source)){const value=e.target.value.slice(0,2048);if(value.trim())state.sources[source]=value;else delete state.sources[source];const link=document.querySelector('[data-source-link="'+source+'"]'),url=sourceUrl(value);if(link){link.hidden=!url;if(url)link.href=url;else link.removeAttribute("href")}save();return}const key=e.target.dataset.translation;if(key&&validWordKey(key)){const value=e.target.value.slice(0,500);if(value.trim()||Object.hasOwn(DEFAULT_TRANSLATIONS,key))state.translations[key]=value;else delete state.translations[key];save();refreshWordColor(key);updateWordProgress(key.split("-").slice(0,2).join("-"));return}if(e.target.id==="search"){query=e.target.value;$("#topic-list").innerHTML=topicBody()}});
modal.addEventListener("close",()=>{stopAlphabetAudio();activeReviewKeys=null;if(view==="book")render()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!modal.open)render()});
window.addEventListener("storage",e=>{if(e.key===KEY){try{state=e.newValue?normalize(JSON.parse(e.newValue)):blank();storageBlocked=false;storageOK=true;render()}catch{}}});
render();
setInterval(()=>{const el=$("#timer-value");if(el)el.textContent=timerText()},1000);
if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(()=>console.warn("Offline setup unavailable"));
