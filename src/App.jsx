import { useState } from "react";
import Snake from "./games/Snake";
import Tetris from "./games/Tetris";
import Memory from "./games/Memory";
import Game2048 from "./games/Game2048";
import "./App.css";

const GAMES = [
  { id:"snake",  name:"SNAKE",   icon:"🐍", desc:"Classic snake — eat, grow, survive", color:"#00ff88", component: Snake },
  { id:"tetris", name:"TETRIS",  icon:"🧱", desc:"Stack blocks, clear lines, beat gravity", color:"#00f5ff", component: Tetris },
  { id:"memory", name:"MEMORY",  icon:"🃏", desc:"Flip cards, find pairs, test your mind", color:"#ffd700", component: Memory },
  { id:"2048",   name:"2048",    icon:"🔢", desc:"Slide tiles, reach 2048, go further", color:"#bf00ff", component: Game2048 },
];

function Lobby({ onSelect, scores }) {
  return (
    <div className="lobby">
      <div className="lobby-header">
        <div className="scanline" />
        <div className="neon-title">
          <span className="neon-n">N</span><span className="neon-e">E</span><span className="neon-o">O</span><span className="neon-nn">N</span>
          <br/>
          <span className="neon-arc">ARCADE</span>
        </div>
        <p className="lobby-sub">SELECT YOUR GAME</p>
        <div className="coins">✦ INSERT COIN ✦</div>
      </div>
      <div className="game-grid">
        {GAMES.map(g => (
          <button key={g.id} className="game-card" style={{"--c":g.color}} onClick={()=>onSelect(g.id)}>
            <div className="card-icon">{g.icon}</div>
            <div className="card-name">{g.name}</div>
            <div className="card-desc">{g.desc}</div>
            {scores[g.id]>0 && <div className="card-score">BEST: {scores[g.id]}</div>}
            <div className="card-play">PLAY →</div>
          </button>
        ))}
      </div>
      <div className="lobby-footer">
        <span>© NEON ARCADE · BUILT WITH REACT</span>
      </div>
    </div>
  );
}

export default function App() {
  const [activeGame, setActiveGame] = useState(null);
  const [scores, setScores] = useState({snake:0,tetris:0,memory:0,"2048":0});

  const handleScore = (gameId, score) => {
    setScores(s => ({ ...s, [gameId]: Math.max(s[gameId], score) }));
  };

  const game = GAMES.find(g=>g.id===activeGame);
  const GameComponent = game?.component;

  return (
    <div className="app">
      <div className="noise"/>
      {activeGame ? (
        <div className="game-screen">
          <div className="game-header">
            <button className="back-btn" onClick={()=>setActiveGame(null)}>← ARCADE</button>
            <div className="game-title" style={{color:game.color}}>{game.icon} {game.name}</div>
            <div className="best-score">BEST: {scores[activeGame]}</div>
          </div>
          <div className="game-body">
            <GameComponent onScore={(s)=>handleScore(activeGame,s)} />
          </div>
        </div>
      ) : (
        <Lobby onSelect={setActiveGame} scores={scores} />
      )}
    </div>
  );
}
