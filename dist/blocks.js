"use strict";
// Original word-and-grid game. Practice exclusively the user-selected textbook lessons.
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
// User-supplied Listvin vocabulary, arranged by lesson. Only this explicit
// list supplies questions and answers in Blocks; study/exam data is separate.
// To add a lesson, append its numbered list here.
const BLOCKS_VOCAB_VERSION="listvin-user-lessons1-3-v1";
const BLOCKS_LESSON_WORDS={
 1:[
  ["greeting","Guten Tag!","добрый день!","ˈɡuːtən taːk","гу́тэн так"],
  ["greeting","Guten Morgen!","доброе утро!","ˈɡuːtən ˈmɔʁɡn̩","гу́тэн мо́ргэн"],
  ["greeting","Guten Abend!","добрый вечер!","ˈɡuːtən ˈaːbənt","гу́тэн а́бэнт"],
  ["greeting","Hallo!","привет!","haˈloː","халло́"],
  ["greeting","Auf Wiedersehen!","до свидания!","aʊ̯f ˈviːdɐˌzeːən","ауф ви́дазеэн"],
  ["greeting","Tschüs!","пока!","tʃyːs","чюс"],
  ["greeting","Gute Nacht!","спокойной ночи!","ˈɡuːtə naxt","гу́тэ нахт"],
  ["greeting","Entschuldigung!","Извините!","ɛntˈʃʊldɪɡʊŋ","энтшу́льдигунг"],
  ["greeting","bitte","пожалуйста","ˈbɪtə","би́тэ"],
  ["greeting","danke","спасибо","ˈdaŋkə","да́нкэ"],
  ["greeting","Wie bitte?","что, простите? что Вы сказали? / что ты сказал?","viː ˈbɪtə","ви би́тэ"],
  ["greeting","sehr angenehm","очень приятно","zeːɐ̯ ˈanɡəˌneːm","зэа а́нгэнэм"],
  ["verb","heißen","зваться, называться","ˈhaɪ̯sn̩","ха́йсэн"],
  ["verb","arbeiten","работать","ˈaʁbaɪ̯tn̩","а́рбайтэн"],
  ["intro","bei","у, при, в","baɪ̯","бай"],
  ["verb","leben","жить","ˈleːbn̩","ле́бэн"],
  ["adjective","ledig","холостой, незамужняя","ˈleːdɪç","ле́дихь"],
  ["intro","aber","но","ˈaːbɐ","а́ба"],
  ["noun","der Freund","друг","deːɐ̯ fʁɔʏ̯nt","дэа фройнт"],
  ["noun","die Freundin","подруга","diː ˈfʁɔʏ̯ndɪn","ди фро́йндин"],
  ["noun","der Student","студент","deːɐ̯ ʃtuˈdɛnt","дэа штудэ́нт"],
  ["noun","die Studentin","студентка","diː ʃtuˈdɛntɪn","ди штудэ́нтин"],
  ["intro","Ich komme aus …","Я (родом) из …","ɪç ˈkɔmə aʊ̯s","ихь ко́мэ аус …"],
  ["noun","der Schlosser","слесарь","deːɐ̯ ˈʃlɔsɐ","дэа шло́са"],
  ["adjective","verheiratet","женатый / замужняя","fɛɐ̯ˈhaɪ̯ʁaːtət","фэаха́йратэт"],
  ["pronoun","mein","мой","maɪ̯n","майн"],
  ["pronoun","meine","моя","ˈmaɪ̯nə","ма́йнэ"],
  ["noun","der Lehrer","учитель","deːɐ̯ ˈleːʁɐ","дэа ле́ра"],
  ["noun","die Lehrerin","учительница","diː ˈleːʁəʁɪn","ди ле́рэрин"],
  ["intro","Ich bin … Jahre alt","мне … лет","ɪç bɪn ˈjaːʁə alt","ихь бин … я́рэ альт"],
  ["noun","der Schüler","ученик","deːɐ̯ ˈʃyːlɐ","дэа шю́ла"],
  ["noun","die Schülerin","ученица","diː ˈʃyːləʁɪn","ди шю́лэрин"],
  ["intro","momentan","в настоящее время","momɛnˈtaːn","момэнта́н"],
  ["noun","die Hausfrau","домохозяйка","diː ˈhaʊ̯sˌfʁaʊ̯","ди ха́усфрау"],
  ["noun","das Kind","ребенок","das kɪnt","дас кинт"],
  ["adjective","geschieden","разведенный","ɡəˈʃiːdn̩","гэши́дэн"],
  ["pronoun","ich","я","ɪç","ихь"],
  ["pronoun","du","ты","duː","ду"],
  ["pronoun","er","он","eːɐ̯","эа"],
  ["pronoun","sie","она / они","ziː","зи"],
  ["pronoun","es","оно","ɛs","эс"],
  ["pronoun","wir","мы","viːɐ̯","виа"],
  ["pronoun","ihr","вы","iːɐ̯","иа"],
  ["verb","sein","быть","zaɪ̯n","зайн"],
  ["number","null","ноль (0)","nʊl","нуль"],
  ["number","eins","один (1)","aɪ̯ns","айнс"],
  ["number","zwei","два (2)","tsvaɪ̯","цвай"],
  ["number","drei","три (3)","dʁaɪ̯","драй"],
  ["number","vier","четыре (4)","fiːɐ̯","фиа"],
  ["number","fünf","пять (5)","fʏnf","фюнф"],
  ["number","sechs","шесть (6)","zɛks","зэкс"],
  ["number","sieben","семь (7)","ˈziːbn̩","зи́бэн"],
  ["number","acht","восемь (8)","axt","ахт"],
  ["number","neun","девять (9)","nɔʏ̯n","нойн"],
  ["verb","fragen","спрашивать","ˈfʁaːɡn̩","фра́гэн"],
  ["verb","beginnen","начинать","bəˈɡɪnən","бэги́нэн"],
  ["verb","suchen","искать","ˈzuːxn̩","зу́хэн"],
  ["verb","gehen","идти","ˈɡeːən","ге́эн"],
  ["verb","stehen","стоять","ˈʃteːən","ште́эн"],
  ["verb","kommen","приходить","ˈkɔmən","ко́мэн"],
  ["verb","schreiben","писать","ˈʃʁaɪ̯bn̩","шра́йбэн"],
  ["verb","kaufen","покупать","ˈkaʊ̯fn̩","ка́уфэн"],
  ["verb","sagen","говорить","ˈzaːɡn̩","за́гэн"],
  ["verb","trinken","пить","ˈtʁɪŋkn̩","три́нкэн"],
  ["verb","hören","слушать","ˈhøːʁən","хе́рэн"],
  ["verb","spielen","играть","ˈʃpiːlən","шпи́лэн"],
  ["verb","singen","петь","ˈzɪŋən","зи́нгэн"],
  ["verb","kochen","готовить","ˈkɔxn̩","ко́хэн"],
  ["verb","schwimmen","плавать","ˈʃvɪmən","шви́мэн"],
  ["verb","lernen","учить","ˈlɛʁnən","ле́рнэн"],
  ["verb","verstehen","понимать","fɛɐ̯ˈʃteːən","фэаште́эн"],
  ["activity","an der Uni studieren","учиться в университете","an deːɐ̯ ˈuːni ʃtuˈdiːʁən","ан дэа у́ни штуди́рэн"],
  ["adjective","schlank","стройный","ʃlaŋk","шланк"],
  ["adjective","sportlich","спортивный","ˈʃpɔʁtlɪç","шпо́ртлихь"],
  ["adjective","freundlich","дружелюбный","ˈfʁɔʏ̯ntlɪç","фро́йнтлихь"],
  ["activity","Deutsch sprechen","говорить по-немецки","dɔʏ̯tʃ ˈʃpʁɛçn̩","дойч шпрэ́хьэн"],
  ["activity","Englisch sprechen","говорить по-английски","ˈɛŋlɪʃ ˈʃpʁɛçn̩","э́нглиш шпрэ́хьэн"],
  ["intro","natürlich","конечно","naˈtyːɐ̯lɪç","натю́алихь"],
  ["intro","jetzt","сейчас","jɛtst","йэцт"],
  ["intro","zweimal pro Woche","дважды в неделю","ˈtsvaɪ̯maːl pʁoː ˈvɔxə","цва́ймаль про во́хэ"],
  ["verb","besuchen","посещать","bəˈzuːxn̩","бэзу́хэн"],
  ["activity","einen Spanischkurs besuchen","ходить на курсы испанского языка","ˈaɪ̯nən ˈʃpaːnɪʃˌkʊʁs bəˈzuːxn̩","а́йнэн шпа́нишкурс бэзу́хэн"],
  ["intro","noch","еще","nɔx","нох"],
  ["intro","in der Freizeit","в свободное время","ɪn deːɐ̯ ˈfʁaɪ̯ˌtsaɪ̯t","ин дэа фра́йцайт"],
  ["activity","ins Kino gehen","ходить в кино","ɪns ˈkiːno ˈɡeːən","инс ки́но ге́эн"],
  ["activity","ins Café gehen","ходить в кафе","ɪns kaˈfeː ˈɡeːən","инс кафэ́ ге́эн"],
  ["activity","Klavier spielen","играть на пианино","klaˈviːɐ̯ ˈʃpiːlən","клави́а шпи́лэн"],
  ["activity","Gitarre spielen","играть на гитаре","ɡiˈtaʁə ˈʃpiːlən","гита́рэ шпи́лэн"],
  ["activity","Tennis spielen","играть в теннис","ˈtɛnɪs ˈʃpiːlən","тэ́нис шпи́лэн"],
  ["activity","Fußball spielen","играть в футбол","ˈfuːsˌbal ˈʃpiːlən","фу́сбаль шпи́лэн"],
  ["activity","Sport machen","заниматься спортом","ʃpɔʁt ˈmaxn̩","шпорт ма́хэн"],
  ["intro","sehr","очень","zeːɐ̯","зэа"],
  ["activity","am Computer sitzen","сидеть за компьютером","am kɔmˈpjuːtɐ ˈzɪtsn̩","ам компью́та зи́цэн"],
  ["activity","im Internet surfen","«сидеть» в интернете","ɪm ˈɪntɐˌnɛt ˈsœːɐ̯fn̩","им и́нтанэт се́афэн"]
 ],
 2:[
  ["question","Was ist das?","Что это?","vas ɪst das","вас ист дас"],
  ["question","Wer ist das?","Кто это?","veːɐ̯ ɪst das","вэа ист дас"],
  ["question","Wo ist das?","Где это?","voː ɪst das","во ист дас"],
  ["question","Wann ist …?","Когда будет …?","van ɪst","ван ист …"],
  ["question","Wie geht’s?","Как дела?","viː ɡeːts","ви гетс"],
  ["question","Wie geht es Ihnen?","Как у Вас дела?","viː ɡeːt ɛs ˈiːnən","ви гет эс и́нэн"],
  ["question","Wie heißen Sie?","Как Вас зовут?","viː ˈhaɪ̯sn̩ ziː","ви ха́йсэн зи"],
  ["question","Woher kommen Sie?","Откуда Вы (родом)?","voˈheːɐ̯ ˈkɔmən ziː","вохэ́а ко́мэн зи"],
  ["question","Wo wohnen Sie?","Где Вы живете?","voː ˈvoːnən ziː","во во́нэн зи"],
  ["question","Wie alt sind Sie?","Сколько Вам лет?","viː alt zɪnt ziː","ви альт зинт зи"],
  ["question","Was sind Sie von Beruf?","Кто Вы по профессии?","vas zɪnt ziː fɔn bəˈʁuːf","вас зинт зи фон бэру́ф"],
  ["question","Wie lange arbeiten Sie bei …?","Как долго Вы работаете в …?","viː ˈlaŋə ˈaʁbaɪ̯tn̩ ziː baɪ̯","ви ла́нгэ а́рбайтэн зи бай …"],
  ["question","Wie finden Sie …?","Как Вы находите / Как Вам нравится …?","viː ˈfɪndn̩ ziː","ви фи́ндэн зи …"],
  ["question","Was ist los?","Что случилось?","vas ɪst loːs","вас ист лос"],
  ["question","Wie heißt das auf Deutsch?","Как это называется по-немецки?","viː haɪ̯st das aʊ̯f dɔʏ̯tʃ","ви хайст дас ауф дойч"],
  ["noun","der Arzt","врач","deːɐ̯ aːɐ̯tst","дэа аацт"],
  ["noun","die Ärztin","врач","diː ˈɛːɐ̯tstɪn","ди э́ацтин"],
  ["noun","der Buchhalter","бухгалтер","deːɐ̯ ˈbuːxˌhaltɐ","дэа бу́ххальта"],
  ["noun","die Buchhalterin","бухгалтер","diː ˈbuːxˌhaltəʁɪn","ди бу́ххальтэрин"],
  ["noun","der Direktor","директор","deːɐ̯ diˈʁɛktoːɐ̯","дэа дирэ́ктоа"],
  ["noun","die Direktorin","директор","diː diʁɛkˈtoːʁɪn","ди дирэкто́рин"],
  ["noun","der Fahrer","водитель","deːɐ̯ ˈfaːʁɐ","дэа фа́ра"],
  ["noun","die Fahrerin","водитель","diː ˈfaːʁəʁɪn","ди фа́рэрин"],
  ["noun","der Geschäftsmann","предприниматель, бизнесмен","deːɐ̯ ɡəˈʃɛftsˌman","дэа гэшэ́фтсман"],
  ["noun","die Geschäftsfrau","предпринимательница","diː ɡəˈʃɛftsˌfʁaʊ̯","ди гэшэ́фтсфрау"],
  ["noun","der Informatiker","программист","deːɐ̯ ɪnfɔʁˈmaːtɪkɐ","дэа информа́тика"],
  ["noun","die Informatikerin","программист","diː ɪnfɔʁˈmaːtɪkəʁɪn","ди информа́тикэрин"],
  ["noun","der Ingenieur","инженер","deːɐ̯ ɪnʒeˈni̯øːɐ̯","дэа инженье́а"],
  ["noun","die Ingenieurin","инженер","diː ɪnʒeˈni̯øːʁɪn","ди инженье́рин"],
  ["noun","der Journalist","журналист","deːɐ̯ ʒʊʁnaˈlɪst","дэа журнали́ст"],
  ["noun","die Journalistin","журналистка","diː ʒʊʁnaˈlɪstɪn","ди журнали́стин"],
  ["noun","der Koch","повар","deːɐ̯ kɔx","дэа кох"],
  ["noun","die Köchin","повар","diː ˈkœçɪn","ди ке́хьин"],
  ["noun","der Lehrer","учитель","deːɐ̯ ˈleːʁɐ","дэа ле́ра"],
  ["noun","die Lehrerin","учительница","diː ˈleːʁəʁɪn","ди ле́рэрин"],
  ["noun","der Mechaniker","механик","deːɐ̯ meˈçaːnɪkɐ","дэа мэхьа́ника"],
  ["noun","die Mechanikerin","механик","diː meˈçaːnɪkəʁɪn","ди мэхьа́никэрин"],
  ["noun","der Polizist","полицейский","deːɐ̯ poliˈtsɪst","дэа полици́ст"],
  ["noun","die Polizistin","полицейская","diː poliˈtsɪstɪn","ди полици́стин"],
  ["noun","der Sekretär","секретарь","deːɐ̯ zekʁeˈtɛːɐ̯","дэа зэкрэтэ́а"],
  ["noun","die Sekretärin","секретарь","diː zekʁeˈtɛːʁɪn","ди зэкрэтэ́рин"],
  ["noun","der Verkäufer","продавец","deːɐ̯ fɛɐ̯ˈkɔʏ̯fɐ","дэа фэако́йфа"],
  ["noun","die Verkäuferin","продавщица","diː fɛɐ̯ˈkɔʏ̯fəʁɪn","ди фэако́йфэрин"],
  ["interrogative","wer","кто?","veːɐ̯","вэа"],
  ["interrogative","was","что?","vas","вас"],
  ["interrogative","wie","как, каков?","viː","ви"],
  ["interrogative","wann","когда?","van","ван"],
  ["interrogative","wo","где?","voː","во"],
  ["interrogative","wohin","куда?","voˈhɪn","вохи́н"],
  ["interrogative","woher","откуда?","voˈheːɐ̯","вохэ́а"],
  ["number","zehn","десять (10)","tseːn","цэн"],
  ["number","elf","одиннадцать (11)","ɛlf","эльф"],
  ["number","zwölf","двенадцать (12)","tsvœlf","цвельф"],
  ["number","dreizehn","тринадцать (13)","ˈdʁaɪ̯ˌtseːn","дра́йцэн"],
  ["number","vierzehn","четырнадцать (14)","ˈfɪʁˌtseːn","фи́рцэн"],
  ["number","fünfzehn","пятнадцать (15)","ˈfʏnfˌtseːn","фю́нфцэн"],
  ["number","sechzehn","шестнадцать (16)","ˈzɛçˌtseːn","зэ́хьцэн"],
  ["number","siebzehn","семнадцать (17)","ˈziːpˌtseːn","зи́пцэн"],
  ["number","achtzehn","восемнадцать (18)","ˈaxtˌtseːn","а́хтцэн"],
  ["number","neunzehn","девятнадцать (19)","ˈnɔʏ̯nˌtseːn","но́йнцэн"],
  ["number","zwanzig","двадцать (20)","ˈtsvantsɪç","цва́нцихь"],
  ["number","einundzwanzig","двадцать один (21)","ˈaɪ̯nʊntˌtsvantsɪç","а́йнунтцванцихь"],
  ["number","zweiundzwanzig","двадцать два (22)","ˈtsvaɪ̯ʊntˌtsvantsɪç","цва́йунтцванцихь"],
  ["number","dreiundzwanzig","двадцать три (23)","ˈdʁaɪ̯ʊntˌtsvantsɪç","дра́йунтцванцихь"],
  ["number","vierundzwanzig","двадцать четыре (24)","ˈfiːɐ̯ʊntˌtsvantsɪç","фи́аунтцванцихь"],
  ["number","fünfundzwanzig","двадцать пять (25)","ˈfʏnfʊntˌtsvantsɪç","фю́нфунтцванцихь"],
  ["number","sechsundzwanzig","двадцать шесть (26)","ˈzɛksʊntˌtsvantsɪç","зэ́ксунтцванцихь"],
  ["number","siebenundzwanzig","двадцать семь (27)","ˈziːbn̩ʊntˌtsvantsɪç","зи́бэнунтцванцихь"],
  ["number","achtundzwanzig","двадцать восемь (28)","ˈaxtʊntˌtsvantsɪç","а́хтунтцванцихь"],
  ["number","neunundzwanzig","двадцать девять (29)","ˈnɔʏ̯nʊntˌtsvantsɪç","но́йнунтцванцихь"],
  ["number","dreißig","тридцать (30)","ˈdʁaɪ̯sɪç","дра́йсихь"],
  ["number","vierzig","сорок (40)","ˈfɪʁtsɪç","фи́рцихь"],
  ["number","fünfzig","пятьдесят (50)","ˈfʏnftsɪç","фю́нфцихь"],
  ["number","sechzig","шестьдесят (60)","ˈzɛçtsɪç","зэ́хьцихь"],
  ["number","siebzig","семьдесят (70)","ˈziːptsɪç","зи́пцихь"],
  ["number","achtzig","восемьдесят (80)","ˈaxtsɪç","а́хтцихь"],
  ["number","neunzig","девяносто (90)","ˈnɔʏ̯ntsɪç","но́йнцихь"],
  ["number","hundert","сто (100)","ˈhʊndɐt","ху́ндат"],
  ["number","einhundert","сто (100)","ˈaɪ̯nˌhʊndɐt","а́йнхундат"],
  ["verb","sitzen","сидеть","ˈzɪtsn̩","зи́цэн"],
  ["verb","tanzen","танцевать","ˈtantsn̩","та́нцэн"],
  ["verb","heißen","зваться, называться","ˈhaɪ̯sn̩","ха́йсэн"],
  ["verb","reisen","путешествовать","ˈʁaɪ̯zn̩","ра́йзэн"],
  ["verb","schließen","закрывать","ˈʃliːsn̩","шли́сэн"],
  ["verb","finden","находить","ˈfɪndn̩","фи́ндэн"],
  ["verb","baden","купаться","ˈbaːdn̩","ба́дэн"],
  ["verb","arbeiten","работать","ˈaʁbaɪ̯tn̩","а́рбайтэн"],
  ["verb","antworten","отвечать","ˈantvɔʁtn̩","а́нтвортэн"],
  ["verb","öffnen","открывать","ˈœfnən","е́фнэн"]
 ],
 3:[
  ["noun","der Brief","письмо","deːɐ̯ bʁiːf","дэа бриф"],
  ["noun","die Briefe","письма","diː ˈbʁiːfə","ди бри́фэ"],
  ["noun","der Computer","компьютер","deːɐ̯ kɔmˈpjuːtɐ","дэа компью́та"],
  ["noun","die Computer","компьютеры","diː kɔmˈpjuːtɐ","ди компью́та"],
  ["noun","der Koffer","чемодан","deːɐ̯ ˈkɔfɐ","дэа ко́фа"],
  ["noun","die Koffer","чемоданы","diː ˈkɔfɐ","ди ко́фа"],
  ["noun","der Kuli","ручка (шариковая)","deːɐ̯ ˈkuːli","дэа ку́ли"],
  ["noun","die Kulis","ручки (шариковые)","diː ˈkuːlis","ди ку́лис"],
  ["noun","der Schlüssel","ключ","deːɐ̯ ˈʃlʏsl̩","дэа шлю́сэль"],
  ["noun","die Schlüssel","ключи","diː ˈʃlʏsl̩","ди шлю́сэль"],
  ["noun","der Schrank","шкаф","deːɐ̯ ʃʁaŋk","дэа шранк"],
  ["noun","die Schränke","шкафы","diː ˈʃʁɛŋkə","ди шрэ́нкэ"],
  ["noun","der Stuhl","стул","deːɐ̯ ʃtuːl","дэа штуль"],
  ["noun","die Stühle","стулья","diː ˈʃtyːlə","ди штю́лэ"],
  ["noun","der Tisch","стол","deːɐ̯ tɪʃ","дэа тиш"],
  ["noun","die Tische","столы","diː ˈtɪʃə","ди ти́шэ"],
  ["noun","das Auto","автомобиль","das ˈaʊ̯to","дас а́уто"],
  ["noun","die Autos","автомобили","diː ˈaʊ̯tos","ди а́утос"],
  ["noun","das Bett","кровать","das bɛt","дас бэт"],
  ["noun","die Betten","кровати","diː ˈbɛtn̩","ди бэ́тэн"],
  ["noun","das Bild","картин(к)а","das bɪlt","дас бильт"],
  ["noun","die Bilder","картинки / картины","diː ˈbɪldɐ","ди би́льда"],
  ["noun","das Buch","книга","das buːx","дас бух"],
  ["noun","die Bücher","книги","diː ˈbyːçɐ","ди бю́хьа"],
  ["noun","das Fenster","окно","das ˈfɛnstɐ","дас фэ́нста"],
  ["noun","die Fenster","окна","diː ˈfɛnstɐ","ди фэ́нста"],
  ["noun","das Handy","сотовый телефон","das ˈhɛndi","дас хэ́нди"],
  ["noun","die Handys","сотовые телефоны","diː ˈhɛndis","ди хэ́ндис"],
  ["noun","das Haus","дом","das haʊ̯s","дас хаус"],
  ["noun","die Häuser","дома","diː ˈhɔʏ̯zɐ","ди хо́йза"],
  ["noun","das Sofa","диван","das ˈzoːfa","дас зо́фа"],
  ["noun","die Sofas","диваны","diː ˈzoːfas","ди зо́фас"],
  ["noun","das Zimmer","комната","das ˈtsɪmɐ","дас ци́ма"],
  ["noun","die Zimmer","комнаты","diː ˈtsɪmɐ","ди ци́ма"],
  ["noun","die Kamera","(фото)камера","diː ˈkaməʁa","ди ка́мэра"],
  ["noun","die Kameras","(фото)камеры","diː ˈkaməʁas","ди ка́мэрас"],
  ["noun","die Karte","карта","diː ˈkaʁtə","ди ка́ртэ"],
  ["noun","die Karten","карты","diː ˈkaʁtn̩","ди ка́ртэн"],
  ["noun","die Lampe","лампа","diː ˈlampə","ди ла́мпэ"],
  ["noun","die Lampen","лампы","diː ˈlampn̩","ди ла́мпэн"],
  ["noun","die Tasche","сумка","diː ˈtaʃə","ди та́шэ"],
  ["noun","die Taschen","сумки","diː ˈtaʃn̩","ди та́шэн"],
  ["noun","die Tür","дверь","diː tyːɐ̯","ди тюа"],
  ["noun","die Türen","двери","diː ˈtyːʁən","ди тю́рэн"],
  ["noun","die Uhr","часы","diː uːɐ̯","ди уа"],
  ["noun","die Uhren","часы (мн. ч.)","diː ˈuːʁən","ди у́рэн"],
  ["noun","die Wohnung","квартира","diː ˈvoːnʊŋ","ди во́нунг"],
  ["noun","die Wohnungen","квартиры","diː ˈvoːnʊŋən","ди во́нунгэн"],
  ["noun","die Zeitung","газета","diː ˈtsaɪ̯tʊŋ","ди ца́йтунг"],
  ["noun","die Zeitungen","газеты","diː ˈtsaɪ̯tʊŋən","ди ца́йтунгэн"],
  ["adjective","hell","светлый","hɛl","хэль"],
  ["adjective","dunkel","темный","ˈdʊŋkl̩","ду́нкэль"],
  ["adjective","gut","хороший","ɡuːt","гут"],
  ["adjective","schlecht","плохой","ʃlɛçt","шлэхьт"],
  ["adjective","teuer","дорогой","ˈtɔʏ̯ɐ","то́йа"],
  ["adjective","billig","дешевый","ˈbɪlɪç","би́лихь"],
  ["adjective","neu","новый","nɔʏ̯","ной"],
  ["adjective","alt","старый","alt","альт"],
  ["adjective","groß","большой","ɡʁoːs","грос"],
  ["adjective","klein","маленький","klaɪ̯n","кляйн"],
  ["adjective","voll","полный","fɔl","фоль"],
  ["adjective","leer","пустой","leːɐ̯","леа"],
  ["verb","mieten","снимать, арендовать","ˈmiːtn̩","ми́тэн"],
  ["activity","eine Wohnung mieten","снимать квартиру","ˈaɪ̯nə ˈvoːnʊŋ ˈmiːtn̩","а́йнэ во́нунг ми́тэн"],
  ["adjective","gemütlich","уютный","ɡəˈmyːtlɪç","гэмю́тлихь"],
  ["noun","die Küche","кухня","diː ˈkʏçə","ди кю́хьэ"],
  ["noun","die Küchen","кухни","diː ˈkʏçn̩","ди кю́хьэн"],
  ["noun","das Bad","ванная","das baːt","дас бат"],
  ["noun","die Bäder","ванные","diː ˈbɛːdɐ","ди бэ́да"],
  ["noun","das Wohnzimmer","гостиная","das ˈvoːnˌtsɪmɐ","дас во́нцима"],
  ["noun","die Wohnzimmer","гостиные","diː ˈvoːnˌtsɪmɐ","ди во́нцима"],
  ["noun","der Sessel","кресло","deːɐ̯ ˈzɛsl̩","дэа зэ́сэль"],
  ["noun","die Sessel","кресла","diː ˈzɛsl̩","ди зэ́сэль"],
  ["adjective","modern","современный","moˈdɛʁn","модэ́рн"],
  ["noun","das Schlafzimmer","спальня","das ˈʃlaːfˌtsɪmɐ","дас шла́фцима"],
  ["noun","die Schlafzimmer","спальни","diː ˈʃlaːfˌtsɪmɐ","ди шла́фцима"],
  ["intro","ziemlich","довольно, достаточно","ˈtsiːmlɪç","ци́млихь"],
  ["noun","der Herd","плита","deːɐ̯ heːɐ̯t","дэа хэат"],
  ["noun","die Herde","плиты","diː ˈheːɐ̯də","ди хэ́адэ"],
  ["noun","der Kühlschrank","холодильник","deːɐ̯ ˈkyːlˌʃʁaŋk","дэа кю́льшранк"],
  ["noun","die Kühlschränke","холодильники","diː ˈkyːlˌʃʁɛŋkə","ди кю́льшрэнкэ"],
  ["noun","die Badewanne","ванна","diː ˈbaːdəˌvanə","ди ба́дэванэ"],
  ["noun","die Badewannen","ванны","diː ˈbaːdəˌvanən","ди ба́дэванэн"],
  ["noun","die Dusche","душ","diː ˈduːʃə","ди ду́шэ"],
  ["noun","die Duschen","души","diː ˈduːʃn̩","ди ду́шэн"],
  ["noun","die Toilette","туалет","diː to̯aˈlɛtə","ди туалэ́тэ"],
  ["noun","die Toiletten","туалеты","diː to̯aˈlɛtn̩","ди туалэ́тэн"],
  ["noun","die Waschmaschine","стиральная машина","diː ˈvaʃmaˌʃiːnə","ди ва́шмашинэ"],
  ["noun","die Waschmaschinen","стиральные машины","diː ˈvaʃmaˌʃiːnən","ди ва́шмашинэн"],
  ["verb","kosten","стоить","ˈkɔstn̩","ко́стэн"],
  ["noun","der Monat","месяц","deːɐ̯ ˈmoːnat","дэа мо́нат"],
  ["noun","die Monate","месяцы","diː ˈmoːnatə","ди мо́натэ"],
  ["pronoun","dies","этот","diːs","дис"]
 ]
};
// The current textbook lesson is the upper bound for every practice mode.
function blocksWordPool(maxLesson=state.book.current){
 if(typeof practiceSongId!=="undefined"&&practiceSongId)return songPool(practiceSongId);
 const byGerman=new Map();
 for(const [lesson,rows] of Object.entries(BLOCKS_LESSON_WORDS)){if(Number(lesson)>maxLesson)continue;for(const [kind,de,ru,ipa,reading] of rows){
  const key=normalizedWord(de),meaning=normalizedWord(ru);if(!key||!meaning)continue;
  const existing=byGerman.get(key);
  if(existing){if(!existing.lessons.includes(Number(lesson)))existing.lessons.push(Number(lesson));continue}
  byGerman.set(key,{key,de,ru,ipa,reading,kind,lesson:Number(lesson),lessons:[Number(lesson)],meanings:[meaning]});
 }}
 return [...byGerman.values()];
}
function blocksCountLabel(count){const last=count%10,teen=count%100>=11&&count%100<=14;return count+" "+(!teen&&last===1?"слово и фраза":!teen&&last>=2&&last<=4?"слова и фразы":"слов и фраз")}
function blocksLessonLabel(maxLesson=state.book.current){
 if(typeof practiceSongId!=="undefined"&&practiceSongId)return songById(practiceSongId)?.title||"Песня";
 const lessons=Object.keys(BLOCKS_LESSON_WORDS).map(Number).filter(n=>n<=maxLesson).sort((a,b)=>a-b);
 return lessons.length===1?"Урок "+lessons[0]:"Уроки "+lessons.join(", ");
}
const BLOCKS_EQUIVALENT=[["momentan","jetzt"],["tschüs","auf wiedersehen"],["wie geht’s","wie geht es ihnen"],["hundert","einhundert"],["der geschäftsmann","die geschäftsfrau"],["der journalist","die journalistin"],["der polizist","die polizistin"],["der verkäufer","die verkäuferin"],["der lehrer","die lehrerin"],["die uhr","die uhren"]];
function blocksSimilar(a,b){return a.key!==b.key&&((a.family&&b.family&&a.family===b.family)||BLOCKS_EQUIVALENT.some(group=>group.includes(a.key)&&group.includes(b.key)))}
function blocksChoices(pool,word,random=Math.random){
 const used=new Set(word.meanings),out=[];
 const others=pool.filter(x=>x.key!==word.key&&!blocksSimilar(x,word));
 const candidates=[...blocksShuffle(others.filter(x=>x.kind===word.kind),random),...blocksShuffle(others.filter(x=>x.kind!==word.kind),random)];
 for(const x of candidates){const meaning=normalizedWord(x.ru);if(used.has(meaning))continue;used.add(meaning);out.push(x.ru);if(out.length===3)break}
 if(out.length!==3)return null;
 return blocksShuffle([word.ru,...out],random);
}
function blocksEligible(pool){return pool.filter(w=>{const options=new Set();for(const x of pool){if(x.key===w.key||blocksSimilar(x,w))continue;const meaning=normalizedWord(x.ru);if(!w.meanings.includes(meaning))options.add(meaning);if(options.size>=3)return true}return false})}
function blocksQuestion(g,pool,random=Math.random){
 const eligible=blocksEligible(pool);if(!eligible.length)return null;
 let choices=eligible.filter(w=>!g.used.includes(w.key));
 if(!choices.length){const last=g.question?.key;g.used=[];choices=eligible.length>1?eligible.filter(w=>w.key!==last):eligible}
 const word=choices[Math.floor(random()*choices.length)],options=blocksChoices(pool,word,random);
 if(!options)return null;
 g.used.push(word.key);
 return {key:word.key,de:word.de,ru:word.ru,options,correct:options.indexOf(word.ru),wrong:[]};
}
function blocksNewGame(){return {bank:BLOCKS_VOCAB_VERSION,board:Array(BLOCKS_SIZE*BLOCKS_SIZE).fill(0),score:0,phase:"quiz",pieces:[null,null,null],selected:null,question:null,used:[],answered:0,lines:0,gain:0}}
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
// Treat rotations and reflections of the same silhouette as one family.
function blocksShapeFamily(cells){
 const variants=[];
 for(let flip=0;flip<2;flip++)for(let rotation=0;rotation<4;rotation++){
  const transformed=cells.map(([row,col])=>{let r=row,c=flip?-col:col;for(let i=0;i<rotation;i++)[r,c]=[c,-r];return [r,c]});
  const minRow=Math.min(...transformed.map(([r])=>r)),minCol=Math.min(...transformed.map(([,c])=>c));
  variants.push(transformed.map(([r,c])=>(r-minRow)+","+(c-minCol)).sort().join(";"));
 }
 return variants.sort()[0];
}
const BLOCKS_SHAPE_FAMILIES=(()=>{
 const map=new Map();BLOCKS_SHAPES.forEach((cells,index)=>{const key=blocksShapeFamily(cells);if(!map.has(key))map.set(key,[]);map.get(key).push(index)});return [...map.values()];
})();
function blocksDeal(random=Math.random){
 return blocksShuffle(BLOCKS_SHAPE_FAMILIES,random).slice(0,3).map(family=>family[Math.floor(random()*family.length)]);
}
function blocksAnswer(g,index,random=Math.random){
 if(g.phase!=="quiz"||!g.question||!Number.isInteger(index)||index<0||index>=4||g.question.wrong.includes(index)||g.question.revealed)return false;
 if(index!==g.question.correct){g.question.wrong.push(index);return false}
 g.answered++;g.gain=0;g.pieces=blocksDeal(random);g.selected=null;g.phase=blocksAnyFit(g)?"place":"over";return true;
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
  g.selected=null;if(!blocksAnyFit(g))g.phase="over"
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
function blocksStoreKey(){return BLOCKS_STORE+(typeof practiceSongId!=="undefined"&&practiceSongId?"-song-"+practiceSongId:"")}
function blocksLoad(){
 if(blocksLoaded)return;blocksLoaded=true;
 try{const data=JSON.parse(localStorage.getItem(blocksStoreKey())||"null");if(data){if(Number.isSafeInteger(data.best)&&data.best>=0)blocksBest=data.best;if(blocksValidGame(data.game)){blocksGame=data.game;blocksGame.selected=null}}}catch{}
}
function blocksSave(){
 if(blocksGame)blocksBest=Math.max(blocksBest,blocksGame.score);
 try{localStorage.setItem(blocksStoreKey(),JSON.stringify({best:blocksBest,game:blocksGame}))}catch{}
}
function blocksEnsure(pool){
 blocksLoad();
 if(!blocksEligible(pool).length)return;
 if(!blocksGame)blocksGame=blocksNewGame();
 const g=blocksGame;
 if(g.bank!==BLOCKS_VOCAB_VERSION){
  // Preserve the grid, points, record and already reviewed words when
  // more user-supplied lessons are appended. Discard only the legacy bank.
  if(typeof g.bank==="string"&&g.bank.startsWith("listvin-user-")){
   const keys=new Set(pool.map(w=>w.key));g.used=g.used.filter(key=>keys.has(key));
  }else{g.used=[];g.question=null}
  g.bank=BLOCKS_VOCAB_VERSION;blocksSave();
 }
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
 return '<div class="blocks-board" role="img" aria-label="Игровое поле 8 на 8 · занято '+g.board.filter(Boolean).length+' клеток">'+g.board.map((v,i)=>'<span class="blocks-cell'+(v?' blocks-color-'+v:'')+'" data-block-cell="'+i+'" aria-hidden="true"></span>').join("")+'</div>';
}
function blocksTray(g){
 return '<div class="blocks-tray" aria-label="Фигуры">'+g.pieces.map((shape,i)=>{
 if(shape===null)return '<div class="blocks-piece-slot blocks-placeholder" aria-hidden="true"></div>';
 const available=g.phase==="place",fits=available&&blocksFits(g.board,shape);
 return '<div class="blocks-piece-slot"><button type="button" class="blocks-piece'+(!fits?' unavailable':'')+'" data-block-piece="'+i+'" '+(available?'':'disabled')+' aria-label="Фигура '+(i+1)+(fits?', для клавиатуры: Enter — взять, стрелки — переместить, Enter — поставить':', нет свободного места')+'">'+blocksMini(shape,i+1)+'</button></div>'
 }).join("")+'</div>';
}
function blocksQuestionReading(q){
 const word=blocksWordPool().find(w=>w.key===q.key||w.de===q.de);
 if(!word)return "";
 return '<span class="blocks-ipa" lang="de-fonipa" title="IPA · словарное произношение">['+escapeAttr(word.ipa)+']</span><span class="blocks-russian-reading" lang="ru" title="Приблизительное произношение русскими буквами">≈ '+escapeAttr(word.reading)+'</span>';
}
function blocksQuiz(g,pool){
 if(g.phase==="over")return '<div class="blocks-quiz"><div class="blocks-question blocks-ending"><span class="blocks-correct">✓ Верно</span>'+blocksTray(g)+'<div class="blocks-end-message" role="status"><h3>Нет места для фигур</h3><div class="blocks-result"><span>Верных ответов: '+g.answered+'</span></div><button type="button" class="primary full" data-block-new>Играть ещё</button></div></div></div>';
 if(g.phase==="place")return '<div class="blocks-quiz"><div class="blocks-question blocks-placement"><span class="blocks-correct">✓ Верно</span><h3>Перетащи фигуры</h3>'+blocksTray(g)+'</div></div>';
 const q=g.question;if(!q)return '<div class="blocks-quiz"><p class="note">Пока нет слов для продолжения игры.</p></div>';
 if(q.revealed)return '<div class="blocks-quiz"><div class="blocks-question"><div class="blocks-word"><h3 lang="de" tabindex="-1" data-block-prompt>'+escapeAttr(q.de)+'</h3>'+blocksQuestionReading(q)+'</div><div class="practice-reveal" role="status">'+escapeAttr(q.ru)+'</div><button type="button" class="primary full" data-block-next>Следующее слово</button></div></div>';
 return '<div class="blocks-quiz"><div class="blocks-question"><span class="minor blocks-instruction">Выбери перевод</span><div class="blocks-word"><h3 lang="de" tabindex="-1" data-block-prompt>'+escapeAttr(q.de)+'</h3>'+blocksQuestionReading(q)+'</div><div class="blocks-answers">'+q.options.map((answer,i)=>'<button type="button" data-block-answer="'+i+'" '+(q.wrong.includes(i)?'class="wrong" disabled':'')+'>'+escapeAttr(answer)+'</button>').join("")+'</div><p class="blocks-feedback" role="status">'+(q.wrong.length?'Попробуй ещё раз.':'')+'</p><button type="button" class="text-button practice-skip" data-block-skip>Не знаю перевод</button></div></div>';
}
function blocks(){
 const pool=blocksWordPool(),eligible=blocksEligible(pool);blocksEnsure(pool);
 const g=blocksGame;
 if(!eligible.length)return '<section class="blocks-empty"><div class="between"><h2>Блоки</h2><span class="minor">'+pool.length+' слов</span></div><p class="note">В текущем и предыдущих уроках пока недостаточно слов для практики.</p><button class="text-button" data-section="book">К учебнику</button></section>';
 return '<section class="blocks-panel" data-phase="'+g.phase+'"><div class="blocks-header"><div><h2>Блоки</h2><p class="minor">'+blocksLessonLabel()+' · '+blocksCountLabel(pool.length)+'</p></div><div class="blocks-score"><div><span>Очки</span><strong>'+g.score+'</strong></div><div><span>Рекорд</span><strong>'+blocksBest+'</strong></div></div></div>'+
 '<div class="blocks-layout">'+blocksQuiz(g,pool)+'<div class="blocks-play"><div class="blocks-board-wrap">'+blocksBoard(g)+'</div><div class="blocks-under"><p class="minor" id="blocks-status" role="status">'+(g.gain?'+'+g.gain+' очков':'')+'</p>'+(g.phase==="over"?'':'<button class="text-button blocks-reset" type="button" data-block-new aria-label="Начать новую игру">Новая игра</button>')+'</div></div></div></section>';
}
function blocksRefresh(focus){
 if(view!=="blocks")return;
 blocksStopKeyboard();
 const panel=document.querySelector('.workspace-content[data-view="blocks"]');if(!panel){render();return}
 panel.innerHTML=games();
 if(focus){const el=panel.querySelector(focus);if(blocksGame?.phase==="over"&&el){setTimeout(()=>{if(view==="blocks"&&el.isConnected&&document.activeElement===document.body)el.focus({preventScroll:true})},1150)}else el?.focus({preventScroll:true})}
}
function blocksPreviewAt(r,c,index){
 document.querySelectorAll(".blocks-cell.preview").forEach(el=>el.classList.remove("preview"));
 const g=blocksGame;if(!g||g.phase!=="place"||!Number.isInteger(index)||g.pieces[index]==null||!Number.isInteger(r)||!Number.isInteger(c))return;
 const shape=g.pieces[index];if(!blocksCanPlace(g.board,shape,r,c))return;
 for(const [y,x] of BLOCKS_SHAPES[shape]){
  const row=r+y,col=c+x;if(row<0||col<0||row>=BLOCKS_SIZE||col>=BLOCKS_SIZE)continue;
  document.querySelector('[data-block-cell="'+(row*BLOCKS_SIZE+col)+'"]')?.classList.add("preview");
 }
}
function blocksTryAt(index,row,col,keyboard=false){
 const g=blocksGame;if(!g||g.phase!=="place"||g.pieces[index]==null)return false;
 if(!blocksPlace(g,index,row,col,blocksWordPool())){
  const el=document.querySelector("#blocks-status");if(el)el.textContent="Здесь фигура не помещается.";return false
 }
 blocksSave();blocksRefresh(keyboard?(g.phase==="place"?"[data-block-piece]:not([disabled])":g.phase==="quiz"?"[data-block-prompt]":"[data-block-new]"):null);return true;
}
function blocksClick(d,keyboard=false){
 const g=blocksGame;
 if(Object.hasOwn(d,"blockSkip")&&g?.phase==="quiz"&&g.question){g.question.revealed=true;blocksSave();blocksRefresh(keyboard?"[data-block-next]":null);return true}
 if(Object.hasOwn(d,"blockNext")&&g?.phase==="quiz"&&g.question?.revealed){g.question=blocksQuestion(g,blocksWordPool());blocksSave();blocksRefresh(keyboard?"[data-block-prompt]":null);return true}
 if(Object.hasOwn(d,"blockNew")){
  if(g&&g.phase!=="over"&&(g.answered>0||g.score>0)&&!confirm("Начать новую игру? Текущий результат останется в рекорде."))return true;
  blocksGame=blocksNewGame();blocksGame.question=blocksQuestion(blocksGame,blocksWordPool());blocksFocusCell=0;blocksSave();blocksRefresh(keyboard?"[data-block-prompt]":null);return true
 }
 if(Object.hasOwn(d,"blockAnswer")&&g){const index=Number(d.blockAnswer),wasCorrect=blocksAnswer(g,index);blocksSave();blocksRefresh(keyboard?(wasCorrect?(g.phase==="place"?"[data-block-piece]":"[data-block-new]"):'[data-block-answer]:not([disabled])'):null);return true}
 if(Object.hasOwn(d,"blockPiece")||Object.hasOwn(d,"blockCell"))return true;
 return false;
}
// Pointer-based drag; the grabbed occupied tile is retained when the preview
// expands to the actual board tile size. No native HTML drag image/card.
let blocksDrag=null,blocksSuppressClick=0,blocksKeyboard=null;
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
 // A drop is also accepted within a small fringe outside the grid, so
 // letting go near the outer cells is as easy as letting go in the middle.
 const fringeX=geo.stepX*.65,fringeY=geo.stepY*.65;
 const inside=x>=geo.x-fringeX&&x<=geo.right+fringeX&&y>=geo.y-fringeY&&y<=geo.bottom+fringeY;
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
// A local magnetic search, measured in cell widths rather than pixels. Never
// jump across the board or place a piece when released outside it.
function blocksNearestFit(board,shape,geo,pos,radius=1.4){
 if(!pos.inside)return null;
 const r=(pos.top-geo.y)/geo.stepY,c=(pos.left-geo.x)/geo.stepX;
 let best=null,bestDistance=radius*radius+1e-9;
 for(let row=Math.max(0,Math.ceil(r-radius));row<=Math.min(BLOCKS_SIZE-1,Math.floor(r+radius));row++){
  for(let col=Math.max(0,Math.ceil(c-radius));col<=Math.min(BLOCKS_SIZE-1,Math.floor(c+radius));col++){
   const distance=(row-r)**2+(col-c)**2;
   if(distance>=bestDistance||!blocksCanPlace(board,shape,row,col))continue;
   bestDistance=distance;best={row,col,snapX:geo.x+col*geo.stepX,snapY:geo.y+row*geo.stepY};
  }
 }
 return best;
}
function blocksResolveFit(d,geo,pos){
 const radius=d.pointerType==="touch"?2:1.75;
 const next=blocksNearestFit(blocksGame.board,d.shape,geo,pos,radius);
 const old=d.fit;
 if(!pos.inside||!old||!blocksCanPlace(blocksGame.board,d.shape,old.row,old.col))return next;
 // Hysteresis around the cell boundary: tiny shakes do not make a
 // highlighted legal position jitter between two neighbouring cells.
 const r=(pos.top-geo.y)/geo.stepY,c=(pos.left-geo.x)/geo.stepX;
 const oldDistance=Math.hypot(old.row-r,old.col-c);
 const nextDistance=next?Math.hypot(next.row-r,next.col-c):Infinity;
 if(oldDistance<=radius&&(!next||oldDistance<=nextDistance+.18)){
  return {row:old.row,col:old.col,snapX:geo.x+old.col*geo.stepX,snapY:geo.y+old.row*geo.stepY};
 }
 return next;
}
function blocksMoveGhost(d,x,y){
 const geo=blocksBoardGeometry();if(!geo)return null;
 if(!d.ghost)blocksMakeGhost(d,geo);
 const pos=blocksDragPosition(geo,d.grab,x,y),fit=blocksResolveFit(d,geo,pos);
 d.fit=fit;d.lastX=x;d.lastY=y;d.geo=geo;
 d.ghost.classList.toggle("floating",!fit);
 d.ghost.style.left=(fit?fit.snapX:pos.left)+"px";d.ghost.style.top=(fit?fit.snapY:pos.top)+"px";
 if(fit)blocksPreviewAt(fit.row,fit.col,d.index);else blocksPreviewAt(null,null);
 return {...pos,...fit,valid:!!fit};
}
function blocksDropTarget(d,x,y){
 const geo=blocksBoardGeometry();if(!geo)return null;
 const old=d.fit,near=old&&Number.isFinite(d.lastX)&&Math.hypot((x-d.lastX)/geo.stepX,(y-d.lastY)/geo.stepY)<=.85;
 // Commit exactly the visible green preview on release. Safari/trackpads
 // can report a slightly different final pointer coordinate than the last
 // move, so do not recompute and lose that visible target.
 if(near&&blocksCanPlace(blocksGame.board,d.shape,old.row,old.col))return old;
 const pos=blocksDragPosition(geo,d.grab,x,y);
 return blocksResolveFit(d,geo,pos);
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
 const source=e.target.closest?.("[data-block-piece]");
 if(!source||blocksGame?.phase!=="place"||source.disabled)return;
 // Allow the whole invisible piece hit area, including gaps between its
 // occupied tiles. Anchor to the nearest occupied tile, not an empty cell.
 let tile=e.target.closest?.(".blocks-mini-cell");
 if(!tile){
  let best=Infinity;
  for(const candidate of source.querySelectorAll(".blocks-mini-cell")){
   const r=candidate.getBoundingClientRect(),dx=Math.max(r.left-e.clientX,0,e.clientX-(r.left+r.width)),dy=Math.max(r.top-e.clientY,0,e.clientY-(r.top+r.height)),distance=dx*dx+dy*dy;
   if(distance<best){best=distance;tile=candidate}
  }
 }
 if(!tile)return;
 const index=Number(source.dataset.blockPiece),shape=blocksGame.pieces[index];
 if(shape==null)return;
 blocksStopKeyboard();
 const rect=tile.getBoundingClientRect();if(!rect.width||!rect.height)return;
 const grab={row:Number(tile.dataset.pieceRow),col:Number(tile.dataset.pieceCol),fx:Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width)),fy:Math.max(0,Math.min(1,(e.clientY-rect.top)/rect.height))};
 blocksDrag={id:e.pointerId,index,shape,source,capture:source,pointerType:e.pointerType,grab,startX:e.clientX,startY:e.clientY,ghost:null,moved:false,fit:null,lastX:null,lastY:null};
 try{source.setPointerCapture(e.pointerId)}catch{}
 e.preventDefault();
},{passive:false});
window.addEventListener("pointermove",e=>{
 const d=blocksDrag;if(!d||e.pointerId!==d.id)return;
 if(view!=="blocks"||!d.source.isConnected||blocksGame?.phase!=="place"||blocksGame.pieces[d.index]!==d.shape){blocksStopDrag();return}
 if(!d.moved&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<3)return;
 d.moved=true;e.preventDefault();blocksMoveGhost(d,e.clientX,e.clientY)
},{passive:false,capture:true});
window.addEventListener("pointerup",e=>{
 const d=blocksDrag;if(!d||e.pointerId!==d.id)return;
 if(!d.moved&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>=3)d.moved=true;
 const fit=d.moved&&view==="blocks"&&d.source.isConnected&&blocksGame?.phase==="place"&&blocksGame.pieces[d.index]===d.shape?blocksDropTarget(d,e.clientX,e.clientY):null;
 if(d.moved){blocksSuppressClick=Date.now()+350;e.preventDefault()}
 blocksStopDrag();
 if(fit){blocksTryAt(d.index,fit.row,fit.col)}

},{passive:false,capture:true});
window.addEventListener("pointercancel",e=>{if(blocksDrag?.id===e.pointerId)blocksStopDrag()},{capture:true});
// Pointer capture may be transferred by the browser; window listeners still track the gesture.
window.addEventListener("blur",()=>{blocksStopDrag();blocksStopKeyboard()});
document.addEventListener("click",e=>{if(blocksSuppressClick>Date.now()&&e.detail!==0&&e.target.closest?.(".blocks-panel")){blocksSuppressClick=0;e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener("dragstart",e=>{if(e.target.closest?.(".blocks-piece"))e.preventDefault()});
window.addEventListener("resize",()=>{blocksStopDrag();blocksStopKeyboard()});
document.addEventListener("visibilitychange",()=>{if(document.hidden){blocksStopDrag();blocksStopKeyboard()}});
// Keyboard equivalent: pick up with Enter/Space, move with arrows, drop with Enter.
// Pointer clicks on either the board or a shape never place anything.
function blocksStopKeyboard(){
 if(!blocksKeyboard)return;
 blocksKeyboard.source?.classList.remove("keyboard-dragging");blocksKeyboard=null;blocksPreviewAt(null,null);
}
function blocksKeyboardPreview(){
 const d=blocksKeyboard;if(!d)return;
 blocksPreviewAt(d.row,d.col,d.index);const status=document.querySelector("#blocks-status");
 if(status)status.textContent="Строка "+(d.row+1)+", столбец "+(d.col+1)+(blocksCanPlace(blocksGame.board,d.shape,d.row,d.col)?" · Enter: поставить":" · здесь нет места");
}
document.addEventListener("keydown",e=>{
 if(view!=="blocks")return;
 if(e.key==="Escape"){if(blocksDrag){blocksStopDrag();e.preventDefault()}if(blocksKeyboard){blocksStopKeyboard();e.preventDefault()}return}
 if(blocksDrag)return;
 const source=e.target.closest?.("[data-block-piece]"),activate=e.key==="Enter"||e.key===" ";
 if(!source||blocksGame?.phase!=="place")return;
 const index=Number(source.dataset.blockPiece),shape=blocksGame.pieces[index];if(shape==null)return;
 if(blocksKeyboard&&(blocksKeyboard.index!==index||!blocksKeyboard.source.isConnected))blocksStopKeyboard();
 if(activate){
  e.preventDefault();
  if(blocksKeyboard){
   const d=blocksKeyboard;
   if(blocksCanPlace(blocksGame.board,d.shape,d.row,d.col)){blocksStopKeyboard();blocksTryAt(d.index,d.row,d.col,true)}
   else blocksKeyboardPreview();
  }else{
   let first=null;
   for(let r=0;r<BLOCKS_SIZE&&!first;r++)for(let c=0;c<BLOCKS_SIZE;c++)if(blocksCanPlace(blocksGame.board,shape,r,c)){first={row:r,col:c};break}
   if(!first)return;
   blocksKeyboard={index,shape,source,...first};source.classList.add("keyboard-dragging");blocksKeyboardPreview();
  }
  return
 }
 if(!blocksKeyboard)return;
 const offset={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];if(!offset)return;
 e.preventDefault();const d=blocksKeyboard,shapeCells=BLOCKS_SHAPES[d.shape],maxRow=BLOCKS_SIZE-1-Math.max(...shapeCells.map(x=>x[0])),maxCol=BLOCKS_SIZE-1-Math.max(...shapeCells.map(x=>x[1]));
 // Move along the requested direction until another valid placement is found.
 for(let row=d.row+offset[0],col=d.col+offset[1];row>=0&&row<=maxRow&&col>=0&&col<=maxCol;row+=offset[0],col+=offset[1]){
  if(blocksCanPlace(blocksGame.board,d.shape,row,col)){d.row=row;d.col=col;blocksKeyboardPreview();break}
 }
});
document.addEventListener("focusout",e=>{if(blocksKeyboard&&e.target===blocksKeyboard.source&&!e.relatedTarget?.closest?.("[data-block-piece]"))blocksStopKeyboard()});
