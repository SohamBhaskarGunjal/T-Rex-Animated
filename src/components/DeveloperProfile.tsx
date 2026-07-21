import React from "react";
import { Sparkles, X, Briefcase, Linkedin, Github, Instagram, Globe } from "lucide-react";

interface DeveloperProfileProps {
  onClose: () => void;
}

export const DeveloperProfile: React.FC<DeveloperProfileProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      {/* Modal Container */}
      <div className="relative w-full max-w-lg bg-[#0a0a0a] rounded-xl border border-[#10b981] shadow-[0_0_30px_rgba(16,185,129,0.2)] overflow-hidden">
        
        {/* Subtle green glow at the top */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150%] h-32 bg-emerald-500/10 blur-[50px] rounded-[100%] pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-2">
          <div className="flex items-center gap-2 text-emerald-500">
            <Sparkles className="w-5 h-5" />
            <h2 className="text-sm font-bold tracking-widest uppercase font-mono">Developer Profile</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 pt-2">
          
          {/* Profile Header */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-24 h-24 rounded-full p-1 border border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.4)] mb-4">
              <img 
                src="https://github.com/SohamBhaskarGunjal.png" 
                alt="Soham Bhaskar Gunjal" 
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">Soham Bhaskar Gunjal</h1>
            <div className="flex items-center gap-1.5 text-xs font-mono tracking-widest text-emerald-500 uppercase">
              <Briefcase className="w-3.5 h-3.5" />
              <span>Creative Developer & Interaction Designer</span>
            </div>
          </div>

          <div className="h-px w-full bg-white/5 mb-6" />

          {/* Biography */}
          <div className="mb-8">
            <h3 className="text-[11px] font-mono tracking-widest text-neutral-500 uppercase mb-3">Biography</h3>
            <p className="text-neutral-300 text-sm leading-relaxed">
              Passionate about pushing the boundaries of real-time web graphics, AI-assisted computer vision, and interactive spatial interfaces.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-[11px] font-mono tracking-widest text-neutral-500 uppercase mb-3">Connect & Links</h3>
            
            <div className="grid grid-cols-2 gap-3 mb-3">
              <a 
                href="https://www.linkedin.com/in/soham-gunjal-a49b75324/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3.5 rounded-lg bg-[#141414] hover:bg-[#1a1a1a] border border-transparent hover:border-white/10 transition-colors group"
              >
                <Linkedin className="w-5 h-5 text-[#0a66c2]" />
                <span className="text-sm font-medium text-neutral-300 group-hover:text-white font-mono">LinkedIn</span>
              </a>
              
              <a 
                href="https://github.com/SohamBhaskarGunjal" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3.5 rounded-lg bg-[#141414] hover:bg-[#1a1a1a] border border-transparent hover:border-white/10 transition-colors group"
              >
                <Github className="w-5 h-5 text-white" />
                <span className="text-sm font-medium text-neutral-300 group-hover:text-white font-mono">GitHub</span>
              </a>
            </div>

            <a 
              href="https://www.instagram.com/_soham_0008_" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3.5 rounded-lg bg-[#141414] hover:bg-[#1a1a1a] border border-transparent hover:border-white/10 transition-colors group mb-4"
            >
              <Instagram className="w-5 h-5 text-[#E1306C]" />
              <span className="text-sm font-medium text-neutral-300 group-hover:text-white font-mono">Instagram</span>
            </a>

            <a 
              href="#" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 p-3.5 rounded-lg bg-[#141414] hover:bg-[#1a1a1a] border border-transparent hover:border-white/10 transition-colors group"
            >
              <Globe className="w-5 h-5 text-emerald-500" />
              <span className="text-sm font-medium text-neutral-300 group-hover:text-white font-mono">Portfolio Website</span>
            </a>

          </div>
        </div>
      </div>
    </div>
  );
};
