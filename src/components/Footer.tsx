export function Footer() {
  return (
    <footer className="w-full py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <a
          href="https://www.all-dope-list.live/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-[234px] h-[60px] flex items-center justify-between rounded-lg px-4 transition-transform hover:scale-105 active:scale-95 mx-auto"
          style={{
            background: 'linear-gradient(135deg, #f37335 0%, #fdc830 100%)'
          }}
        >
          <div className="flex items-center gap-3">
            <div className="text-3xl">🛍️</div>
            <div>
              <div className="text-white font-bold text-base">DOPELIST</div>
              <div className="text-white/90 text-[11px]">Free Local Classifieds</div>
            </div>
          </div>
          <div className="text-white text-xl">→</div>
        </a>

        <div className="glass-panel rounded-2xl p-6 text-center border border-white/20">
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2">
              <img
                src="/remove_background_project.png"
                alt="Developer"
                className="w-10 h-10 object-contain"
                style={{
                  filter: 'drop-shadow(0 0 8px rgba(139, 92, 246, 0.6))',
                }}
              />
              <h3 className="text-white font-bold text-lg glow-text">
                Developed by Shawnell Harrison
              </h3>
            </div>
            <p className="text-white/80 text-sm">
              Nuclear Cat App Co.
            </p>
            <p className="text-white/60 text-xs">
              Crafted with passion for productivity and gamification
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-white/50 text-xs">
              &copy; {new Date().getFullYear()} Nuclear Cat App Co. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
