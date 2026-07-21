/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { GameState, Obstacle, Cloud, Mountain, Particle } from "../types";
import { DINO_SPRITES, CACTUS_SMALL, CACTUS_LARGE, BIRD_SPRITES, CLOUD_SPRITE } from "../utils/sprites";
import { playStartSound, playJumpSound, playDuckSound, playCrashSound, playScoreSound, updatePlaneAudio, updatePlane2Audio } from "../utils/audio";
import { Trophy, RefreshCw, Play, Volume2, VolumeX, Pause } from "lucide-react";

interface DinoGameProps {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  isMuted: boolean;
}

export const DinoGame: React.FC<DinoGameProps> = ({ gameState, setGameState, isMuted }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

  // Logical dimensions of the game canvas (pixel art scaled up)
  const logicalWidth = 800;
  const logicalHeight = 340;
  const groundY = 280; // Horizon height on the canvas

  // Game loop & state references (refs used in animation loop to prevent closures from holding stale state)
  const stateRef = useRef<GameState>(gameState);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const cloudsRef = useRef<Cloud[]>([]);
  const mountainsRef = useRef<Mountain[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const trexImgRef = useRef<HTMLImageElement | null>(null);
  
  const planeStateRef = useRef({
    phase: 0, // 0: wait 4s, 1: plane1 flying, 2: wait 3s, 3: plane2 flying, 4: wait 3s (loop to 1)
    timer: 0,
    x: -300
  });

  // Asset References
  const planeImgRef = useRef<HTMLImageElement | null>(null);
  const plane2ImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.src = '/trex.png';
    trexImgRef.current = img;

    const p = new Image();
    p.src = "/plane.png";
    planeImgRef.current = p;

    const p2 = new Image();
    p2.src = "/plane2.png";
    plane2ImgRef.current = p2;
  }, []);
  
  // Dino positions & physics
  const dinoRef = useRef({
    x: 80,
    y: groundY - 48, // Stand height
    width: 44,
    height: 48,
    vy: 0,
    isJumping: false,
    isDucking: false,
    animFrame: 0,
    animTimer: 0,
    dustTimer: 0,
  });

  // Unique ID generators
  const nextIdRef = useRef(1);

  // Keep stateRef in sync
  useEffect(() => {
    stateRef.current = gameState;
  }, [gameState]);

  // Handle resizing dynamically via ResizeObserver
  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        // Keep correct display aspect ratio, canvas holds the fixed logical dimensions
        canvas.style.width = "100%";
        canvas.style.height = "auto";
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Initialize background elements
  const initBackground = () => {
    // Generate initial mountains
    const mountains: Mountain[] = [];
    let curX = 0;
    while (curX < logicalWidth * 2) {
      const width = 120 + Math.random() * 100;
      const height = 40 + Math.random() * 30;
      mountains.push({
        id: nextIdRef.current++,
        x: curX,
        y: groundY - height,
        width,
        height,
        points: [
          0, height,
          width * 0.25, height * 0.4 + Math.random() * 10,
          width * 0.4, height * 0.1 + Math.random() * 5,
          width * 0.65, height * 0.5 + Math.random() * 15,
          width * 0.8, height * 0.2 + Math.random() * 5,
          width, height
        ],
        color: Math.random() > 0.5 ? "#a48068" : "#8c6a54" // Mountain color tones matching desert horizon
      });
      curX += width - 10; // slightly overlap
    }
    mountainsRef.current = mountains;

    // Generate initial clouds
    const clouds: Cloud[] = [];
    for (let i = 0; i < 4; i++) {
      clouds.push({
        id: nextIdRef.current++,
        x: Math.random() * logicalWidth * 1.5,
        y: 30 + Math.random() * 50,
        speed: 0.2 + Math.random() * 0.4,
        scale: 0.8 + Math.random() * 0.5
      });
    }
    cloudsRef.current = clouds;
  };

  // Start the game
  const startGame = () => {
    dinoRef.current.y = groundY - 44;
    dinoRef.current.vy = 0;
    obstaclesRef.current = [];
    cloudsRef.current = [];
    particlesRef.current = [];
    planeStateRef.current = { phase: 0, timer: 0, x: -300 };
    nextIdRef.current = 0;
    initBackground();
    
    // Reset Dino position
    dinoRef.current = {
      x: 80,
      y: groundY - 44,
      width: 44,
      height: 44,
      vy: 0,
      isJumping: false,
      isDucking: false,
      animFrame: 0,
      animTimer: 0,
      dustTimer: 0,
    };

    setGameState((prev) => ({
      ...prev,
      isStarted: true,
      isGameOver: false,
      isPaused: false,
      score: 0,
      speed: prev.difficulty === "hard" ? 7 : prev.difficulty === "retro" ? 5 : 6,
      distanceTraveled: 0
    }));

    // Trigger audio resume if blocked
    playStartSound(isMuted);
  };

  // Trigger jump action
  const jump = () => {
    const dino = dinoRef.current;
    if (dino.isJumping || dino.isDucking || stateRef.current.isGameOver || stateRef.current.isPaused) return;
    
    // Set jump physics
    const jumpStrength = stateRef.current.difficulty === "hard" ? -12.5 : -11;
    dino.vy = jumpStrength;
    dino.isJumping = true;
    playJumpSound(isMuted);

    // Add dust burst at jump spot
    for (let i = 0; i < 8; i++) {
      particlesRef.current.push({
        id: nextIdRef.current++,
        x: dino.x + 10 + Math.random() * 20,
        y: groundY - 5,
        vx: -2 - Math.random() * 3,
        vy: -1 - Math.random() * 2,
        color: "#d1a18c",
        size: 2 + Math.random() * 3,
        alpha: 1,
        life: 30 + Math.random() * 20
      });
    }
  };

  // Keyboard and touch key controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;
      // Ignore keys if the user is typing inside a button or other inputs
      if (activeElement && (activeElement.tagName === "INPUT" || activeElement.tagName === "TEXTAREA")) return;

      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        if (!stateRef.current.isStarted) {
          startGame();
        } else if (stateRef.current.isGameOver) {
          startGame();
        } else if (!stateRef.current.isPaused) {
          jump();
        }
      }

      if (e.code === "ArrowDown") {
        e.preventDefault();
        if (stateRef.current.isStarted && !stateRef.current.isGameOver && !stateRef.current.isPaused && !dinoRef.current.isJumping) {
          if (!dinoRef.current.isDucking) {
            playDuckSound(isMuted);
          }
          dinoRef.current.isDucking = true;
          dinoRef.current.height = 30; // duck hitbox
        }
      }

      if (e.code === "KeyR") {
        e.preventDefault();
        startGame();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowDown") {
        dinoRef.current.isDucking = false;
        dinoRef.current.height = 44; // stand hitbox
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [isMuted]);

  // Countdown timer logic for resume
  useEffect(() => {
    if (countdown === null) return;
    
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setGameState(prev => ({ ...prev, isPaused: false }));
      setCountdown(null);
    }
  }, [countdown, setGameState]);

  // Main rendering & update loop
  useEffect(() => {
    initBackground();
    let animId: number;
    let lastTime = 0;
    let obstacleSpawnTimer = 0;

    const gameLoop = (timestamp: number) => {
      if (!lastTime) lastTime = timestamp;
      const dt = Math.min((timestamp - lastTime) / 16.666, 3); // cap delta time to prevent giant frame drops
      lastTime = timestamp;

      update(dt);
      render();

      animId = requestAnimationFrame(gameLoop);
    };

    const update = (dt: number) => {
      const state = stateRef.current;
      if (state.isPaused) return; // Completely freeze game loop physics when paused

      if (!state.isStarted || state.isGameOver) {
        // Slow scrolling clouds & particles even when game over or not started for visual flair!
        updateBackgroundOnly(dt);
        return;
      }

      // 1. Advance score and game speed
      const prevScore = state.score;
      const scoreInc = 0.15 * dt * (state.difficulty === "hard" ? 1.4 : 1.0);
      const newDistance = state.distanceTraveled + scoreInc;
      const newScore = Math.floor(newDistance);

      // Play milestone score beep every 100 points
      if (Math.floor(newScore / 100) > Math.floor(prevScore / 100) && newScore > 0) {
        playScoreSound(isMuted);
      }

      // Slowly increase speed as distance increases
      const maxSpeed = state.difficulty === "hard" ? 15 : state.difficulty === "retro" ? 10 : 12;
      const speedInc = 0.0015 * dt;
      const newSpeed = Math.min(state.speed + speedInc, maxSpeed);

      setGameState((prev) => ({
        ...prev,
        distanceTraveled: newDistance,
        score: newScore,
        speed: newSpeed
      }));

      // 2. Physics & Animations for Dino
      const dino = dinoRef.current;
      if (dino.isJumping) {
        const gravity = state.difficulty === "hard" ? 0.65 : 0.55;
        dino.vy += gravity * dt;
        dino.y += dino.vy * dt;

        if (dino.y >= groundY - dino.height) {
          dino.y = groundY - dino.height;
          dino.vy = 0;
          dino.isJumping = false;
        }
      }

      // Leg animations (alternating frames)
      dino.animTimer += dt;
      const animSpeed = dino.isDucking ? 4 : 6;
      if (dino.animTimer >= animSpeed) {
        dino.animFrame = dino.animFrame === 0 ? 1 : 0;
        dino.animTimer = 0;
      }

      // Running dust trails
      if (!dino.isJumping) {
        dino.dustTimer += dt;
        if (dino.dustTimer >= 8) {
          // Spawn run trail particles
          particlesRef.current.push({
            id: nextIdRef.current++,
            x: dino.x,
            y: groundY - 4,
            vx: -state.speed * 0.4 - Math.random() * 2,
            vy: -0.2 - Math.random() * 1,
            color: "#cca68c",
            size: 1 + Math.random() * 3,
            alpha: 0.7,
            life: 20 + Math.random() * 15
          });
          dino.dustTimer = 0;
        }
      }

      // 3. Update background mountains, clouds, and particles
      mountainsRef.current.forEach((m) => {
        m.x -= state.speed * 0.15 * dt; // slow mountain scrolling
      });
      // Recycle mountains when offscreen
      if (mountainsRef.current.length > 0 && mountainsRef.current[0].x + mountainsRef.current[0].width < 0) {
        const first = mountainsRef.current.shift()!;
        const last = mountainsRef.current[mountainsRef.current.length - 1];
        first.x = last.x + last.width - 5;
        mountainsRef.current.push(first);
      }

      cloudsRef.current.forEach((c) => {
        c.x -= c.speed * dt;
        if (c.x + 60 < 0) {
          c.x = logicalWidth + 20;
          c.y = 20 + Math.random() * 60;
        }
      });

      // Update planes state machine
      const pState = planeStateRef.current;
      if (pState.phase === 0) {
        pState.timer += dt * 16.666;
        if (pState.timer >= 4000) {
          pState.phase = 1;
          pState.x = -200;
        }
      } else if (pState.phase === 1) {
        pState.x += (state.speed * 0.4) * dt;
        if (pState.x > logicalWidth + 100) {
          pState.phase = 2;
          pState.timer = 0;
        }
      } else if (pState.phase === 2) {
        pState.timer += dt * 16.666;
        if (pState.timer >= 3000) {
          pState.phase = 3;
          pState.x = -200;
        }
      } else if (pState.phase === 3) {
        pState.x += (state.speed * 0.4) * dt;
        if (pState.x > logicalWidth + 100) {
          pState.phase = 4;
          pState.timer = 0;
        }
      } else if (pState.phase === 4) {
        pState.timer += dt * 16.666;
        if (pState.timer >= 3000) {
          pState.phase = 1;
          pState.x = -200;
        }
      }

      // Audio updates for both planes
      const plane1Visible = pState.phase === 1 && pState.x > -100 && pState.x < logicalWidth + 50;
      updatePlaneAudio(plane1Visible, state.isMuted, state.isGameOver);

      const plane2Visible = pState.phase === 3 && pState.x > -100 && pState.x < logicalWidth + 50;
      updatePlane2Audio(plane2Visible, state.isMuted, state.isGameOver);

      // Update particles
      particlesRef.current.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        p.alpha = Math.max(0, p.life / 50);
      });
      particlesRef.current = particlesRef.current.filter((p) => p.life > 0);

      // 4. Spawn and update obstacles
      obstacleSpawnTimer += dt;
      // Minimum gap between obstacles scales with speed to make jumps possible
      const minSpawnInterval = Math.max(50, 110 - state.speed * 4);
      if (obstacleSpawnTimer > minSpawnInterval && Math.random() < 0.015 * dt) {
        spawnObstacle(state.speed, state.score);
        obstacleSpawnTimer = 0;
      }

      // Update and filter off-screen obstacles
      obstaclesRef.current.forEach((obs) => {
        obs.x -= state.speed * obs.speedMultiplier * dt;

        // Bird wing flap animation
        if (obs.type === "pterodactyl") {
          obs.animTimer += dt;
          if (obs.animTimer > 10) {
            obs.frame = obs.frame === 0 ? 1 : 0;
            obs.animTimer = 0;
          }
        }
      });

      // Filter off-screen obstacles
      obstaclesRef.current = obstaclesRef.current.filter((obs) => obs.x + obs.width > -50);

      // 5. Collision Detection
      checkCollisions();
    };

    const updateBackgroundOnly = (dt: number) => {
      // Just drift clouds & scroll particles slightly
      cloudsRef.current.forEach((c) => {
        c.x -= c.speed * 0.2 * dt;
        if (c.x + 60 < 0) c.x = logicalWidth + 20;
      });

      // Planes should NOT animate when game is not running per request.
      updatePlaneAudio(false, stateRef.current.isMuted, stateRef.current.isGameOver);
      updatePlane2Audio(false, stateRef.current.isMuted, stateRef.current.isGameOver);

      particlesRef.current.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        p.alpha = Math.max(0, p.life / 50);
      });
      particlesRef.current = particlesRef.current.filter((p) => p.life > 0);
    };

    const spawnObstacle = (speed: number, score: number) => {
      const rand = Math.random();
      let obstacle: Obstacle;

      // Unlock flying pterodactyl bird after score > 200
      if (score > 200 && rand < 0.3) {
        // Birds can fly at 3 heights: low (must jump), middle (must duck or well-timed jump), high (no need to do anything)
        const heights = [groundY - 32, groundY - 60, groundY - 80];
        const flyHeight = heights[Math.floor(Math.random() * heights.length)];
        
        obstacle = {
          id: nextIdRef.current++,
          type: "pterodactyl",
          x: logicalWidth + 20,
          y: flyHeight,
          width: 38,
          height: 25,
          spriteIndex: 0,
          frame: 0,
          animTimer: 0,
          speedMultiplier: 1.15 // Pterodactyls fly slightly faster relative to background!
        };
      } else {
        // Spawn standard or large cactus
        const isLarge = Math.random() > 0.5;
        const width = isLarge ? 20 : 16;
        const height = isLarge ? 40 : 32;
        
        obstacle = {
          id: nextIdRef.current++,
          type: "cactus",
          x: logicalWidth + 20,
          y: groundY - height,
          width,
          height,
          spriteIndex: isLarge ? 1 : 0,
          frame: 0,
          animTimer: 0,
          speedMultiplier: 1.0
        };
      }

      // Ensure we don't spawn right on top of a very close obstacle
      const tooClose = obstaclesRef.current.some((o) => Math.abs(o.x - obstacle.x) < 220);
      if (!tooClose) {
        obstaclesRef.current.push(obstacle);
      }
    };

    const checkCollisions = () => {
      const dino = dinoRef.current;
      const obstacles = obstaclesRef.current;

      for (let obs of obstacles) {
        // Shrink hitboxes slightly (4-6 pixels padding) for extra-fair collision gameplay.
        const hitPaddingDinoX = 6;
        const hitPaddingDinoY = dino.isDucking ? 2 : 6;
        const hitPaddingObsX = 4;
        const hitPaddingObsY = 4;

        const dLeft = dino.x + hitPaddingDinoX;
        const dRight = dino.x + dino.width - hitPaddingDinoX;
        const dTop = dino.y + hitPaddingDinoY;
        const dBottom = dino.y + dino.height;

        const oLeft = obs.x + hitPaddingObsX;
        const oRight = obs.x + obs.width - hitPaddingObsX;
        const oTop = obs.y + hitPaddingObsY;
        const oBottom = obs.y + obs.height;

        // Check AABB collision
        if (dRight > oLeft && dLeft < oRight && dBottom > oTop && dTop < oBottom) {
          // CRASH GAME OVER!
          handleGameOver();
          break;
        }
      }
    };

    const handleGameOver = () => {
      playCrashSound(isMuted);

      // Create glowing neon explosion debris sparks!
      const dino = dinoRef.current;
      for (let i = 0; i < 25; i++) {
        particlesRef.current.push({
          id: nextIdRef.current++,
          x: dino.x + dino.width / 2 + (Math.random() - 0.5) * 15,
          y: dino.y + dino.height / 2 + (Math.random() - 0.5) * 15,
          vx: (Math.random() - 0.5) * 8,
          vy: -2 - Math.random() * 7,
          color: Math.random() > 0.4 ? "#f43f5e" : "#10b981", // Rose / emerald cyber debris
          size: 2 + Math.random() * 4,
          alpha: 1,
          life: 40 + Math.random() * 30
        });
      }

      setGameState((prev) => {
        const newHighScore = prev.score > prev.highScore ? prev.score : prev.highScore;
        // Save to local storage
        localStorage.setItem("cyber_dino_highscore", newHighScore.toString());
        return {
          ...prev,
          isGameOver: true,
          highScore: newHighScore
        };
      });
    };

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Clear the canvas
      ctx.clearRect(0, 0, logicalWidth, logicalHeight);

      // 1. Draw SKY GRADIENT (sky blue to white near ground mirroring screenshot)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
      skyGrad.addColorStop(0, "#6896A9");   // sky blue top
      skyGrad.addColorStop(1.0, "#ffffff");  // white near the ground
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, logicalWidth, groundY);

      // 2. Draw CLOUDS
      cloudsRef.current.forEach((c) => {
        drawSprite(ctx, CLOUD_SPRITE, c.x, c.y, c.scale);
      });

      // 2.5 Draw PLANES
      const pState = planeStateRef.current;
      const planeSize = dinoRef.current.width * 1.5; // Exact size of T-Rex rendering
      const planeY = 15; // Aligned horizontally with the score text
      
      if (pState.phase === 1 && planeImgRef.current && planeImgRef.current.complete && planeImgRef.current.naturalWidth > 0) {
        ctx.drawImage(planeImgRef.current, pState.x, planeY, planeSize, planeSize);
      }
      
      if (pState.phase === 3 && plane2ImgRef.current && plane2ImgRef.current.complete && plane2ImgRef.current.naturalWidth > 0) {
        ctx.drawImage(plane2ImgRef.current, pState.x, planeY, planeSize, planeSize);
      }

      // 3. Draw DISTANT MOUNTAINS
      mountainsRef.current.forEach((m) => {
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.moveTo(m.x + m.points[0], m.y + m.points[1]);
        for (let i = 2; i < m.points.length; i += 2) {
          ctx.lineTo(m.x + m.points[i], m.y + m.points[i + 1]);
        }
        ctx.closePath();
        ctx.fill();

        // Give the mountain a subtle pixelated top cap highlight
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(m.x + m.points[0], m.y + m.points[1]);
        for (let i = 2; i < m.points.length - 2; i += 2) {
          ctx.lineTo(m.x + m.points[i], m.y + m.points[i + 1]);
        }
        ctx.stroke();
      });

      // 4. Draw GROUND (black road & layers with tiny brown/grey details)
      // Ground flat dark band
      ctx.fillStyle = "#161618"; // dark black tarmac/ground base
      ctx.fillRect(0, groundY, logicalWidth, logicalHeight - groundY);

      // White/grey asphalt texture dots
      ctx.fillStyle = "#2d2e30";
      for (let i = 0; i < logicalWidth; i += 40) {
        const offset = (Math.sin(i) * 15) + (stateRef.current.distanceTraveled * -stateRef.current.speed * 0.4) % 40;
        ctx.fillRect(i + offset, groundY + 8, 3, 2);
        ctx.fillRect(i + offset + 15, groundY + 22, 2, 2);
        ctx.fillRect(i + offset + 28, groundY + 38, 4, 2);
      }

      // Draw top ground horizon lining
      ctx.fillStyle = "#2a2b2e";
      ctx.fillRect(0, groundY - 2, logicalWidth, 2);

      // 5. Draw PARTICLES (dust & explosion debris)
      particlesRef.current.forEach((p) => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      });
      ctx.globalAlpha = 1.0; // reset

      // 6. Draw OBSTACLES (Cactus & Flying Birds)
      obstaclesRef.current.forEach((obs) => {
        if (obs.type === "cactus") {
          const sprite = obs.spriteIndex === 1 ? CACTUS_LARGE : CACTUS_SMALL;
          // Render nicely scaled
          drawSprite(ctx, sprite, obs.x, obs.y, 1.25);
        } else if (obs.type === "pterodactyl") {
          const sprite = obs.frame === 0 ? BIRD_SPRITES.flap1 : BIRD_SPRITES.flap2;
          drawSprite(ctx, sprite, obs.x, obs.y, 1.15);
        }
      });

      // 7. Draw DINO (T-Rex)
      const dino = dinoRef.current;
      const state = stateRef.current;

      if (trexImgRef.current && trexImgRef.current.complete && trexImgRef.current.naturalWidth > 0) {
        let drawWidth = dino.width * 1.5;
        let drawHeight = dino.height * 1.5;
        if (dino.isDucking) {
          drawHeight = dino.height * 1.8; // stretch a bit if ducking
        }
        ctx.drawImage(trexImgRef.current, dino.x - 10, dino.y - 10, drawWidth, drawHeight);
      } else {
        let dinoSprite = DINO_SPRITES.stand;
        if (!state.isStarted) {
          dinoSprite = DINO_SPRITES.stand;
        } else if (state.isGameOver) {
          dinoSprite = DINO_SPRITES.dead;
        } else if (dino.isJumping) {
          dinoSprite = DINO_SPRITES.stand; // Stand legs in mid-air
        } else if (dino.isDucking) {
          dinoSprite = dino.animFrame === 0 ? DINO_SPRITES.duck1 : DINO_SPRITES.duck2;
        } else {
          dinoSprite = dino.animFrame === 0 ? DINO_SPRITES.run1 : DINO_SPRITES.run2;
        }
        // Draw the dino perfectly onto the canvas
        drawSprite(ctx, dinoSprite, dino.x, dino.y, 1.3);
      }
    };

    // Helper to draw customized pixel sprite
    const drawSprite = (
      ctx: CanvasRenderingContext2D,
      sprite: string[],
      x: number,
      y: number,
      pixelSize: number
    ) => {
      const height = sprite.length;
      const width = sprite[0].length;

      for (let r = 0; r < height; r++) {
        const row = sprite[r];
        for (let c = 0; c < width; c++) {
          const char = row[c];
          if (char === " " || char === undefined) continue;

          let color = "transparent";
          if (char === "O") {
            color = "#111112"; // Outer outline black
          } else if (char === "Z") {
            color = "#202022"; // Deep charcoal black dino body
          } else if (char === "X") {
            color = "#ff3355"; // crashed crossed eyes red/cyan accent
          } else if (char === "W") {
            color = "#ffffff"; // White highlights
          } else if (char === "K") {
            color = "#000000"; // Pupil black
          } else if (char === "T") {
            color = "#f3f4f6"; // Teeth white
          } else if (char === "U") {
            color = "#a08170"; // Underbelly tan/brown highlight from image
          } else if (char === "H") {
            color = "#6c6e72"; // Grey snout/ridge highlight
          } else if (char === "S") {
            color = "#111112"; // Deep carbon shadow
          } else if (char === "C") {
            color = "#18181a"; // Cactus dark body mirroring image
          } else if (char === "L") {
            color = "#4c4d51"; // Cactus bright lit outline
          } else if (char === "B") {
            color = "#231f1e"; // Pterodactyl body black-brown
          } else if (char === "E") {
            color = "#ffffff"; // Pterodactyl eye
          }

          if (color !== "transparent") {
            ctx.fillStyle = color;
            ctx.fillRect(x + c * pixelSize, y + r * pixelSize, pixelSize, pixelSize);
          }
        }
      }
    };

    animId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animId);
  }, [isMuted]);

  return (
    <div id="canvas-wrapper" ref={containerRef} className="relative w-full overflow-hidden">
      
      {/* Absolute Overlaid Neon Segment Scoreboard */}
      <div className="absolute top-4 left-6 right-6 flex justify-between items-start pointer-events-none z-10 font-mono select-none">
        {/* Score indicator */}
        <div className="flex flex-col">
          <span className="text-[10px] md:text-xs text-neutral-950 font-black tracking-widest uppercase">SCORE</span>
          <span className="text-3xl md:text-4xl font-extrabold tracking-wider filter drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]" style={{ color: "#111112" }}>
            {String(gameState.score).padStart(5, "0")}
          </span>
        </div>

        {/* Pause Button */}
        {gameState.isStarted && !gameState.isGameOver && !gameState.isPaused && countdown === null && (
          <div className="absolute left-1/2 -translate-x-1/2">
            <button 
              onClick={() => setGameState(prev => ({ ...prev, isPaused: true }))}
              className="pointer-events-auto p-2 md:p-3 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-900/60 hover:text-white transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:scale-110 active:scale-95"
            >
              <Pause className="w-6 h-6 md:w-8 md:h-8 fill-emerald-400/50" />
            </button>
          </div>
        )}

        {/* High Score indicator */}
        <div className="flex flex-col items-end">
          <span className="text-[10px] md:text-xs text-neutral-950 font-black tracking-widest uppercase">HIGH SCORE</span>
          <span className="text-3xl md:text-4xl font-extrabold tracking-wider filter drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]" style={{ color: "#111112" }}>
            {String(gameState.highScore).padStart(5, "0")}
          </span>
        </div>
      </div>

      {/* Main Canvas element */}
      <canvas
        id="trex-viewport-canvas"
        ref={canvasRef}
        width={logicalWidth}
        height={logicalHeight}
        className="block bg-zinc-950 max-h-[88vh] object-contain w-full cursor-pointer transition-all"
        onClick={() => {
          if (!gameState.isStarted || gameState.isGameOver) {
            startGame();
          } else if (!gameState.isPaused) {
            jump();
          }
        }}
      />

      {/* Screen Overlay (Start/Game Over/Pause state views) */}
      {(!gameState.isStarted || gameState.isGameOver || gameState.isPaused) && (
        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-center p-6 backdrop-blur-sm z-10 animate-fade-in">
          {countdown !== null ? (
            <div className="flex items-center justify-center">
              <span className="text-8xl md:text-9xl font-black text-emerald-400 filter drop-shadow-[0_0_20px_rgba(16,185,129,0.8)] animate-pulse font-mono">
                {countdown}
              </span>
            </div>
          ) : gameState.isPaused ? (
            <div className="space-y-4">
              <div className="inline-flex p-3 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 animate-pulse">
                <Pause className="w-8 h-8 fill-emerald-400" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-emerald-400 tracking-wider font-mono uppercase">
                  SYSTEM PAUSED
                </h2>
              </div>
              <div className="pt-2">
                <button
                  onClick={() => setCountdown(3)}
                  className="px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold rounded-lg font-mono tracking-widest uppercase transition-all shadow-[0_0_20px_rgba(16,185,129,0.5)] transform hover:scale-105"
                >
                  RESUME
                </button>
              </div>
            </div>
          ) : gameState.isGameOver ? (
            <div className="space-y-4">
              <div className="inline-flex p-3 rounded-full bg-rose-950/40 border border-rose-500/30 text-rose-400 animate-bounce">
                <RefreshCw className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-rose-500 tracking-wider font-mono uppercase">
                  SYSTEM OVERLOAD
                </h2>
                <p className="text-xs text-neutral-400 font-mono mt-1">DINO SYSTEM DISRUPTED BY OBSTACLE</p>
              </div>

              {gameState.score === gameState.highScore && gameState.score > 0 && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-950/50 border border-emerald-500/40 rounded text-emerald-400 text-xs font-mono">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>NEW CALIBRATED RECORD!</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  onClick={startGame}
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-neutral-950 font-bold rounded-lg font-mono tracking-wider transition-all shadow-[0_0_15px_rgba(244,63,94,0.4)] transform hover:scale-105"
                >
                  REBOOT ENGINE [SPACE]
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="inline-flex p-3 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 animate-pulse">
                <Play className="w-8 h-8 fill-emerald-400" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-emerald-400 tracking-wider font-mono uppercase">
                  T-REX READY
                </h2>
                <p className="text-xs text-neutral-400 font-mono mt-1">PRESS SPACE TO BEGIN SECURE TRANSMISSION</p>
              </div>

              <div className="pt-2">
                <button
                  onClick={startGame}
                  className="px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold rounded-lg font-mono tracking-widest uppercase transition-all shadow-[0_0_20px_rgba(16,185,129,0.5)] transform hover:scale-105"
                >
                  LAUNCH SIMULATION
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
