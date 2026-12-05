"use strict";
const main = document.querySelector("main");
const key = "wiskundeclub.voortgang.v1";
const ids = tasks.flatMap((group,t)=>group.map((_,n)=>t+"-"+n));
let saved = true;
function readScore(){
  try {
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    return new Set(Array.isArray(list) ? list.filter(id=>ids.includes(id)) : []);
  } catch { saved=false; return new Set(); }
}
let solved=readScore();
const $ = selector=>document.querySelector(selector);
const route=(t,n)=>"#oefening/"+(t+1)+"/"+(n+1);
const count=t=>tasks[t].filter((_,n)=>solved.has(t+"-"+n)).length;
const first=t=>Math.max(0,tasks[t].findIndex((_,n)=>!solved.has(t+"-"+n)));
const diff=n=>n<3?"Instap":n<7?"Verdieping":"Uitdaging";
const bar=(n,max)=>'<div class="bar" aria-hidden="true"><i style="width:'+100*n/max+'%"></i></div>';
const frac=n=>String(n).replace("-","−");
function scoreStrip(){
  const n=solved.size;
  return '<div class="scorestrip"><span class="cookie" aria-hidden="true">🍪</span><div><strong>De koekchallenge</strong><p>'+(n<10?'Nog '+(10-n)+' juiste '+(n===9?'oefening':'oefeningen')+' tot je koek.':'Tien oefeningen juist. Koek verdiend!')+'</p></div><div class="tally">'+Math.min(n,10)+' / 10</div></div>';
}
function sketch(canvas,width,height){
  const scale=window.devicePixelRatio || 1;
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
  const c=canvas.getContext("2d");c.scale(scale,scale);c.lineCap="round";c.lineJoin="round";return c;
}
function stroke(c,x,y,u,v){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();}
function dot(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();c.stroke();}
function cardArt(canvas,i){
  const c=sketch(canvas,220,100), color=["#27644c","#644594","#975722"][i];c.strokeStyle=color;c.fillStyle=color;c.lineWidth=2;c.textAlign="center";c.font="italic bold 21px Georgia";
  if(i===0){
    stroke(c,16,50,203,50);for(let x=28;x<=192;x+=20)stroke(c,x,45,x,55);
    c.lineWidth=5;stroke(c,68,50,168,50);c.lineWidth=3;dot(c,68,50,7,"#d6ecdf");dot(c,168,50,7,color);
    c.fillStyle=color;c.font="16px Georgia";c.fillText("a",68,77);c.fillText("b",168,77);
  }else if(i===1){
    for(const x of [51,151]){c.beginPath();c.roundRect(x,31,34,36,6);c.stroke();}
    c.fillText("P",68,56);c.fillText("Q",168,56);stroke(c,96,46,137,46);stroke(c,96,52,137,52);stroke(c,130,40,141,49);stroke(c,141,49,130,58);
  }else{
    stroke(c,109,27,109,72);stroke(c,91,73,127,73);stroke(c,52,36,168,28);
    for(const [x,y] of [[60,36],[160,28]]){stroke(c,x,y,x-17,y+27);stroke(c,x,y,x+17,y+27);c.beginPath();c.arc(x,y+26,17,0,Math.PI);c.stroke();}
    dot(c,109,32,4,color);
  }
}
function home(){
  const t=themes.findIndex((_,i)=>count(i)<10), next=t<0?0:t;
  main.innerHTML='<section class="hero"><div class="hero-copy"><div class="eyebrow">Wiskunde · 3de middelbaar</div><h1>Jouw oefenveld.</h1><p>Train je inzicht met 30 oefeningen, van een eerste opwarming tot een stevig bewijs.</p><a class="btn" href="'+route(next,first(next))+'"><span class="tri" aria-hidden="true">▶</span>'+(solved.size===0?"Start de training":solved.size===30?"Oefen opnieuw":"Train verder")+'</a></div></section><div class="section-head"><h2>Kies je thema</h2><span>10 oefeningen per thema</span></div><div class="cards">'+themes.map((th,i)=>'<a class="card" href="'+route(i,first(i))+'"><div class="art '+th.color+'"><canvas aria-hidden="true"></canvas></div><div class="card-body"><h3>'+th.name+'</h3><p>'+th.desc+'</p><div class="card-bottom"><span>'+count(i)+' / 10 juist</span>'+bar(count(i),10)+'</div></div></a>').join("")+'</div>'+scoreStrip();
  document.querySelectorAll(".art canvas").forEach(cardArt);
}
function standings(){
 main.innerHTML='<div class="stand"><div class="eyebrow">Wiskundeclub</div><h1>Mijn voortgang</h1><p class="prompt">'+solved.size+' van de 30 oefeningen juist.</p>'+scoreStrip()+'<section class="panel"><h2>Per thema</h2>'+themes.map((th,t)=>'<div class="standrow"><a href="'+route(t,first(t))+'">'+th.name+'</a>'+bar(count(t),10)+'<b>'+count(t)+' / 10</b></div>').join("")+'</section><p class="instructions">'+(saved?'Je voortgang wordt in deze browser op dit toestel bijgehouden.':'Je voortgang blijft tijdens deze sessie zichtbaar. Deze browser kan ze momenteel niet bewaren.')+'</p></div>';
}
function picker(t,n){
 return '<aside><h2>'+themes[t].name+'</h2><p class="side-info">'+count(t)+' van de 10 juist</p>'+bar(count(t),10)+'<nav class="gridpick" aria-label="Kies een oefening">'+tasks[t].map((q,i)=>'<a class="'+(solved.has(t+"-"+i)?"done ":"")+(i===n?"here":"")+'" href="'+route(t,i)+'" aria-label="Oefening '+(i+1)+', '+q.title+', '+diff(i)+(solved.has(t+"-"+i)?', juist':'')+'" '+(i===n?'aria-current="step"':'')+'>'+(i+1)+'</a>').join("")+'</nav><div class="levels"><span>1–3 Instap · 4–7 Verdieping<br>8–10 Uitdaging</span></div><a class="asidelink" href="#veld">Ander thema kiezen</a></aside>';
}
function parseValue(raw){
 const s=raw.trim().replaceAll("−","-").replaceAll(",",".");
 if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:\s*\/\s*[+-]?\d+)?$/.test(s))return NaN;
 const [a,b]=s.split("/").map(Number);return a/(b===undefined?1:b);
}
function numberLine(canvas,state){
 const w=canvas.clientWidth,h=110,c=sketch(canvas,w,h);
 const pos=x=>18+(w-36)*(x+8)/16;
 c.strokeStyle="#74867f";c.lineWidth=1.5;stroke(c,pos(-8),50,pos(8),50);
 c.font="13px Arial";c.textAlign="center";
 for(let x=-8;x<=8;x++){stroke(c,pos(x),45,pos(x),55);if(w>450||x%2===0){c.fillStyle="#44584c";c.fillText(frac(x),pos(x),78);}}
 const [a,b,ac,bc]=state;
 c.strokeStyle="#2452bd";c.lineWidth=5;stroke(c,pos(a),50,pos(b),50);c.lineWidth=3;
 dot(c,pos(a),50,6,ac?"#2452bd":"#f4f8f4");dot(c,pos(b),50,6,bc?"#2452bd":"#f4f8f4");
}
function setupLine(state,change){
 const area=$(".answers");
 area.innerHTML='<p class="instructions">Verschuif de grenzen en kies per grens een open of een gesloten bolletje.</p><div class="interactive"><canvas aria-hidden="true"></canvas><div class="bounds">'+["Linkergrens","Rechtergrens"].map((s,i)=>'<div><label for="range'+i+'">'+s+' <b id="val'+i+'"></b></label><input id="range'+i+'" type="range" min="-8" max="8"><button class="boundbtn" id="bound'+i+'"></button></div>').join("")+'</div><output class="readout"></output></div>';
 const draw=()=>{
   for(let i=0;i<2;i++){
    $("#range"+i).value=state[i];$("#val"+i).textContent=frac(state[i]);
    $("#bound"+i).textContent=state[i+2]?"● Gesloten":"○ Open";$("#bound"+i).setAttribute("aria-label",(i?"Rechtergrens":"Linkergrens")+(state[i+2]?" gesloten":" open")+", wijzig grenstype");
   }
   $(".readout").textContent="Jouw interval  "+(state[2]?"[":"]")+frac(state[0])+", "+frac(state[1])+(state[3]?"]":"[");
   numberLine($(".interactive canvas"),state);
 };
 for(let i=0;i<2;i++){
  $("#range"+i).oninput=e=>{state[i]=Number(e.target.value);if(state[0]>state[1])state[1-i]=state[i];change();draw();};
  $("#bound"+i).onclick=()=>{state[i+2]=!state[i+2];change();draw();};
 }
 draw();return draw;
}
function setupLab(){
 const holder=$("#lab");holder.innerHTML='<details class="interactive" open><summary>Verken beide leden</summary><label class="readout" for="probe">Probeer x = <span id="xval"></span></label><input id="probe" type="range" min="-6" max="10" value="0"><canvas aria-hidden="true"></canvas><output id="labresult"></output></details>';
 function draw(){
  const x=Number($("#probe").value),l=3*x+4,r=19;$("#xval").textContent=frac(x);
  const canvas=holder.querySelector("canvas");if(!canvas.clientWidth)return;
  const w=canvas.clientWidth,c=sketch(canvas,w,110),mid=w/2,dx=Math.min(110,w*.32),tilt=Math.tanh((l-r)/13)*15;
  c.lineWidth=3;c.strokeStyle="#253d5b";stroke(c,mid,50,mid,91);stroke(c,mid-20,91,mid+20,91);stroke(c,mid-dx,48+tilt,mid+dx,48-tilt);
  c.textAlign="center";c.font="bold 15px Arial";
  for(const [cx,y,v] of [[mid-dx,48+tilt,l],[mid+dx,48-tilt,r]]){
   c.fillStyle="#214eca";c.fillText(frac(v),cx,y-10);stroke(c,cx,y,cx-17,y+22);stroke(c,cx,y,cx+17,y+22);stroke(c,cx-17,y+22,cx+17,y+22);
  }
  $("#labresult").textContent="Linkerlid "+frac(l)+" · rechterlid 19. "+(l===r?"De balans is in evenwicht.":l<r?"Het linkerlid is kleiner.":"Het linkerlid is groter.");
 }
 $("#probe").oninput=draw;holder.querySelector("details").ontoggle=draw;draw();return draw;
}
let resizeDraw=()=>{};
window.addEventListener("resize",()=>resizeDraw());
function exercise(t,n){
 const q=tasks[t][n], id=t+"-"+n, state=[-4,4,false,false];
 let chosen=-1,order=[],complete=false;
 main.innerHTML='<div class="trail"><a href="#veld">Oefenveld</a> / '+themes[t].name+'</div><div class="layout"><section class="panel"><div class="taskhead"><span class="eyebrow">Oefening '+(n+1)+' van 10</span><span class="level">'+diff(n)+'</span></div><h1>'+q.title+'</h1><p class="prompt"></p><div id="lab"></div><div class="answers"></div><div id="hint"></div><div id="feedback" aria-live="polite"></div><div class="actions"><button id="check" class="btn">Controleer</button><button id="hintbtn" class="soft">Toon hint</button></div></section>'+picker(t,n)+'</div>';
 $(".prompt").textContent=q.prompt;
 const area=$(".answers");
 function change(){if(!complete)$("#feedback").replaceChildren();}
 if(q.type==="number"){
  area.innerHTML='<label for="answer"><b>Jouw antwoord</b></label><input type="text" id="answer" autocomplete="off" maxlength="60">';
  $("#answer").oninput=change;$("#answer").onkeydown=e=>{if(e.key==="Enter"&&!complete)$("#check").click();};
  if(q.lab)resizeDraw=setupLab();
 }else if(q.type==="line"){resizeDraw=setupLine(state,change);}
 else if(q.type==="choice"){
  q.options.forEach((v,i)=>{const b=document.createElement("button");b.className="choice";b.textContent=v;b.setAttribute("aria-pressed","false");area.append(b);b.onclick=()=>{chosen=i;area.querySelectorAll("button").forEach((el,j)=>el.setAttribute("aria-pressed",j===i));change();};});
 }else{
  area.innerHTML='<p class="instructions">Kies de bewijsstappen in de juiste volgorde. Eén stap hoort er niet bij. Klik op een gekozen stap om ze terug te leggen.</p><h2 class="subhead">Jouw bewijs</h2><div id="chain"></div><h2 class="subhead">Beschikbare stappen</h2><div id="pool"></div>';
  function paintSteps(){
   $("#chain").replaceChildren();$("#pool").replaceChildren();
   if(!order.length)$("#chain").innerHTML='<p class="instructions">Kies hieronder de eerste stap.</p>';
   function add(i,j){
    const used=j>=0,b=document.createElement("button");b.className="step"+(used?" chosen":"");
    if(used){const mark=document.createElement("span");mark.className="selnum";mark.textContent=j+1;b.append(mark);}
    b.append(document.createTextNode(q.steps[i]));$(used?"#chain":"#pool").append(b);
    b.onclick=()=>{if(used)order.splice(j,1);else order.push(i);change();paintSteps();};
   }
   order.forEach(add);q.steps.forEach((_,i)=>{if(!order.includes(i))add(i,-1);});
  }
  paintSteps();
 }
 $("#hintbtn").onclick=()=>{const show=!$("#hint").textContent;$("#hint").innerHTML=show?'<p class="hint"></p>':'';if(show)$("#hint p").textContent=q.hint;$("#hintbtn").textContent=show?'Verberg hint':'Toon hint';};
 $("#check").onclick=()=>{
  if(complete)return;
  let ok=false,error="";
  if(q.type==="number"){const value=parseValue($("#answer").value);if(!Number.isFinite(value))error="Vul een getal of een breuk in.";else ok=q.accept(value);}
  if(q.type==="choice"){if(chosen<0)error="Kies eerst een antwoord.";else ok=chosen===q.answer;}
  if(q.type==="line"){
   ok=state.every((v,i)=>v===q.answer[i]);
   if(!ok){const side=state.findIndex((v,i)=>v!==q.answer[i]);error=side<2?"Kijk opnieuw naar de "+(side===0?"linker":"rechter")+"grens.": "Controleer het "+(side===2?"linker":"rechter")+"bolletje. Hoort dat grenspunt zelf bij de oplossing?";}
  }
  if(q.type==="proof"){
   ok=order.length===q.path.length&&order.every((v,i)=>v===q.path[i]);
   if(!ok){const mismatch=order.findIndex((v,i)=>v!==q.path[i]);error=mismatch>=0?"Bekijk stap "+(mismatch+1)+" opnieuw. Volgt die al uit wat je hebt aangetoond?":order.length?"Je begin klopt. Welke stap heb je nog nodig?":"Kies eerst een bewijsstap.";}
  }
  if(!ok){$("#feedback").innerHTML='<div class="feedback"></div>';$("#feedback .feedback").textContent=error||"Nog eens proberen. "+q.hint;return;}
  complete=true;const fresh=!solved.has(id);solved.add(id);
  try{localStorage.setItem(key,JSON.stringify([...solved]));saved=true;}catch{saved=false;}
  area.querySelectorAll("input,button").forEach(el=>el.disabled=true);
  $("#hint").replaceChildren();$("#feedback").innerHTML='<div class="feedback good"><img class="celebrate" src="doelpunt.gif" alt="Een voetbal vliegt in het doel"><strong>Proficiat!</strong><p></p></div>';$("#feedback p").textContent=q.why;
  if(fresh&&solved.size===10){const p=document.createElement("div");p.className="milestone";p.textContent="vraag een koek aan mama";$("#feedback .good").append(p);}
  if(!saved){const p=document.createElement("p");p.textContent="De browser kan je voortgang alleen tijdens deze sessie bijhouden.";$("#feedback .good").append(p);}
  document.querySelector("aside").outerHTML=picker(t,n);
  const nt=n<9?t:(t+1)%3, nn=n<9?n+1:first(nt);
  $(".actions").innerHTML='<a class="btn" href="'+(solved.size===30?'#stand':route(nt,nn))+'">'+(solved.size===30?"Bekijk je eindstand":n<9?"Volgende oefening":"Volgend thema")+'</a><a class="linkbtn" href="#veld">Naar het oefenveld</a>';
 };
}
function render(){
 resizeDraw=()=>{};
 const hash=location.hash;const m=/^#oefening\/([1-3])\/(10|[1-9])$/.exec(hash);
 $("#navfield").classList.toggle("current",hash!=="#stand");$("#navscore").classList.toggle("current",hash==="#stand");
 if(m)exercise(Number(m[1])-1,Number(m[2])-1);else if(hash==="#stand")standings();else home();
 document.title=main.querySelector("h1").textContent+" · Wiskundeclub";window.scrollTo(0,0);
}
window.addEventListener("hashchange",()=>{render();main.tabIndex=-1;main.focus({preventScroll:true});});
render();
