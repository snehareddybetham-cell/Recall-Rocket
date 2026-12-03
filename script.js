const starterCards = [
  {q:"What is spaced repetition?",a:"Reviewing information at increasing time intervals to improve long-term memory.",interval:0,known:false},
  {q:"What does HTML stand for?",a:"HyperText Markup Language.",interval:0,known:false},
  {q:"What is the purpose of CSS?",a:"CSS styles the layout, colors, spacing, and appearance of web pages.",interval:0,known:false},
  {q:"What is JavaScript used for?",a:"JavaScript adds interaction and dynamic behavior to web pages.",interval:0,known:false},
  {q:"What is active recall?",a:"Actively trying to retrieve information from memory instead of rereading it.",interval:0,known:false}
];
let cards = JSON.parse(localStorage.getItem("rr-cards") || "null") || starterCards;
let current = 0, revealed = false, completed = 0;
const $ = id => document.getElementById(id);
function save(){localStorage.setItem("rr-cards",JSON.stringify(cards));}
function render(){
  $("totalCards").textContent=cards.length;
  $("dueCards").textContent=cards.filter(c=>!c.known).length;
  $("knownCards").textContent=cards.filter(c=>c.known).length;
  $("streak").textContent=localStorage.getItem("rr-streak")||"0";
  $("progress").textContent=`${completed} / ${cards.length} completed`;
  renderDeck(); showCard();
}
function showCard(){
  const pending=cards.map((c,i)=>({...c,index:i})).filter(c=>!c.known);
  if(!pending.length){$("cardLabel").textContent="ALL CAUGHT UP";$("cardText").textContent="Great work! Your review queue is complete."; $("answerText").hidden=true;$("flipBtn").hidden=true;$("ratings").hidden=true;return;}
  if(current>=pending.length) current=0;
  const c=pending[current]; $("cardNumber").textContent=`CARD ${current+1} OF ${pending.length}`;
  $("cardLabel").textContent=revealed?"ANSWER":"QUESTION";$("cardText").textContent=revealed?c.a:c.q;
  $("answerText").hidden=true;$("flipBtn").hidden=revealed;$("ratings").hidden=!revealed;
}
function renderDeck(){
  $("deck").innerHTML="";
  cards.forEach((c,i)=>{const el=document.createElement("article");el.className="deck-item";const h=document.createElement("h3");h.textContent=c.q;const p=document.createElement("p");p.textContent=c.known?"✓ Known":c.a;el.append(h,p);$("deck").append(el);});
}
$("flipBtn").addEventListener("click",()=>{revealed=true;const pending=cards.filter(c=>!c.known);const c=pending[current];$("cardLabel").textContent="ANSWER";$("cardText").textContent=c.a;$("flipBtn").hidden=true;$("ratings").hidden=false;});
document.querySelectorAll(".rate").forEach(btn=>btn.addEventListener("click",()=>{
  const pending=cards.map((c,i)=>({...c,index:i})).filter(c=>!c.known);if(!pending.length)return;
  const item=pending[current], score=Number(btn.dataset.score), card=cards[item.index];
  card.interval=score===1?1:score===3?2:score===4?6:10;
  if(score>=4)card.known=true;
  completed++;current=0;revealed=false;save();render();
}));
$("newCardBtn").addEventListener("click",()=>$("cardDialog").showModal());
$("cardForm").addEventListener("submit",e=>{if(e.submitter && e.submitter.id==="saveCardBtn"){e.preventDefault();const q=$("questionInput").value.trim(),a=$("answerInput").value.trim();if(!q||!a)return;cards.push({q,a,interval:0,known:false});$("cardDialog").close();$("cardForm").reset();current=cards.length-1;revealed=false;save();render();}});
$("themeBtn").addEventListener("click",()=>{document.body.classList.toggle("dark");$("themeBtn").textContent=document.body.classList.contains("dark")?"Light mode":"Dark mode";});
document.querySelectorAll(".nav").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".nav").forEach(n=>n.classList.remove("active"));btn.classList.add("active");document.querySelectorAll(".view").forEach(v=>v.classList.add("hidden"));$(btn.dataset.view).classList.remove("hidden");}));
document.addEventListener("keydown",e=>{if(e.code==="Space"&&!$("cardDialog").open){e.preventDefault();if(!revealed)$("flipBtn").click();}if(revealed&&["1","2","3","4","5"].includes(e.key)){const map={"1":0,"2":1,"3":2,"4":2,"5":3};document.querySelectorAll(".rate")[map[e.key]].click();}});
render();
