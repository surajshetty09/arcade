import { useState, useEffect, useCallback } from "react";

function newGrid() {
  const g = Array.from({length:4},()=>Array(4).fill(0));
  addTile(g); addTile(g); return g;
}
function addTile(g) {
  const empty=[];
  for(let r=0;r<4;r++) for(let c=0;c<4;c++) if(!g[r][c]) empty.push([r,c]);
  if(!empty.length) return;
  const [r,c]=empty[Math.floor(Math.random()*empty.length)];
  g[r][c]=Math.random()<0.9?2:4;
}
function slideRow(row) {
  const nums=row.filter(v=>v);
  const merged=[]; let score=0;
  for(let i=0;i<nums.length;i++){
    if(nums[i+1]&&nums[i]===nums[i+1]){ merged.push(nums[i]*2); score+=nums[i]*2; i++; }
    else merged.push(nums[i]);
  }
  while(merged.length<4) merged.push(0);
  return {row:merged,score};
}
function move(grid,dir) {
  let g=grid.map(r=>[...r]); let totalScore=0; let moved=false;
  if(dir==="left"){ g=g.map(r=>{ const {row,score}=slideRow(r); if(row.join()!==r.join())moved=true; totalScore+=score; return row; }); }
  else if(dir==="right"){ g=g.map(r=>{ const rev=[...r].reverse(); const {row,score}=slideRow(rev); const res=[...row].reverse(); if(res.join()!==r.join())moved=true; totalScore+=score; return res; }); }
  else if(dir==="up"){ for(let c=0;c<4;c++){ const col=g.map(r=>r[c]); const {row,score}=slideRow(col); row.forEach((v,r)=>{ if(g[r][c]!==v)moved=true; g[r][c]=v; }); totalScore+=score; } }
  else if(dir==="down"){ for(let c=0;c<4;c++){ const col=g.map(r=>r[c]).reverse(); const {row,score}=slideRow(col); row.reverse().forEach((v,r)=>{ if(g[r][c]!==v)moved=true; g[r][c]=v; }); totalScore+=score; } }
  if(moved) addTile(g);
  return {grid:g,score:totalScore,moved};
}
function isOver(g) {
  for(let r=0;r<4;r++) for(let c=0;c<4;c++){
    if(!g[r][c]) return false;
    if(c<3&&g[r][c]===g[r][c+1]) return false;
    if(r<3&&g[r][c]===g[r+1][c]) return false;
  }
  return true;
}

const COLORS = {0:"transparent",2:"#1a1a2e",4:"#16213e",8:"#ff8c00",16:"#ff6b00",32:"#ff4500",64:"#ff2d00",128:"#ffd700",256:"#ffb800",512:"#ff9900",1024:"#00f5ff",2048:"#bf00ff"};
const TEXT = {0:"transparent",2:"#888",4:"#aaa",8:"#fff",16:"#fff",32:"#fff",64:"#fff",128:"#fff",256:"#fff",512:"#fff",1024:"#fff",2048:"#fff"};

export default function Game2048({ onScore }) {
  const [grid,setGrid] = useState(newGrid);
  const [score,setScore] = useState(0);
  const [over,setOver] = useState(false);
  const [won,setWon] = useState(false);

  const doMove = useCallback((dir)=>{
    if(over) return;
    setGrid(g=>{
      const {grid:ng,score:s,moved}=move(g,dir);
      if(!moved) return g;
      setScore(sc=>{ const ns=sc+s; onScore(ns); return ns; });
      if(ng.flat().includes(2048)) setWon(true);
      if(isOver(ng)) setOver(true);
      return ng;
    });
  },[over,onScore]);

  useEffect(()=>{
    const onKey=e=>{
      const map={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"};
      if(map[e.key]){ e.preventDefault(); doMove(map[e.key]); }
    };
    window.addEventListener("keydown",onKey);
    return()=>window.removeEventListener("keydown",onKey);
  },[doMove]);

  // Touch swipe
  useEffect(()=>{
    let sx,sy;
    const ts=e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;};
    const te=e=>{
      const dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy;
      if(Math.abs(dx)>Math.abs(dy)) doMove(dx>0?"right":"left");
      else doMove(dy>0?"down":"up");
    };
    window.addEventListener("touchstart",ts,{passive:true});
    window.addEventListener("touchend",te,{passive:true});
    return()=>{window.removeEventListener("touchstart",ts);window.removeEventListener("touchend",te);};
  },[doMove]);

  const reset=()=>{ setGrid(newGrid()); setScore(0); setOver(false); setWon(false); };

  return (
    <div className="game-wrap">
      <div style={{display:"flex",gap:16,marginBottom:16,justifyContent:"center",alignItems:"center"}}>
        <div className="side-panel" style={{padding:"8px 20px"}}><div className="side-label">SCORE</div><div className="side-val" style={{fontSize:22}}>{score}</div></div>
        <button className="ctrl-btn" onClick={reset}>NEW</button>
      </div>
      <div style={{position:"relative",display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,background:"rgba(255,255,255,0.03)",padding:10,borderRadius:8,border:"1px solid rgba(255,255,255,0.07)",width:"fit-content",margin:"0 auto"}}>
        {grid.flat().map((v,i)=>(
          <div key={i} style={{
            width:80,height:80,display:"flex",alignItems:"center",justifyContent:"center",
            borderRadius:6,background:COLORS[v]||"#bf00ff",
            border:`1px solid ${v?COLORS[v]:"rgba(255,255,255,0.05)"}`,
            boxShadow:v?`0 0 12px ${COLORS[v]||"#bf00ff"}50`:"none",
            fontSize:v>=1024?18:v>=100?22:26,fontWeight:700,
            color:TEXT[v]||"#fff",fontFamily:"'DM Mono',monospace",
            transition:"background 0.1s",
          }}>{v||""}</div>
        ))}
        {(over||won)&&(
          <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"rgba(5,5,8,0.92)",borderRadius:8,gap:12}}>
            <div className="overlay-title" style={{color:won?"#ffd700":"#ff3366"}}>{won?"2048! 🏆":"GAME OVER"}</div>
            <div className="overlay-sub">Score: {score}</div>
            <button className="overlay-btn" onClick={reset}>PLAY AGAIN</button>
          </div>
        )}
      </div>
      <div style={{textAlign:"center",marginTop:12,fontSize:10,color:"rgba(255,255,255,0.2)",letterSpacing:2}}>ARROW KEYS OR SWIPE</div>
    </div>
  );
}
