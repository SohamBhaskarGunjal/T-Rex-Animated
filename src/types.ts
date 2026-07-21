/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GameState {
  isStarted: boolean;
  isGameOver: boolean;
  isPaused: boolean;
  score: number;
  highScore: number;
  speed: number;
  distanceTraveled: number;
  isMuted: boolean;
  difficulty: "normal" | "hard" | "retro";
}

export interface Obstacle {
  id: number;
  type: "cactus" | "pterodactyl";
  x: number;
  y: number;
  width: number;
  height: number;
  spriteIndex: number; // For variation (e.g. single/double cactus or bird height)
  frame: number;       // For animation frames (bird flap)
  animTimer: number;
  speedMultiplier: number;
}

export interface Cloud {
  id: number;
  x: number;
  y: number;
  speed: number;
  scale: number;
}

export interface Mountain {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  points: number[]; // relative coordinates for pixelated peaks
  color: string;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
}
