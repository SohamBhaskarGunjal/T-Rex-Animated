/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { GameState } from "./types";
import { CyberFrame } from "./components/CyberFrame";
import { DinoGame } from "./components/DinoGame";
import { DeveloperProfile } from "./components/DeveloperProfile";
import { Disclaimer } from "./components/Disclaimer";

export default function App() {
  const [hasAcceptedDisclaimer, setHasAcceptedDisclaimer] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  // Load high score from local storage
  const [highScore, setHighScore] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("cyber_dino_highscore");
      return saved ? parseInt(saved, 10) : 0;
    }
    return 0;
  });

  // Load mute setting
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("cyber_dino_muted") === "true";
    }
    return false;
  });

  const [difficulty, setDifficulty] = useState<"normal" | "hard" | "retro">("normal");

  const [gameState, setGameState] = useState<GameState>({
    isStarted: false,
    isGameOver: false,
    isPaused: false,
    score: 0,
    highScore: highScore,
    speed: 6,
    distanceTraveled: 0,
    isMuted: isMuted,
    difficulty: "normal"
  });

  // Keep highscore state updated
  useEffect(() => {
    setGameState((prev) => ({ ...prev, highScore }));
  }, [highScore]);

  // Keep muted state updated
  useEffect(() => {
    setGameState((prev) => ({ ...prev, isMuted }));
  }, [isMuted]);

  // Keep difficulty state updated
  useEffect(() => {
    setGameState((prev) => ({ ...prev, difficulty }));
  }, [difficulty]);

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const newVal = !prev;
      localStorage.setItem("cyber_dino_muted", String(newVal));
      return newVal;
    });
  };

  const handleChangeDifficulty = (diff: "normal" | "hard" | "retro") => {
    setDifficulty(diff);
  };

  const handleResetHighScore = () => {
    if (window.confirm("Are you sure you want to reset your high score?")) {
      setHighScore(0);
      localStorage.setItem("cyber_dino_highscore", "0");
    }
  };

  if (!hasAcceptedDisclaimer) {
    return <Disclaimer onAccept={() => setHasAcceptedDisclaimer(true)} />;
  }

  return (
    <>
      {/* Developer Profile Modal */}
      {showProfile && (
        <DeveloperProfile onClose={() => setShowProfile(false)} />
      )}

      <CyberFrame
        score={gameState.score}
        highScore={gameState.highScore}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        difficulty={difficulty}
        onChangeDifficulty={handleChangeDifficulty}
        onResetHighScore={handleResetHighScore}
        onOpenProfile={() => setShowProfile(true)}
      >
        <DinoGame
          gameState={gameState}
          setGameState={setGameState}
          isMuted={isMuted}
        />
      </CyberFrame>
    </>
  );
}
