import React from "react";

interface DisclaimerProps {
  onAccept: () => void;
}

export const Disclaimer: React.FC<DisclaimerProps> = ({ onAccept }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-neutral-950 flex flex-col items-center justify-center p-4 md:p-8 overflow-hidden font-mono bg-scanlines">
      {/* Background Matrix-style glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.05),transparent_70%)] pointer-events-none" />

      {/* The scrolling container */}
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto no-scrollbar animate-scroll-up relative z-10">
        
        <div className="border border-emerald-500/30 bg-[#0a0a0a]/90 backdrop-blur-md p-6 md:p-10 rounded-xl shadow-[0_0_40px_rgba(16,185,129,0.15)] text-emerald-400">
          
          <div className="flex items-center justify-center mb-8">
            <h1 className="text-3xl md:text-4xl font-extrabold text-center tracking-widest uppercase filter drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]">
              Disclaimer
            </h1>
          </div>
          
          <div className="space-y-6 text-sm md:text-base leading-relaxed text-emerald-100/90 font-sans">
            <p>
              This web application is created solely for entertainment, educational, and recreational purposes. The content, features, and interactions within this application are intended as humor, fun, or fictional experiences and should not be interpreted as statements of fact or personal opinions.
            </p>
            <p>
              The developer does not intend to offend, insult, harass, discriminate against, or harm any individual, group, organization, religion, culture, or community. Any names, characters, events, or similarities to real persons or situations are purely coincidental unless explicitly stated.
            </p>
            <p>
              If you find any content offensive, misleading, or inappropriate, please understand that no harm or disrespect was intended. I sincerely apologize for any discomfort or inconvenience caused. Your feedback is appreciated and will help improve the application.
            </p>
            <p>
              By using this application, you acknowledge that it is provided for entertainment purposes only and that you use it at your own discretion. The developer shall not be held responsible for misunderstandings, personal interpretations, emotional reactions, or misuse of the application or its content.
            </p>
            <p>
              If you believe any content violates your rights or applicable laws, please contact the developer so the issue can be reviewed and, where appropriate, corrected or removed as soon as reasonably possible. Thank you for using this application responsibly.
            </p>
          </div>

          <div className="mt-10 flex justify-center">
            <button
              onClick={onAccept}
              className="px-10 py-4 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-extrabold rounded-lg shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all uppercase tracking-widest text-lg transform hover:scale-105 active:scale-95"
            >
              OK, I Understand
            </button>
          </div>
        </div>
      </div>
      
      {/* Hide scrollbar styles for this specific component */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};
