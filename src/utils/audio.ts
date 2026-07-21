/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

let startAudio: HTMLAudioElement | null = null;
let planeAudio: HTMLAudioElement | null = null;
let plane2Audio: HTMLAudioElement | null = null;
let crashAudio: HTMLAudioElement | null = null;

export function stopAllSounds() {
  if (planeAudio && !planeAudio.paused) {
    planeAudio.pause();
    planeAudio.currentTime = 0;
  }
  if (plane2Audio && !plane2Audio.paused) {
    plane2Audio.pause();
    plane2Audio.currentTime = 0;
  }
  if (startAudio && !startAudio.paused) {
    startAudio.pause();
    startAudio.currentTime = 0;
  }
  if (crashAudio && !crashAudio.paused) {
    crashAudio.pause();
    crashAudio.currentTime = 0;
  }
}

export function playStartSound(isMuted: boolean) {
  if (typeof window === "undefined") return;
  stopAllSounds(); // Stop crash sound or any other lingering sounds when restarting
  if (isMuted) return;
  
  if (!startAudio) {
    startAudio = new Audio('/are-baap-re-yaad-aya.mp3');
  }
  startAudio.currentTime = 0;
  startAudio.play().catch(e => console.error("Failed to play start sound:", e));
}

export function playJumpSound(isMuted: boolean) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = "square";
    // Quick rising pitch for jump
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
    
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.1);
  } catch(e) {
    console.error("Failed to play jump sound:", e);
  }
}

export function playDuckSound(isMuted: boolean) {
  if (isMuted) return;
  try {
    const audio = new Audio('/le-beta.mp3');
    audio.play().catch(e => console.error("Failed to play duck sound:", e));
  } catch(e) {}
}

export function updatePlaneAudio(isOnScreen: boolean, isMuted: boolean, isGameOver: boolean = false) {
  if (typeof window === "undefined") return;
  
  if (!planeAudio) {
    planeAudio = new Audio('/is-sajjan-ko-kya-takleef-hai-bhai.mp3');
    planeAudio.loop = false;
  }

  planeAudio.muted = isMuted;

  // Stop plane audio if game is over or if it's no longer on screen
  if (isGameOver || !isOnScreen || isMuted) {
    if (!planeAudio.paused) {
      planeAudio.pause();
      planeAudio.currentTime = 0; 
    }
  } else if (isOnScreen && !isMuted) {
    if (planeAudio.paused) {
      planeAudio.play().catch(e => console.error("Failed to play plane audio:", e));
    }
  }
}

export function updatePlane2Audio(isOnScreen: boolean, isMuted: boolean, isGameOver: boolean = false) {
  if (typeof window === "undefined") return;
  
  if (!plane2Audio) {
    plane2Audio = new Audio('/ganna.m4a');
    plane2Audio.loop = false;
  }

  plane2Audio.muted = isMuted;

  if (isGameOver || !isOnScreen || isMuted) {
    if (!plane2Audio.paused) {
      plane2Audio.pause();
      plane2Audio.currentTime = 0; 
    }
  } else if (isOnScreen && !isMuted) {
    if (plane2Audio.paused) {
      plane2Audio.play().catch(e => console.error("Failed to play plane2 audio:", e));
    }
  }
}

export function playCrashSound(isMuted: boolean) {
  if (typeof window === "undefined") return;
  stopAllSounds(); // Immediately stop the plane and start sounds
  if (isMuted) return;
  
  if (!crashAudio) {
    crashAudio = new Audio('/acha-ji-aisa-hai-kya.mp3');
    crashAudio.loop = false; // Play only once per user request
  }
  crashAudio.currentTime = 0;
  crashAudio.play().catch(e => console.error("Failed to play crash sound:", e));
}

export function playScoreSound(isMuted: boolean) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    // Retro dual tone high pitch beep-beep
    const playBeep = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "square";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.01, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration);
    };

    playBeep(880, now, 0.08);       // High note
    playBeep(1174.66, now + 0.09, 0.15); // Higher note
  } catch (e) {
    console.error("Failed to play sound:", e);
  }
}
