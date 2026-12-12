import { ArrowLeft, ArrowRight, Check, Flame, Layers, Palette, Pause, ShieldCheck, Sparkles, Timer, Volume2, Zap } from 'lucide-react';
import { useState } from 'react';
import { EXPRESSIVE_DOMAINS } from '../data/seedData';
import type {
  CollabStyleId,
  NeuroCreativeProfile,
  OnboardingAnswers,
  StimulationProfile,
  SuperpowerId,
  TriggerId,
} from '../types/adhdes';
import {
  buildNeuroCreativeProfile,
  getCreativeBrainSummary,
  SUPERPOWER_CATALOG,
  TRIGGER_CATALOG,
} from '../utils/neuroLogic';

interface OnboardingSurfaceProps {
  initialName: string;
  initialHandle: string;
  existingProfile: NeuroCreativeProfile;
  onComplete: (
    displayName: string,
    handle: string,
    profile: NeuroCreativeProfile,
    destination: 'dashboard' | 'home'
  ) => void;
  onSkipToDemo: (destination: 'dashboard' | 'home') => void;
}

const TRIGGER_OPTIONS: Array<{ id: TriggerId; label: string; detail: string }> = [
  {
    id: 'initiation_paralysis',
    label: TRIGGER_CATALOG.initiation_paralysis.chipLabel,
    detail: 'Initiation paralysis · Blank-canvas freeze before the first mark',
  },
  {
    id: 'novelty_dropoff',
    label: TRIGGER_CATALOG.novelty_dropoff.chipLabel,
    detail: 'Interest drop-off · Momentum dips around 70% once novelty fades',
  },
  {
    id: 'project_hopping',
    label: TRIGGER_CATALOG.project_hopping.chipLabel,
    detail: 'Project hopping · A shiny new concept ambushes mid-draft',
  },
  {
    id: 'rsd_perfectionism',
    label: TRIGGER_CATALOG.rsd_perfectionism.chipLabel,
    detail: 'RSD & perfectionism · Self-critique loops stall finishing',
  },
  {
    id: 'time_blindness',
    label: TRIGGER_CATALOG.time_blindness.chipLabel,
    detail: 'Time blindness · "Now" vs "not now" makes deadlines feel foggy',
  },
];

const THERMOSTAT_OPTIONS: Array<{
  id: StimulationProfile;
  title: string;
  subtitle: string;
  description: string;
}> = [
  {
    id: 'dial_up',
    title: 'Dial It UP',
    subtitle: 'Under-stimulated',
    description: 'Feed me fresh visuals, bold palette sparks, and playful micro-challenges.',
  },
  {
    id: 'dial_down',
    title: 'Dial It DOWN',
    subtitle: 'Over-stimulated',
    description: 'Quiet the screen, hide secondary clutter, and show me one tiny next move.',
  },
  {
    id: 'flip_flop',
    title: 'Flip-Flop',
    subtitle: 'Changes by the hour',
    description: 'Let me switch between vivid spark mode and quiet low-stim mode on the fly.',
  },
];

const SUPERPOWER_OPTIONS: Array<{ id: SuperpowerId; title: string; subtitle: string; description: string }> = [
  {
    id: 'rabbit_hole',
    title: SUPERPOWER_CATALOG.rabbit_hole.cardTitle,
    subtitle: 'Hyperfocus & Monotropic Flow',
    description: 'Deep, uninterrupted immersion once a subject captures full curiosity.',
  },
  {
    id: 'divergent_synthesis',
    title: SUPERPOWER_CATALOG.divergent_synthesis.cardTitle,
    subtitle: 'Divergent Synthesis',
    description: 'Connecting unexpected references across design, fine art, and lived life.',
  },
  {
    id: 'perceptual_attunement',
    title: SUPERPOWER_CATALOG.perceptual_attunement.cardTitle,
    subtitle: 'Perceptual Attunement',
    description: 'Sharp sensitivity to color harmony, paper texture, rhythm, and atmosphere.',
  },
  {
    id: 'pinch_urgency',
    title: SUPERPOWER_CATALOG.pinch_urgency.cardTitle,
    subtitle: 'PINCH Urgency & Challenge',
    description: 'Playful sprints, clear constraints, and tangible deliverable countdowns.',
  },
  {
    id: 'emotional_alchemy',
    title: SUPERPOWER_CATALOG.emotional_alchemy.cardTitle,
    subtitle: 'Emotional Alchemy',
    description: 'Translating big feelings directly into expressive visual or sonic form.',
  },
];

const COLLAB_OPTIONS: Array<{ id: CollabStyleId; label: string; detail: string }> = [
  {
    id: 'body_doubling',
    label: 'Body-doubling & co-creating inside a workspace',
    detail: 'Invite peers into shared studio projects for quiet accountability.',
  },
  {
    id: 'celebrate_work',
    label: 'Dropping finished work to celebrate & hype others',
    detail: 'Warm validation and milestone cheering to counter RSD.',
  },
  {
    id: 'peer_advice',
    label: 'Asking messy process questions & swapping brain hacks',
    detail: 'Low-judgment spectrum-to-spectrum troubleshooting.',
  },
  {
    id: 'quiet_lurking',
    label: 'Lurking quietly for inspo until ready',
    detail: 'Zero pressure to post before your work feels safe to share.',
  },
];

export function OnboardingSurface({
  initialName,
  initialHandle,
  existingProfile,
  onComplete,
  onSkipToDemo,
}: OnboardingSurfaceProps) {
  const [step, setStep] = useState<number>(0);
  const [nameError, setNameError] = useState<string>('');
  const [showJsonSchema, setShowJsonSchema] = useState<boolean>(false);

  const [answers, setAnswers] = useState<OnboardingAnswers>({
    displayName: initialName || '',
    handle: initialHandle || '',
    creativeDomains: existingProfile.creative_domains,
    triggers: existingProfile.triggers,
    stimulationProfile: existingProfile.stimulation_profile,
    superpowers: existingProfile.superpowers,
    collabStyle: existingProfile.collab_style,
    skippedCards: existingProfile.skippedCards || [],
  });

  const computedProfile = buildNeuroCreativeProfile(answers);
  const brainSummary = getCreativeBrainSummary(computedProfile);

  const startCalibration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answers.displayName.trim()) {
      setNameError('Enter your creative name or studio alias to start.');
      return;
    }
    setNameError('');
    setStep(1);
  };

  const toggleDomain = (domainId: string) => {
    setAnswers((prev) => {
      const exists = prev.creativeDomains.includes(domainId);
      return {
        ...prev,
        creativeDomains: exists
          ? prev.creativeDomains.filter((d) => d !== domainId)
          : [...prev.creativeDomains, domainId],
      };
    });
  };

  const toggleTrigger = (triggerId: TriggerId) => {
    setAnswers((prev) => {
      const exists = prev.triggers.includes(triggerId);
      if (exists) {
        return { ...prev, triggers: prev.triggers.filter((t) => t !== triggerId) };
      }
      if (prev.triggers.length >= 3) {
        return { ...prev, triggers: [...prev.triggers.slice(1), triggerId] };
      }
      return { ...prev, triggers: [...prev.triggers, triggerId] };
    });
  };

  const toggleSuperpower = (spId: SuperpowerId) => {
    setAnswers((prev) => {
      const exists = prev.superpowers.includes(spId);
      if (exists) {
        return { ...prev, superpowers: prev.superpowers.filter((s) => s !== spId) };
      }
      if (prev.superpowers.length >= 2) {
        return { ...prev, superpowers: [...prev.superpowers.slice(1), spId] };
      }
      return { ...prev, superpowers: [...prev.superpowers, spId] };
    });
  };

  const toggleCollab = (cId: CollabStyleId) => {
    setAnswers((prev) => {
      const exists = prev.collabStyle.includes(cId);
      return {
        ...prev,
        collabStyle: exists
          ? prev.collabStyle.filter((c) => c !== cId)
          : [...prev.collabStyle, cId],
      };
    });
  };

  const handleSkipCard = (cardNumber: number) => {
    setAnswers((prev) => ({
      ...prev,
      skippedCards: prev.skippedCards.includes(cardNumber)
        ? prev.skippedCards
        : [...prev.skippedCards, cardNumber],
    }));
    setStep(cardNumber + 1);
  };

  if (step === 0) {
    return (
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-6 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Hero & Account Profile Creation */}
          <div className="lg:col-span-6 flex flex-col justify-between bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl p-6 lg:p-10">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)] mb-3">
                Neuro-Inclusive Creative Studio · Design, Fine Art &amp; Craft · Music Welcomed
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] text-[var(--text-ink)] mb-4">
                Create how your brain actually works.
              </h1>
              <p className="text-base text-[var(--text-muted)] leading-relaxed max-w-xl mb-6">
                ADHDes helps ADHD and spectrum creatives turn thoughts into reality through application and intention. Achieve balance without repressing your neurodivergence—hop between projects freely, spark new ideas, and keep momentum with draft-consistent AI moodboards.
              </p>

              <form onSubmit={startCalibration} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="creator-name"
                      className="block text-xs font-semibold text-[var(--text-ink)] mb-1.5"
                    >
                      Creative Name
                    </label>
                    <input
                      id="creator-name"
                      type="text"
                      value={answers.displayName}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, displayName: e.target.value }))
                      }
                      placeholder="e.g. Mira Lin"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-ink)] focus:outline-2 focus:outline-[var(--accent-primary)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="creator-handle"
                      className="block text-xs font-semibold text-[var(--text-ink)] mb-1.5"
                    >
                      Studio Handle
                    </label>
                    <input
                      id="creator-handle"
                      type="text"
                      value={answers.handle}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, handle: e.target.value }))
                      }
                      placeholder="@miralin"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-ink)] focus:outline-2 focus:outline-[var(--accent-primary)]"
                    />
                  </div>
                </div>

                {nameError ? (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {nameError}
                  </p>
                ) : null}

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <span>Tune Your Creative Brain</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSkipToDemo('dashboard')}
                    className="inline-flex items-center justify-center min-h-[48px] px-5 py-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-sm font-semibold text-[var(--text-ink)] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    Explore Demo Workspace
                  </button>
                </div>
              </form>
            </div>

            <div className="mt-8 pt-6 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                Strictly non-medicinal · 60-sec warm-up
              </span>
              <span>Zero guilt streaks or overdue penalties</span>
              <span>6 interactive visual cards</span>
            </div>
          </div>

          {/* Right Editorial Visual Column */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            <div className="flex flex-col bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl overflow-hidden">
              <div className="aspect-[4/3] lg:aspect-auto lg:flex-1 min-h-[220px] bg-[var(--bg-subtle)] overflow-hidden">
                <img
                  src="/src/assets/images/showcase_ceramic_brand_1797098243078.jpg"
                  alt="FORMA risograph zine and stoneware ceramic glaze tiles"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 shrink-0">
                <p className="text-xs text-[var(--text-muted)] mb-1">
                  Design Workspace · Style &amp; Color Locked
                </p>
                <h2 className="font-display text-lg font-bold text-[var(--text-ink)] mb-1.5">
                  Hold 5 Ideas at Once
                </h2>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  Every notebook keeps its drafts, palette DNA, and AI moodboards intact whenever you hop back.
                </p>
              </div>
            </div>

            <div className="flex flex-col bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl overflow-hidden">
              <div className="aspect-[4/3] lg:aspect-auto lg:flex-1 min-h-[220px] bg-[var(--bg-subtle)] overflow-hidden">
                <img
                  src="/src/assets/images/showcase_botanical_gouache_1797098244944.jpg"
                  alt="Botanical gouache and ink sketchbook spread beside sable brushes"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 shrink-0">
                <p className="text-xs text-[var(--text-muted)] mb-1">
                  Fine Art &amp; Community · Spectrum Solidarity
                </p>
                <h2 className="font-display text-lg font-bold text-[var(--text-ink)] mb-1.5">
                  Celebrate Follow-Through
                </h2>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  Spotlight finished projects, ask low-judgment craft questions, and trade lived brain hacks.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-4xl mx-auto px-4 lg:px-8 py-6 lg:py-10">
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl p-5 sm:p-8 lg:p-10">
        {/* Progress Header */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)] text-[var(--text-ink)] cursor-pointer"
              aria-label="Previous card"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <p className="font-mono-tabular text-xs font-medium text-[var(--text-muted)]">
                Card {step} of 6 · Auto-saved
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Non-medicinal creative calibration
              </p>
            </div>
          </div>

          {step < 6 ? (
            <button
              type="button"
              onClick={() => handleSkipCard(step)}
              className="min-h-[44px] px-3.5 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-ink)] rounded-xl hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Skip / Decide Later
            </button>
          ) : null}
        </div>

        {/* Progress Bar */}
        <div
          className="h-1.5 w-full bg-[var(--bg-subtle)] rounded-full overflow-hidden mb-8"
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={6}
        >
          <div
            className="h-full bg-[var(--accent-primary)] transition-transform duration-200 origin-left"
            style={{ transform: `scaleX(${step / 6})` }}
          />
        </div>

        {/* CARD 1: Expressive Playground */}
        {step === 1 ? (
          <div>
            <p className="text-xs font-semibold text-[var(--accent-primary)] mb-2">
              01. Your Expressive Playground
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)] mb-2">
              How do your ideas escape your head into the real world?
            </h2>
            <p className="text-sm text-[var(--text-muted)] mb-6">
              Pick all that spark you—this pre-populates your creative profile taxonomy.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              {EXPRESSIVE_DOMAINS.map((domain) => {
                const selected = answers.creativeDomains.includes(domain.id);
                return (
                  <button
                    key={domain.id}
                    type="button"
                    onClick={() => toggleDomain(domain.id)}
                    aria-pressed={selected}
                    className={`min-h-[68px] text-left p-4 rounded-2xl border transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]/50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-ink)]">
                        {domain.label}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">
                        {domain.subtitle} · {domain.lane}
                      </div>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${
                        selected
                          ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                          : 'border-[var(--border-hairline)]'
                      }`}
                    >
                      {selected ? <Check className="w-3.5 h-3.5" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-semibold cursor-pointer"
              >
                <span>Next Card</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : null}

        {/* CARD 2: Creative Kryptonite */}
        {step === 2 ? (
          <div>
            <p className="text-xs font-semibold text-[var(--accent-primary)] mb-2">
              02. The Creative Kryptonite
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)] mb-2">
              What usually stalls a project you actually care about?
            </h2>
            <p className="text-sm text-[var(--text-muted)] mb-6">
              Pick up to 3 friction patterns ({answers.triggers.length}/3 selected). Zero shame—we map each one to a creative curb.
            </p>

            <div className="space-y-3 mb-8">
              {TRIGGER_OPTIONS.map((item) => {
                const selected = answers.triggers.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleTrigger(item.id)}
                    aria-pressed={selected}
                    className={`w-full min-h-[60px] text-left p-4 rounded-2xl border transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]/50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-ink)]">
                        {item.label}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">
                        {item.detail}
                      </div>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                          : 'border-[var(--border-hairline)]'
                      }`}
                    >
                      {selected ? <Check className="w-3.5 h-3.5" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-semibold cursor-pointer"
              >
                <span>Next Card</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : null}

        {/* CARD 3: Stimulation Thermostat */}
        {step === 3 ? (
          <div>
            <p className="text-xs font-semibold text-[var(--accent-primary)] mb-2">
              03. Your Stimulation Thermostat
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)] mb-2">
              When you’re stuck mid-project, what does your brain actually crave?
            </h2>
            <p className="text-sm text-[var(--text-muted)] mb-6">
              This configures your default Project Dashboard atmosphere and AI coaching style.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              {THERMOSTAT_OPTIONS.map((opt) => {
                const selected = answers.stimulationProfile === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, stimulationProfile: opt.id }))
                    }
                    aria-pressed={selected}
                    className={`min-h-[168px] text-left p-5 rounded-2xl border transition-colors flex flex-col justify-between cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="w-9 h-9 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--accent-primary)]">
                          {opt.id === 'dial_up' ? (
                            <Flame className="w-4 h-4" />
                          ) : opt.id === 'dial_down' ? (
                            <Pause className="w-4 h-4" />
                          ) : (
                            <Zap className="w-4 h-4" />
                          )}
                        </span>
                        {selected ? <Check className="w-4 h-4 text-[var(--accent-primary)]" /> : null}
                      </div>
                      <h3 className="font-display text-lg font-bold text-[var(--text-ink)]">
                        {opt.title}
                      </h3>
                      <p className="text-xs font-medium text-[var(--text-muted)] mb-2">
                        {opt.subtitle}
                      </p>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-semibold cursor-pointer"
              >
                <span>Next Card</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : null}

        {/* CARD 4: Spark Igniter */}
        {step === 4 ? (
          <div>
            <p className="text-xs font-semibold text-[var(--accent-primary)] mb-2">
              04. Your Spark Igniter
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)] mb-2">
              When does your brain suddenly click into unstoppable flow?
            </h2>
            <p className="text-sm text-[var(--text-muted)] mb-6">
              Pick up to 2 bloom drivers ({answers.superpowers.length}/2 selected). These seed your Profile Superpower Highlights.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              {SUPERPOWER_OPTIONS.map((sp) => {
                const selected = answers.superpowers.includes(sp.id);
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => toggleSuperpower(sp.id)}
                    aria-pressed={selected}
                    className={`min-h-[96px] text-left p-4 rounded-2xl border transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]/50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-ink)]">
                        {sp.title}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">
                        {sp.subtitle}
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
                        {sp.description}
                      </p>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${
                        selected
                          ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                          : 'border-[var(--border-hairline)]'
                      }`}
                    >
                      {selected ? <Check className="w-3.5 h-3.5" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(5)}
                className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-semibold cursor-pointer"
              >
                <span>Next Card</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : null}

        {/* CARD 5: Creative Energy & Orbit */}
        {step === 5 ? (
          <div>
            <p className="text-xs font-semibold text-[var(--accent-primary)] mb-2">
              05. Your Creative Energy &amp; Orbit
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)] mb-2">
              How do you love sharing space with other spectrum creatives?
            </h2>
            <p className="text-sm text-[var(--text-muted)] mb-6">
              Select all that feel good—your Home community feed and collab invites adapt around your comfort zone.
            </p>

            <div className="space-y-3 mb-8">
              {COLLAB_OPTIONS.map((item) => {
                const selected = answers.collabStyle.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleCollab(item.id)}
                    aria-pressed={selected}
                    className={`w-full min-h-[60px] text-left p-4 rounded-2xl border transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]/50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-ink)]">
                        {item.label}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">
                        {item.detail}
                      </div>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                          : 'border-[var(--border-hairline)]'
                      }`}
                    >
                      {selected ? <Check className="w-3.5 h-3.5" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(6)}
                className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-semibold cursor-pointer"
              >
                <span>Reveal My Brain Card</span>
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : null}

        {/* CARD 6: Instant Reveal — Your Creative Brain Card */}
        {step === 6 ? (
          <div>
            <p className="text-xs font-semibold text-[var(--accent-primary)] mb-2">
              06. Instant Reveal · Your Creative Brain Card
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)] mb-1">
              {answers.displayName || 'Creative Studio'} · {brainSummary.comboTitle}
            </h2>
            <p className="text-sm text-[var(--text-muted)] mb-6">
              {computedProfile.creative_domains.join(' · ')}
            </p>

            {/* Superpowers & Curbs Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="p-5 rounded-2xl bg-[var(--bg-subtle)]/75 border border-[var(--border-hairline)]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-primary)] mb-2">
                  <Palette className="w-4 h-4" aria-hidden="true" />
                  <span>Superpower Combo (Profile Seeded)</span>
                </div>
                <p className="font-display text-lg font-bold text-[var(--text-ink)] mb-2">
                  {brainSummary.primarySuperpower.cardTitle}
                  {brainSummary.secondarySuperpower
                    ? ` + ${brainSummary.secondarySuperpower.cardTitle}`
                    : ''}
                </p>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  {brainSummary.primarySuperpower.flowKey}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-3">
                  Thermostat default:{' '}
                  <span className="font-semibold text-[var(--text-ink)]">
                    {computedProfile.stimulation_profile.replace('_', ' ')}
                  </span>
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-ink)] mb-2">
                  <Timer className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>Watch-Out Triggers &amp; Creative Curbs</span>
                </div>
                <div className="space-y-3">
                  {brainSummary.watchOuts.map((item) => (
                    <div key={item.id}>
                      <div className="text-xs font-semibold text-[var(--text-ink)]">
                        {item.chipLabel} → {item.curbTitle}
                      </div>
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed mt-0.5">
                        {item.curbMethod}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Optional Neuro-Creative JSON Object Inspection */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => setShowJsonSchema((v) => !v)}
                className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-ink)] underline underline-offset-4 cursor-pointer"
              >
                {showJsonSchema
                  ? 'Hide Neuro-Creative Profile Schema'
                  : 'Inspect Neuro-Creative Profile Schema'}
              </button>
              {showJsonSchema ? (
                <pre className="mt-3 p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] font-mono-tabular text-xs overflow-x-auto text-[var(--text-ink)]">
                  {JSON.stringify(
                    {
                      creative_domains: computedProfile.creative_domains,
                      triggers: computedProfile.triggers,
                      stimulation_profile: computedProfile.stimulation_profile,
                      superpowers: computedProfile.superpowers,
                      collab_style: computedProfile.collab_style,
                      ai_curb_rules: computedProfile.ai_curb_rules,
                    },
                    null,
                    2
                  )}
                </pre>
              ) : null}
            </div>

            {/* Two Direct Launch Paths */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() =>
                  onComplete(
                    answers.displayName,
                    answers.handle,
                    computedProfile,
                    'dashboard'
                  )
                }
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-semibold cursor-pointer"
              >
                <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Launch My First Idea</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onComplete(
                    answers.displayName,
                    answers.handle,
                    computedProfile,
                    'home'
                  )
                }
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-ink)] text-sm font-semibold cursor-pointer"
              >
                <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Explore the Community</span>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
