import { useState, useEffect, useRef } from "react";

const EMOJIS = ["🔥","💎","⚡","🌙","🎯","🚀","👾","🎲","🌀","💀","🎸","🏆"];

function shuffle(arr) { return [...arr].sort(()=>Math.random()-0.5); }
function makeCards() {
  return shuffle([...EMOJIS,...EMOJIS].map((e,i)=>({id:i,emoji:e,flipped:false,matched:false})));
}

export default function Memory({ onScore }) {
  const [cards,setCards] = useState(makeCards());
  const [flipped,setFlipped] = useState([]);
  const [moves,setMoves] = useState(0);
  const [matches,setMatches] = useState(0);
  const [won,setWon] = useState(false);
  const [time,setTime] = useState(0);
  const [started,setStarted] = useState(false);
  const lockRef = useRef(false);
  const timerRef = useRef();

  useEffect(()=>{
    if(started && !won){
      timerRef.current=setInterval(()=>setTime(t=>t+1),1000);
      return()=>clearInterval(timerRef.current);
    }
  },[started,won]);

  const flip = (card) => {
    if(lockRef.current||card.flipped||card.matched) return;
    if(!started) setStarted(true);
    const newFlipped=[...flipped,card.id];
    setCards(cs=>cs.map(c=>c.id===card.id?{...c,flipped:true}:c));
    if(newFlipped.length===2){
      setMoves(m=>m+1);
      const [a,b]=[cards.find(c=>c.id===newFlipped[0]),cards.find(c=>c.id===newFlipped[1])];
      if(a.emoji===b.emoji){
        setCards(cs=>cs.map(c=>newFlipped.includes(c.id)?{...c,matched:true,flipped:true}:c));
        const newMatches=matches+1;
        setMatches(newMatches);
        setFlipped([]);
        if(newMatches===EMOJIS.length){ setWon(true); clearInterval(timerRef.current); onScore(Math.max(0,1000-moves*10-time*2)); }
      } else {
        lockRef.current=true;
        setTimeout(()=>{
          setCards(cs=>cs.map(c=>newFlipped.includes(c.id)&&!c.matched?{...c,flipped:false}:c));
          setFlipped([]); lockRef.current=false;
        },900);
      }
    } else { setFlipped(newFlipped); }
  };

  const reset=()=>{
    setCards(makeCards()); setFlipped([]); setMoves(0); setMatches(0);
    setWon(false); setTime(0); setStarted(false); clearInterval(timerRef.current);
  };

  const fmt=t=>`${String(Math.floor(t/60)).padStart(2,"0")}:${String(t%60).padStart(2,"0")}`;

  return (
    <div className="game-wrap">
      <div style={{display:"flex",gap:24,marginBottom:16,justifyContent:"center"}}>
        <div className="side-panel" style={{padding:"8px 16px"}}><div className="side-label">MOVES</div><div className="side-val" style={{fontSize:20}}>{moves}</div></div>
        <div className="side-panel" style={{padding:"8px 16px"}}><div className="side-label">TIME</div><div className="side-val" style={{fontSize:20}}>{fmt(time)}</div></div>
        <div className="side-panel" style={{padding:"8px 16px"}}><div className="side-label">PAIRS</div><div className="side-val" style={{fontSize:20}}>{matches}/{EMOJIS.length}</div></div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:8,maxWidth:420,margin:"0 auto",position:"relative"}}>
        {cards.map(card=>(
          <div key={card.id} className={`mem-card ${card.flipped||card.matched?"flipped":""} ${card.matched?"matched":""}`}
            onClick={()=>flip(card)}>
            <div className="mem-inner">
              <div className="mem-front">?</div>
              <div className="mem-back">{card.emoji}</div>
            </div>
          </div>
        ))}
        {won&&(
          <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"rgba(5,5,8,0.92)",borderRadius:8,gap:12}}>
            <div className="overlay-title" style={{color:"#ffd700"}}>YOU WIN! 🏆</div>
            <div className="overlay-sub">{moves} moves · {fmt(time)}</div>
            <button className="overlay-btn" onClick={reset}>PLAY AGAIN</button>
          </div>
        )}
      </div>
    </div>
  );
}
