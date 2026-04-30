import { useState, useEffect, useCallback, useRef } from "react";

const W = 20, H = 20, CELL = 20;
const DIRS = { ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0] };

function randFood(snake) {
  let pos;
  do { pos = [Math.floor(Math.random()*W), Math.floor(Math.random()*H)]; }
  while (snake.some(s => s[0]===pos[0] && s[1]===pos[1]));
  return pos;
}

export default function Snake({ onScore }) {
  const [snake, setSnake] = useState([[10,10],[9,10],[8,10]]);
  const [dir, setDir] = useState([1,0]);
  const [food, setFood] = useState([15,10]);
  const [alive, setAlive] = useState(true);
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const nextDir = useRef([1,0]);
  const gameRef = useRef({ snake:[[10,10],[9,10],[8,10]], dir:[1,0], food:[15,10], score:0 });

  const reset = () => {
    const s = [[10,10],[9,10],[8,10]];
    gameRef.current = { snake:s, dir:[1,0], food:randFood(s), score:0 };
    setSnake(s); setDir([1,0]); setFood(gameRef.current.food);
    setScore(0); setAlive(true); setStarted(false);
    nextDir.current = [1,0];
  };

  useEffect(() => {
    const onKey = e => {
      if (DIRS[e.key]) {
        e.preventDefault();
        const d = DIRS[e.key];
        const cur = gameRef.current.dir;
        if (d[0] !== -cur[0] || d[1] !== -cur[1]) nextDir.current = d;
        if (!started) setStarted(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [started]);

  useEffect(() => {
    if (!alive || !started) return;
    const interval = setInterval(() => {
      const g = gameRef.current;
      const d = nextDir.current;
      g.dir = d;
      const head = [g.snake[0][0]+d[0], g.snake[0][1]+d[1]];
      if (head[0]<0||head[0]>=W||head[1]<0||head[1]>=H||g.snake.some(s=>s[0]===head[0]&&s[1]===head[1])) {
        setAlive(false); onScore(g.score); return;
      }
      const ate = head[0]===g.food[0] && head[1]===g.food[1];
      const newSnake = [head, ...g.snake];
      if (!ate) newSnake.pop();
      g.snake = newSnake;
      if (ate) { g.score += 10; g.food = randFood(newSnake); setFood([...g.food]); setScore(g.score); }
      setSnake([...newSnake]);
    }, 120);
    return () => clearInterval(interval);
  }, [alive, started, onScore]);

  return (
    <div className="game-wrap">
      <div className="game-score">SCORE <span>{score}</span></div>
      <div style={{ position:"relative", width:W*CELL, height:H*CELL, border:"1px solid rgba(0,255,136,0.2)", background:"rgba(0,255,136,0.02)" }}>
        {/* Grid */}
        <svg style={{position:"absolute",inset:0,opacity:0.05}} width={W*CELL} height={H*CELL}>
          {Array.from({length:W+1},(_,i)=><line key={`v${i}`} x1={i*CELL} y1={0} x2={i*CELL} y2={H*CELL} stroke="#00ff88" strokeWidth="0.5"/>)}
          {Array.from({length:H+1},(_,i)=><line key={`h${i}`} x1={0} y1={i*CELL} x2={W*CELL} y2={i*CELL} stroke="#00ff88" strokeWidth="0.5"/>)}
        </svg>
        {/* Snake */}
        {snake.map((s,i) => (
          <div key={i} style={{
            position:"absolute", left:s[0]*CELL+1, top:s[1]*CELL+1,
            width:CELL-2, height:CELL-2, borderRadius: i===0?4:2,
            background: i===0 ? "#00ff88" : `rgba(0,255,136,${1-i/snake.length*0.7})`,
            boxShadow: i===0 ? "0 0 8px #00ff88" : "none",
          }}/>
        ))}
        {/* Food */}
        <div style={{
          position:"absolute", left:food[0]*CELL+2, top:food[1]*CELL+2,
          width:CELL-4, height:CELL-4, borderRadius:"50%",
          background:"#ff3366", boxShadow:"0 0 10px #ff3366",
          animation:"foodPulse 0.8s ease-in-out infinite alternate",
        }}/>
        {/* Overlays */}
        {!started && alive && (
          <div className="overlay">
            <div className="overlay-title">SNAKE</div>
            <div className="overlay-sub">Use arrow keys to move</div>
            <div className="overlay-sub" style={{marginTop:4,opacity:0.5}}>Press any arrow to start</div>
          </div>
        )}
        {!alive && (
          <div className="overlay">
            <div className="overlay-title" style={{color:"#ff3366"}}>GAME OVER</div>
            <div className="overlay-sub">Score: {score}</div>
            <button className="overlay-btn" onClick={reset}>PLAY AGAIN</button>
          </div>
        )}
      </div>
      {/* Mobile controls */}
      <div className="dpad">
        {[["ArrowUp","↑",1,0],["ArrowLeft","←",0,1],["ArrowRight","→",2,1],["ArrowDown","↓",1,2]].map(([k,l,c,r])=>(
          <button key={k} className="dpad-btn" style={{gridColumn:c+1,gridRow:r+1}}
            onClick={()=>{ const d=DIRS[k]; const cur=gameRef.current.dir; if(d[0]!==-cur[0]||d[1]!==-cur[1]){nextDir.current=d;} if(!started)setStarted(true); }}
          >{l}</button>
        ))}
      </div>
    </div>
  );
}
