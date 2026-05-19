export function DastardlyLogo() {
  return (
    <div className="relative flex items-center justify-center py-4">
      <div className="logo-container">
        <h1 className="dastardly-logo">Dastardly</h1>
        <div className="logo-glow"></div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@900&display=swap');

        .logo-container {
          position: relative;
          filter: drop-shadow(0 0 20px rgba(0, 255, 255, 0.4));
        }

        .dastardly-logo {
          font-family: 'Orbitron', sans-serif;
          font-size: clamp(1.5rem, 5vw, 2.5rem);
          font-weight: 900;
          letter-spacing: 0.12em;
          margin: 0;
          position: relative;
          display: inline-block;
          transform-style: preserve-3d;
        }

        .dastardly-logo {
          background: linear-gradient(
            135deg,
            #00ffff 0%,
            #00d4ff 25%,
            #0099ff 50%,
            #6b5cff 75%,
            #ff00ff 100%
          );
          background-size: 300% 300%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: gradientFlow 8s ease infinite;
          filter: drop-shadow(0 0 15px rgba(0, 255, 255, 0.6))
                  drop-shadow(0 0 25px rgba(255, 0, 255, 0.3));
          transform: translateZ(15px);
        }

        .logo-glow {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 110%;
          height: 120%;
          background: radial-gradient(
            ellipse at center,
            rgba(0, 255, 255, 0.15) 0%,
            rgba(138, 43, 226, 0.1) 40%,
            transparent 70%
          );
          animation: pulseGlow 4s ease-in-out infinite;
          pointer-events: none;
          z-index: -1;
        }

        @keyframes gradientFlow {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        @keyframes pulseGlow {
          0%, 100% {
            opacity: 0.6;
            transform: translate(-50%, -50%) scale(1);
          }
          50% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1.05);
          }
        }

        @media (max-width: 640px) {
          .dastardly-logo {
            letter-spacing: 0.08em;
          }
        }
      `}</style>
    </div>
  );
}
