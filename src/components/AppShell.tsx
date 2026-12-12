import { Compass, Home, Layers, Plus, Sparkles, User, Volume2, VolumeX } from 'lucide-react';
import type { SurfaceTab, VisualSensoryMode } from '../types/adhdes';

interface AppShellProps {
  activeSurface: SurfaceTab;
  sensoryMode: VisualSensoryMode;
  onSelectSurface: (surface: SurfaceTab) => void;
  onToggleCalm: () => void;
  onOpenNewSpark: () => void;
  children: React.ReactNode;
}

export function AppShell({
  activeSurface,
  sensoryMode,
  onSelectSurface,
  onToggleCalm,
  onOpenNewSpark,
  children,
}: AppShellProps) {
  const isCalm = sensoryMode === 'calm';

  const navItems: Array<{ id: SurfaceTab; label: string }> = [
    { id: 'home', label: 'Home' },
    { id: 'dashboard', label: 'Workspace' },
    { id: 'profile', label: 'Profile' },
    { id: 'onboarding', label: 'Calibration' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-ink)]">
      {/* Top Bar Contract: strictly 3 zones on desktop, compact 48px mobile bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 h-12 lg:h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onSelectSurface('home')}
            className="font-display text-lg lg:text-xl font-bold tracking-tight text-[var(--text-ink)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
          >
            ADHDes
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[var(--text-muted)]"
          >
            {navItems.map((item) => {
              const active = activeSurface === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSurface(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[var(--accent-primary)] text-[var(--text-ink)] font-semibold'
                      : 'border-transparent hover:text-[var(--text-ink)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenNewSpark}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] lg:min-h-[42px] text-xs lg:text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>New Spark</span>
            </button>
          </div>
        </div>
      </header>

      {/* Always-accessible low-stim utility ribbon positioned below header (out of header contract) */}
      <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/65">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-1.5 flex items-center justify-between gap-4 text-xs">
          <span className="text-[var(--text-muted)] sm:hidden">
            Design, Fine Art &amp; Craft
          </span>
          <span className="text-[var(--text-muted)] hidden sm:inline">
            Design, Fine Art &amp; Craft Studio · Music Welcomed
          </span>
          <button
            type="button"
            onClick={onToggleCalm}
            aria-pressed={isCalm}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isCalm
                ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-ink)] border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {isCalm ? (
              <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{isCalm ? 'Calm / Low-Stim: On' : 'Calm / Low-Stim'}</span>
          </button>
        </div>
      </div>

      <main className="flex-1 pb-20 lg:pb-12">{children}</main>

      {/* Mobile Bottom Thumb-Zone Navigation (56px high, aggregate sticky <= 12.5% of 844px viewport) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-hairline)] grid grid-cols-4 items-center"
      >
        <button
          type="button"
          onClick={() => onSelectSurface('home')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            activeSurface === 'home'
              ? 'text-[var(--accent-primary)] font-semibold'
              : 'text-[var(--text-muted)]'
          }`}
        >
          <Home className="w-5 h-5" aria-hidden="true" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectSurface('dashboard')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            activeSurface === 'dashboard'
              ? 'text-[var(--accent-primary)] font-semibold'
              : 'text-[var(--text-muted)]'
          }`}
        >
          <Layers className="w-5 h-5" aria-hidden="true" />
          <span>Workspace</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectSurface('profile')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            activeSurface === 'profile'
              ? 'text-[var(--accent-primary)] font-semibold'
              : 'text-[var(--text-muted)]'
          }`}
        >
          <User className="w-5 h-5" aria-hidden="true" />
          <span>Profile</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectSurface('onboarding')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            activeSurface === 'onboarding'
              ? 'text-[var(--accent-primary)] font-semibold'
              : 'text-[var(--text-muted)]'
          }`}
        >
          {activeSurface === 'onboarding' ? (
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Compass className="w-5 h-5" aria-hidden="true" />
          )}
          <span>Brain Card</span>
        </button>
      </nav>
    </div>
  );
}
