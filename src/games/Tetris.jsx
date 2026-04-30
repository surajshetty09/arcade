import { useState, useEffect, useCallback, useRef } from "react";

const W=10, H=20, CELL=24;
const PIECES = [
  { shape:[[1,1,1,1]], color:"#00f5ff" },
  { shape:[[1,1],[1,1]], color:"#ffd700" },
  { shape:[[0,1,0],[1,1,1]], color:"#bf00ff" },
  { shape:[[1,0],[1,0],[1,1]], color:"#ff8c00" },
  { shape:[[0,1],[0,1],[1,1]], color:"#3399ff" },
  { shape:[[1,1,0],[0,1,1]], color:"#00ff88" },
  { shape:[[0,1,1],[1,1,0]], color:"#ff3366" },
];

function newBoard() { return Array.from({length:H}, ()=>Array(W).fill(null)); }
function randPiece() { const p=PIECES[Math.floor(Math.random()*PIECES.length)]; return {shape:p.shape,color:p.color,x:3,y:0}; }
function rotate(shape) { return shape[0].map((_,i)=>shape.map(r=>r[i]).reverse()); }
function fits(board,piece,ox=0,oy=0,sh=null) {
  const s=sh||piece.shape;
  return s.every((row,dy)=>row.every((v,dx)=>!v||( piece.x+dx+ox>=0 && piece.x+dx+ox<W && piece.y+dy+oy<H && !board[piece.y+dy+oy]?.[piece.x+dx+ox])));
}
function place(board,piece) {
  const b=board.map(r=>[...r]);
  piece.shape.forEach((row,dy)=>row.forEach((v,dx)=>{ if(v) b[piece.y+dy][piece.x+dx]=piece.color; }));
  return b;
}
function clearLines(board) {
  const kept=board.filter(r=>r.some(c=>!c));
  const cleared=H-kept.length;
  const top=Array.from({length:cleared},()=>Array(W).fill(null));
  return { board:[...top,...kept], lines:cleared };
}

export default function Tetris({ onScore }) {
  const state = useRef({ board:newBoard(), piece:randPiece(), next:randPiece(), score:0, lines:0, alive:true, started:false });
  const [display, setDisplay] = useState({ board:newBoard(), piece:null, next:null, score:0, lines:0, alive:true, started:false });
  const rafRef = useRef();

  const refresh = () => {
    const s = state.current;
    setDisplay({ board:s.board.map(r=>[...r]), piece:{...s.piece,shape:s.piece.shape.map(r=>[...r])},
      next:{...s.next}, score:s.score, lines:s.lines, alive:s.alive, started:s.started });
  };

  const drop = useCallback(() => {
    const s = state.current;
    if(!s.alive||!s.started) return;
    if(fits(s.board,s.piece,0,1)) { s.piece.y++; }
    else {
      if(s.piece.y<=0){ s.alive=false; onScore(s.score); refresh(); return; }
      s.board = place(s.board,s.piece);
      const {board:nb,lines} = clearLines(s.board);
      s.board=nb; s.lines+=lines;
      s.score+=lines===1?100:lines===2?300:lines===3?500:lines===4?800:0;
      s.score+=1;
      s.piece=s.next; s.next=randPiece();
    }
    refresh();
  }, [onScore]);

  useEffect(() => {
    const speed = Math.max(100, 500-display.lines*15);
    const t = setInterval(drop, speed);
    return ()=>clearInterval(t);
  }, [drop, display.lines, display.started, display.alive]);

  useEffect(()=>{
    const onKey=e=>{
      const s=state.current;
      if(!s.alive) return;
      if(e.key==="ArrowLeft"&&fits(s.board,s.piece,-1,0)){s.piece.x--;refresh();}
      else if(e.key==="ArrowRight"&&fits(s.board,s.piece,1,0)){s.piece.x++;refresh();}
      else if(e.key==="ArrowDown"){drop();}
      else if(e.key==="ArrowUp"){
        const rot=rotate(s.piece.shape);
        if(fits(s.board,{...s.piece,shape:rot},0,0,rot)){s.piece.shape=rot;refresh();}
      }
      else if(e.key===" "){ let y=s.piece.y; while(fits(s.board,s.piece,0,1)){s.piece.y++;y++;} drop(); }
      if(!s.started&&["ArrowLeft","ArrowRight","ArrowDown","ArrowUp"," "].includes(e.key)){s.started=true;refresh();}
      e.preventDefault();
    };
    window.addEventListener("keydown",onKey);
    return()=>window.removeEventListener("keydown",onKey);
  },[drop]);

  const reset=()=>{
    state.current={board:newBoard(),piece:randPiece(),next:randPiece(),score:0,lines:0,alive:true,started:false};
    refresh();
  };

  const {board,piece,next,score,lines,alive,started}=display;
  // merge piece into display board
  const grid=board.map(r=>[...r]);
  if(piece) piece.shape.forEach((row,dy)=>row.forEach((v,dx)=>{ if(v&&piece.y+dy>=0&&piece.y+dy<H&&piece.x+dx>=0&&piece.x+dx<W) grid[piece.y+dy][piece.x+dx]=piece.color; }));

  return (
    <div className="game-wrap" style={{flexDirection:"row",gap:20,alignItems:"flex-start",justifyContent:"center"}}>
      <div>
        <div style={{position:"relative",width:W*CELL,height:H*CELL,border:"1px solid rgba(0,245,255,0.2)",background:"rgba(0,245,255,0.02)"}}>
          {grid.map((row,y)=>row.map((c,x)=>c?(
            <div key={`${x}-${y}`} style={{position:"absolute",left:x*CELL+1,top:y*CELL+1,width:CELL-2,height:CELL-2,
              background:c,boxShadow:`0 0 6px ${c}`,borderRadius:2}}/>
          ):null))}
          {!started&&alive&&<div className="overlay"><div className="overlay-title">TETRIS</div><div className="overlay-sub">Arrow keys to play</div><div className="overlay-sub" style={{opacity:0.5,marginTop:4}}>Space = hard drop</div></div>}
          {!alive&&<div className="overlay"><div className="overlay-title" style={{color:"#ff3366"}}>GAME OVER</div><div className="overlay-sub">Score: {score}</div><button className="overlay-btn" onClick={reset}>PLAY AGAIN</button></div>}
        </div>
        {/* Mobile controls */}
        <div style={{display:"flex",gap:8,justifyContent:"center",marginTop:12}}>
          {[["←",()=>{const s=state.current;if(fits(s.board,s.piece,-1,0)){s.piece.x--;refresh();}}],
            ["↓",()=>drop()],
            ["↺",()=>{const s=state.current;const rot=rotate(s.piece.shape);if(fits(s.board,{...s.piece,shape:rot},0,0,rot)){s.piece.shape=rot;refresh();}}],
            ["→",()=>{const s=state.current;if(fits(s.board,s.piece,1,0)){s.piece.x++;refresh();}}],
          ].map(([l,fn])=>(
            <button key={l} className="ctrl-btn" onClick={()=>{if(!state.current.started){state.current.started=true;refresh();}fn();}}>{l}</button>
          ))}
        </div>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:16,minWidth:80}}>
        <div className="side-panel"><div className="side-label">SCORE</div><div className="side-val">{score}</div></div>
        <div className="side-panel"><div className="side-label">LINES</div><div className="side-val">{lines}</div></div>
        <div className="side-panel"><div className="side-label">NEXT</div>
          <div style={{marginTop:8,display:"grid",gap:1,gridTemplateColumns:`repeat(4,${CELL-4}px)`}}>
            {next&&next.shape.map((row,y)=>row.map((v,x)=>(
              <div key={`${x}-${y}`} style={{width:CELL-4,height:CELL-4,background:v?next.color:"transparent",borderRadius:2,boxShadow:v?`0 0 4px ${next.color}`:"none"}}/>
            )))}
          </div>
        </div>
      </div>
    </div>
  );
}
