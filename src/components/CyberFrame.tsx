/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Volume2, VolumeX, ShieldAlert, Cpu, Award, Info } from "lucide-react";

interface CyberFrameProps {
  children: React.ReactNode;
  score: number;
  highScore: number;
  isMuted: boolean;
  onToggleMute: () => void;
  difficulty: "normal" | "hard" | "retro";
  onChangeDifficulty: (diff: "normal" | "hard" | "retro") => void;
  onResetHighScore: () => void;
  onOpenProfile: () => void;
}

export const CyberFrame: React.FC<CyberFrameProps> = ({
  children,
  score,
  highScore,
  isMuted,
  onToggleMute,
  difficulty,
  onChangeDifficulty,
  onResetHighScore,
  onOpenProfile,
}) => {
  return (
    <div id="cyber-viewport-container" className="relative flex flex-col items-center justify-center min-h-screen bg-neutral-950 text-neutral-200 select-none font-sans p-2 overflow-hidden">
      {/* Matrix background glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.08),transparent_70%)] pointer-events-none" />

      {/* Main Game Frame container */}
      <div className="w-full max-w-[98vw] xl:max-w-none relative">
        
        {/* Cyberpunk Cockpit Outer Bezel */}
        <div className="relative bg-zinc-900/40 backdrop-blur-md rounded-2xl p-2 sm:p-4 border border-emerald-500/30 shadow-[0_0_50px_rgba(16,185,129,0.15)] overflow-hidden">
          
          {/* Cyber Tech Corners (Angled neon brackets mirroring the screenshot's cockpit style) */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-xl pointer-events-none" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-xl pointer-events-none" />

          {/* Subtly angled glowing sci-fi lines */}
          <div className="absolute top-3 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
          <div className="absolute bottom-3 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />

          {/* Top Panel - Title & Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-center pb-4 mb-4 border-b border-emerald-500/20 gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded bg-emerald-950/50 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <Cpu className="w-5 h-5 text-emerald-400 animate-pulse" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-widest text-emerald-400 font-mono uppercase">
                  T-Rex Cyber-Run
                </h1>
                <p className="text-xs text-neutral-400 font-mono">SYSTEM READY // SECURE_RUN_V3.1</p>
              </div>
            </div>

            {/* Quick Actions (About, Mute) */}
            <div className="flex items-center gap-3">
              {/* About Button */}
              <button
                onClick={onOpenProfile}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/50 transition-all shadow-[0_0_10px_rgba(16,185,129,0.15)] group"
              >
                <Info className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider hidden sm:block">About</span>
              </button>

              {/* Mute Button */}
              <button
                onClick={onToggleMute}
                className="p-2 rounded-lg bg-zinc-950/80 border border-emerald-500/20 text-neutral-400 hover:text-emerald-400 hover:border-emerald-500/40 transition-all shadow-sm"
                title={isMuted ? "Unmute sound" : "Mute sound"}
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              </button>
            </div>
          </div>

          {/* Interactive Screen viewport (The actual canvas and retro layout lives here) */}
          <div className="relative bg-zinc-950 rounded-xl overflow-hidden border border-emerald-500/10 shadow-[inset_0_0_30px_rgba(0,0,0,0.8)]">
            {/* Horizontal scanning lines overlay (retro screen look) */}
            <div className="absolute inset-0 bg-scanlines pointer-events-none opacity-[0.03] z-20" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-500/[0.01] to-transparent pointer-events-none z-20" />
            
            {/* The canvas child is injected here */}
            {children}
          </div>

          {/* Bottom Panel - Tech status, High score settings & Controls description */}
          <div className="flex flex-col sm:flex-row justify-between items-center mt-4 pt-4 border-t border-emerald-500/20 text-xs font-mono text-neutral-400 gap-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-emerald-500/70" />
              <span>CONTROLS: [SPACE] / [↑] JUMP | [↓] DUCK | [R] RESET</span>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={onResetHighScore}
                className="hover:text-rose-400 flex items-center gap-1 transition-colors group"
                title="Reset local high score"
              >
                <Award className="w-4 h-4 text-neutral-400 group-hover:text-rose-400" />
                <span>RESET BEST</span>
              </button>
              <span className="text-emerald-500/50">||</span>
              <span>GRID COORD: 120.31X / 44.11Y</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
