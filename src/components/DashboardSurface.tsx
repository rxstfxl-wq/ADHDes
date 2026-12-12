import {
  AlertCircle,
  BookmarkPlus,
  Check,
  Copy,
  Flame,
  FolderOpen,
  ImagePlus,
  Loader2,
  Palette,
  Pause,
  Plus,
  Sparkles,
  Target,
  Upload,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import type {
  MoodboardBoard,
  MoodboardTile,
  PeerProfile,
  ProjectContainer,
  UserProfileData,
  VisualSensoryMode,
} from '../types/adhdes';
import {
  buildDeterministicFallbackCurbs,
  validateProjectGoal,
} from '../utils/neuroLogic';

interface DashboardSurfaceProps {
  user: UserProfileData;
  peers: PeerProfile[];
  projects: ProjectContainer[];
  selectedProjectId: string;
  sensoryMode: VisualSensoryMode;
  onSelectProject: (projectId: string) => void;
  onSetSensoryMode: (mode: VisualSensoryMode) => void;
  onOpenNewSpark: () => void;
  onUpdateProject: (
    projectId: string,
    updater: (project: ProjectContainer) => ProjectContainer
  ) => void;
  onAddDraft: (
    projectId: string,
    draft: {
      id: string;
      title: string;
      kind: 'draft' | 'inspiration' | 'note';
      imageUrl?: string;
      notes: string;
      addedAt: string;
    }
  ) => void;
  onUpdateVisualDna: (
    projectId: string,
    dna: ProjectContainer['visualDna']
  ) => void;
  onAddMoodboard: (projectId: string, board: MoodboardBoard) => void;
  onAddCoachingTips: (
    projectId: string,
    tips: ProjectContainer['coachingTips']
  ) => void;
  onInviteCollaborator: (projectId: string, peerId: string) => void;
}

type WorkspaceTab = 'drafts' | 'moodboards' | 'goals' | 'collaborators';

function MoodboardTileArtwork({ tile, palette }: { tile: MoodboardTile; palette: string[] }) {
  const accent = palette[1] || '#D97706';
  const paper = palette[2] || '#EFECE6';
  const motif = (tile.shapeMotif || 'grid').toLowerCase();

  return (
    <div
      className="h-32 rounded-xl relative overflow-hidden border border-[var(--border-hairline)]"
      style={{ backgroundColor: tile.hexColor }}
    >
      <svg
        viewBox="0 0 120 80"
        className="absolute inset-0 w-full h-full opacity-45 pointer-events-none"
        aria-hidden="true"
      >
        {motif.includes('arch') ? (
          <path d="M20 80 V38 A40 40 0 0 1 100 38 V80 Z" fill={paper} />
        ) : motif.includes('wave') ? (
          <path d="M0 45 Q30 20 60 45 T120 45 V80 H0 Z" fill={accent} />
        ) : motif.includes('botanical') ? (
          <g fill={paper}>
            <ellipse cx="45" cy="42" rx="14" ry="26" transform="rotate(-22 45 42)" />
            <ellipse cx="72" cy="40" rx="12" ry="24" transform="rotate(24 72 40)" />
          </g>
        ) : motif.includes('prism') ? (
          <polygon points="60,8 106,74 14,74" fill={paper} />
        ) : (
          <g fill={paper}>
            <rect x="14" y="14" width="38" height="24" rx="2" />
            <rect x="60" y="14" width="46" height="52" rx="2" fill={accent} />
          </g>
        )}
      </svg>
    </div>
  );
}

async function compressImageSource(
  source: string,
  maxDimension = 560,
  quality = 0.8
): Promise<string> {
  if (typeof window === 'undefined' || !source) return source;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(source);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      try {
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch {
        resolve(source);
      }
    };
    img.onerror = () => resolve(source);
    img.src = source;
  });
}

export function DashboardSurface({
  user,
  peers,
  projects,
  selectedProjectId,
  sensoryMode,
  onSelectProject,
  onSetSensoryMode,
  onOpenNewSpark,
  onUpdateProject,
  onAddDraft,
  onUpdateVisualDna,
  onAddMoodboard,
  onAddCoachingTips,
  onInviteCollaborator,
}: DashboardSurfaceProps) {
  const activeProject =
    projects.find((p) => p.id === selectedProjectId) || projects[0];

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('drafts');
  const [inspoDrawerOpen, setInspoDrawerOpen] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [pinnedTileKey, setPinnedTileKey] = useState<string | null>(null);

  // Draft upload state
  const [draftTitle, setDraftTitle] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [draftKind, setDraftKind] = useState<'draft' | 'inspiration' | 'note'>('draft');
  const [draftImageData, setDraftImageData] = useState<string | undefined>(undefined);
  const [draftError, setDraftError] = useState('');

  // Moodboard prompt state
  const [moodPrompt, setMoodPrompt] = useState('');
  const [moodLoading, setMoodLoading] = useState(false);
  const [dnaLoading, setDnaLoading] = useState(false);
  const [coachLoading, setCoachLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Goal editing state
  const [goalError, setGoalError] = useState('');
  const [newMilestone, setNewMilestone] = useState('');

  // Collaborator invite inside workspace
  const [peerToInvite, setPeerToInvite] = useState(peers[0]?.id || '');

  if (!activeProject) {
    return (
      <section className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h1 className="font-display text-2xl font-bold mb-2">
          Your Creative Notebooks Shelf is Ready
        </h1>
        <p className="text-sm text-[var(--text-muted)] mb-6">
          Capture your first spark—no blank-page pressure.
        </p>
        <button
          type="button"
          onClick={onOpenNewSpark}
          className="min-h-[48px] px-6 py-3 rounded-xl bg-[var(--accent-primary)] text-white text-sm font-semibold cursor-pointer"
        >
          Create First Project Spark
        </button>
      </section>
    );
  }

  const paceInfo = buildDeterministicFallbackCurbs(activeProject, user.neuroProfile);

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setDraftError('Please choose an image file (PNG, JPG, WebP) for visual draft grounding.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const compact = await compressImageSource(reader.result, 640, 0.82);
        setDraftImageData(compact);
        setDraftError('');
        if (!draftTitle.trim()) {
          setDraftTitle(file.name.replace(/\.[^.]+$/, ''));
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) {
      setDraftError('Give this draft or note a quick label.');
      return;
    }
    setDraftError('');
    onAddDraft(activeProject.id, {
      id: `draft-${Date.now()}`,
      title: draftTitle.trim(),
      kind: draftKind,
      imageUrl: draftImageData,
      notes: draftNotes.trim() || 'Uploaded work-in-progress reference.',
      addedAt: new Date().toISOString().slice(0, 10),
    });
    setDraftTitle('');
    setDraftNotes('');
    setDraftImageData(undefined);
  };

  const handleExtractVisualDna = async () => {
    setAiError('');
    setDnaLoading(true);
    try {
      const rawUrls = activeProject.drafts
        .map((d) => d.imageUrl)
        .filter((u): u is string => Boolean(u));
      if (rawUrls.length === 0 && activeProject.coverImage) {
        rawUrls.push(activeProject.coverImage);
      }
      const imageUrls = await Promise.all(
        rawUrls.slice(0, 2).map((url) => compressImageSource(url, 512, 0.78))
      );

      const res = await fetch('/api/ai/visual-dna', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectTitle: activeProject.title,
          domain: `${activeProject.domain} (${activeProject.subdomain})`,
          draftNotes: activeProject.drafts.map((d) => `${d.title}: ${d.notes}`),
          imageUrls,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not analyze project drafts.');
      }
      onUpdateVisualDna(activeProject.id, {
        style: data.style || activeProject.visualDna.style,
        mood: data.mood || activeProject.visualDna.mood,
        palette:
          Array.isArray(data.palette) && data.palette.length > 0
            ? data.palette.slice(0, 5)
            : activeProject.visualDna.palette,
        textureNotes: data.textureNotes || activeProject.visualDna.textureNotes,
      });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI Visual DNA analysis failed.');
    } finally {
      setDnaLoading(false);
    }
  };

  const handleGenerateMoodboard = async (switchToStudioTab = true) => {
    setAiError('');
    setMoodLoading(true);
    if (switchToStudioTab) {
      setActiveTab('moodboards');
    }
    try {
      const rawDraftImage =
        activeProject.drafts.find((d) => d.imageUrl)?.imageUrl ||
        activeProject.coverImage;
      const draftImage = rawDraftImage
        ? await compressImageSource(rawDraftImage, 480, 0.75)
        : undefined;

      const res = await fetch('/api/ai/moodboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectTitle: activeProject.title,
          domain: `${activeProject.domain} (${activeProject.subdomain})`,
          promptFocus:
            moodPrompt.trim() || 'Fresh cohesive inspiration locked to my uploaded drafts',
          visualDna: activeProject.visualDna,
          draftImage,
          stimulationProfile: user.neuroProfile.stimulation_profile,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate draft-locked moodboard.');
      }

      const board: MoodboardBoard = {
        id: `mb-${Date.now()}`,
        title: data.title || `${activeProject.title} Visual Spark`,
        promptFocus: moodPrompt.trim() || 'Cohesive studio spark',
        styleLock: activeProject.visualDna.style,
        moodLock: activeProject.visualDna.mood,
        palette: activeProject.visualDna.palette,
        lightingDirection:
          data.lightingDirection || 'Natural diffused studio light',
        curbTip:
          data.curbTip || paceInfo.stimulationCue,
        tiles: Array.isArray(data.tiles) ? data.tiles.slice(0, 4) : [],
        createdAt: new Date().toISOString().slice(0, 10),
        source: 'gemini',
      };
      onAddMoodboard(activeProject.id, board);
      setMoodPrompt('');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI moodboard request failed.');
    } finally {
      setMoodLoading(false);
    }
  };

  const handleGenerateCoaching = async () => {
    setAiError('');
    setCoachLoading(true);
    try {
      const res = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectTitle: activeProject.title,
          domain: activeProject.domain,
          status: activeProject.status,
          deadline: activeProject.goals.deadline,
          deliverableTarget: activeProject.goals.deliverableTarget,
          deliverablesCompleted: activeProject.goals.deliverablesCompleted,
          triggers: user.neuroProfile.triggers,
          stimulationProfile: user.neuroProfile.stimulation_profile,
          superpowers: user.neuroProfile.superpowers,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate AI coaching tips.');
      }
      const tips = Array.isArray(data.tips)
        ? data.tips.map(
            (
              t: { headline: string; actionStep: string; curbReason: string },
              idx: number
            ) => ({
              id: `tip-${Date.now()}-${idx}`,
              headline: t.headline,
              actionStep: t.actionStep,
              curbReason: t.curbReason,
              modeTag: user.neuroProfile.stimulation_profile,
              createdAt: new Date().toISOString().slice(0, 10),
            })
          )
        : [];
      if (tips.length > 0) {
        onAddCoachingTips(activeProject.id, tips);
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI coaching request failed.');
    } finally {
      setCoachLoading(false);
    }
  };

  const handleGoalUpdate = (deadline: string, target: number) => {
    const check = validateProjectGoal(deadline, target);
    if (!check.valid) {
      setGoalError(check.error || 'Invalid goal.');
      return;
    }
    setGoalError('');
    onUpdateProject(activeProject.id, (p) => ({
      ...p,
      goals: {
        ...p.goals,
        deadline,
        deliverableTarget: target,
        deliverablesCompleted: Math.min(p.goals.deliverablesCompleted, target),
      },
    }));
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestone.trim()) return;
    onUpdateProject(activeProject.id, (p) => ({
      ...p,
      goals: {
        ...p.goals,
        milestones: [
          ...p.goals.milestones,
          { id: `ms-${Date.now()}`, label: newMilestone.trim(), done: false },
        ],
      },
    }));
    setNewMilestone('');
  };

  return (
    <section className="max-w-7xl mx-auto px-4 lg:px-8 py-6 lg:py-8">
      {/* Top Workspace Control Bar: Notebook Switcher & Sensory Thermostat */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Project Notebooks · Hop freely without losing drafts or mood
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
            {activeProject.title}
          </h1>
        </div>

        {/* Neuro-Diverse Sensory Thermostat + Always-Accessible AI Moodboard Trigger */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Workspace sensory mode"
            className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
          >
            {(
              [
                { id: 'calm', label: 'Calm', icon: Pause },
                { id: 'balanced', label: 'Balanced', icon: Zap },
                { id: 'dial_up', label: 'Dial Up', icon: Flame },
              ] as const
            ).map((mode) => {
              const Icon = mode.icon;
              const active = sensoryMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onSetSensoryMode(mode.id)}
                  className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                    active
                      ? 'bg-[var(--text-ink)] text-white'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{mode.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setInspoDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>AI Inspo &amp; Moodboards</span>
          </button>
        </div>
      </div>

      {/* Gemini-Notebooks-Inspired Multi-Column Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Notebook Shelf (All Projects & Sparks) */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-sm font-bold text-[var(--text-ink)] flex items-center gap-1.5">
                <FolderOpen className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>My Notebooks ({projects.length})</span>
              </h2>
              <button
                type="button"
                onClick={onOpenNewSpark}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)] text-xs font-semibold text-[var(--text-ink)] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Spark</span>
              </button>
            </div>

            <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
              {projects.map((proj) => {
                const selected = proj.id === activeProject.id;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => onSelectProject(proj.id)}
                    className={`min-w-[200px] lg:min-w-0 w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)]/50'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[var(--text-ink)] truncate">
                      {proj.title}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                      {proj.domain} · {proj.status} · {proj.goals.deliverablesCompleted}/
                      {proj.goals.deliverableTarget}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Locked Visual DNA Memory Card */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-ink)] mb-2">
              <Palette className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Locked Visual DNA</span>
            </div>
            <p className="text-xs font-medium text-[var(--text-ink)] leading-snug mb-1">
              {activeProject.visualDna.style}
            </p>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-3">
              {activeProject.visualDna.mood}
            </p>
            <div className="flex items-center gap-1.5 mb-2">
              {activeProject.visualDna.palette.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  title={`Copy ${hex}`}
                  aria-label={`Copy palette color ${hex}`}
                  onClick={() => {
                    if (typeof navigator !== 'undefined' && navigator.clipboard) {
                      navigator.clipboard.writeText(hex).catch(() => {});
                    }
                    setCopiedHex(hex);
                    setTimeout(() => setCopiedHex((curr) => (curr === hex ? null : curr)), 1800);
                  }}
                  className="flex-1 h-7 rounded-md border border-[var(--border-hairline)] hover:scale-105 transition-transform cursor-pointer"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mb-2">
              <span className="inline-flex items-center gap-1">
                <Copy className="w-3 h-3" aria-hidden="true" />
                <span>{copiedHex ? `Copied ${copiedHex}` : 'Tap any swatch to copy hex'}</span>
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              {activeProject.visualDna.textureNotes}
            </p>
          </div>
        </aside>

        {/* Main Active Notebook Surface */}
        <div className="lg:col-span-9 space-y-5">
          {/* Notebook Header Metadata & Sub-Navigation Tabs */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="text-xs text-[var(--text-muted)]">
                {activeProject.domain} · {activeProject.subdomain} ·{' '}
                <span className="font-mono-tabular">
                  {paceInfo.paceSummary}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="proj-status" className="text-xs font-medium text-[var(--text-muted)]">
                  State:
                </label>
                <select
                  id="proj-status"
                  value={activeProject.status}
                  onChange={(e) =>
                    onUpdateProject(activeProject.id, (p) => ({
                      ...p,
                      status: e.target.value as ProjectContainer['status'],
                    }))
                  }
                  className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs font-medium"
                >
                  <option value="spark">Spark (Fresh Idea)</option>
                  <option value="active">Active Flow</option>
                  <option value="paused">Paused (Safe Parking)</option>
                  <option value="finished">Finished</option>
                </select>
              </div>
            </div>

            {/* Segmented Notebook Tabs */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'drafts', label: `Sources & Drafts (${activeProject.drafts.length})` },
                  {
                    id: 'moodboards',
                    label: `AI Moodboards (${activeProject.moodboards.length})`,
                  },
                  {
                    id: 'goals',
                    label: `Goals & AI Coach (${activeProject.goals.deliverablesCompleted}/${activeProject.goals.deliverableTarget})`,
                  },
                  {
                    id: 'collaborators',
                    label: `Collabs & Publish (${activeProject.collaboratorIds.length})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[var(--text-ink)] text-white'
                      : 'bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {aiError ? (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">AI Studio Service Notice</div>
                <p className="mt-0.5">{aiError}</p>
              </div>
            </div>
          ) : null}

          {/* TAB 1: Sources & Drafts + Visual DNA Extraction */}
          {activeTab === 'drafts' ? (
            <div className="space-y-5">
              <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="font-display text-lg font-bold">
                      Upload Drafts &amp; Personal Inspiration
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      The workspace AI reads your uploads so every moodboard matches your established style, mood, and palette.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExtractVisualDna}
                    disabled={dnaLoading}
                    className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                  >
                    {dnaLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    <span>
                      {dnaLoading ? 'Analyzing Drafts...' : 'Extract Visual DNA (AI)'}
                    </span>
                  </button>
                </div>

                <form onSubmit={handleSaveDraft} className="space-y-3 p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label htmlFor="draft-title" className="block text-xs font-semibold mb-1">
                        Draft or Reference Title
                      </label>
                      <input
                        id="draft-title"
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        placeholder="e.g. Gouache leaf study 02"
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="draft-kind" className="block text-xs font-semibold mb-1">
                        Source Type
                      </label>
                      <select
                        id="draft-kind"
                        value={draftKind}
                        onChange={(e) =>
                          setDraftKind(e.target.value as 'draft' | 'inspiration' | 'note')
                        }
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm"
                      >
                        <option value="draft">My WIP Draft</option>
                        <option value="inspiration">Personal Inspo</option>
                        <option value="note">Studio Note</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                    <div>
                      <label
                        htmlFor="draft-file"
                        className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)] text-xs font-semibold cursor-pointer"
                      >
                        <Upload className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {draftImageData ? 'Image Selected (Replace)' : 'Upload Draft Image'}
                        </span>
                      </label>
                      <input
                        id="draft-file"
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="sr-only"
                      />
                    </div>
                    <input
                      type="text"
                      aria-label="Draft context notes"
                      value={draftNotes}
                      onChange={(e) => setDraftNotes(e.target.value)}
                      placeholder="Notes on texture, color mood, or what feels stuck..."
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs"
                    />
                  </div>

                  {draftError ? (
                    <p role="alert" className="text-xs font-medium text-red-700">
                      {draftError}
                    </p>
                  ) : null}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[var(--text-ink)] text-white text-xs font-semibold cursor-pointer"
                    >
                      <ImagePlus className="w-4 h-4" />
                      <span>Add to Notebook Sources</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Saved Drafts Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeProject.drafts.map((draft) => (
                  <div
                    key={draft.id}
                    className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl overflow-hidden flex flex-col"
                  >
                    {draft.imageUrl ? (
                      <div className="aspect-[4/3] bg-[var(--bg-subtle)]">
                        <img
                          src={draft.imageUrl}
                          alt={draft.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : null}
                    <div className="p-4">
                      <div className="text-[11px] text-[var(--text-muted)] mb-1">
                        {draft.kind.toUpperCase()} · Added {draft.addedAt}
                      </div>
                      <h3 className="font-display text-base font-bold text-[var(--text-ink)] mb-1">
                        {draft.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                        {draft.notes}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* TAB 2: Always-Accessible AI Inspo Boards & Moodboards */}
          {activeTab === 'moodboards' ? (
            <div className="space-y-5">
              <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5">
                <h2 className="font-display text-lg font-bold mb-1">
                  Draft-Grounded AI Moodboard Studio
                </h2>
                <p className="text-xs text-[var(--text-muted)] mb-4">
                  Every generated board locks strictly onto your project’s style ({activeProject.visualDna.style}), mood, and 5-swatch color system so AI inspo never clashes with your artistic voice.
                </p>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    aria-label="Moodboard creative direction"
                    value={moodPrompt}
                    onChange={(e) => setMoodPrompt(e.target.value)}
                    placeholder="Optional spark angle: e.g. Tactile cover textures, lighting contrast, layout rhythm..."
                    className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => handleGenerateMoodboard(true)}
                    disabled={moodLoading}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    {moodLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    <span>
                      {moodLoading ? 'Generating Board...' : 'Generate Draft-Locked Moodboard'}
                    </span>
                  </button>
                </div>
              </div>

              {activeProject.moodboards.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-center">
                  <p className="text-sm text-[var(--text-muted)] mb-3">
                    No AI moodboards generated in this notebook yet. Generate one anytime to reignite dopamine without losing your visual style.
                  </p>
                </div>
              ) : (
                activeProject.moodboards.map((board) => (
                  <div
                    key={board.id}
                    className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[var(--text-muted)]">
                          {board.source === 'gemini' ? 'Gemini Style-Locked Board' : 'Studio Curated Board'} · {board.createdAt}
                        </p>
                        <h3 className="font-display text-xl font-bold text-[var(--text-ink)]">
                          {board.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {board.palette.map((hex) => (
                          <span
                            key={hex}
                            title={hex}
                            className="w-5 h-5 rounded-full border border-[var(--border-hairline)]"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {board.tiles.map((tile, i) => {
                        const tileKey = `${board.id}-tile-${i}`;
                        const isPinned = pinnedTileKey === tileKey;
                        return (
                          <div key={tileKey} className="space-y-1.5">
                            <MoodboardTileArtwork tile={tile} palette={board.palette} />
                            <div className="flex items-baseline justify-between gap-2 pt-0.5">
                              <span className="text-xs font-semibold text-[var(--text-ink)] truncate">
                                {tile.title}
                              </span>
                              <span className="font-mono-tabular text-[11px] text-[var(--text-muted)] shrink-0">
                                {tile.hexColor}
                              </span>
                            </div>
                            <div className="text-xs text-[var(--text-muted)]">
                              {tile.compositionCue}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              {tile.textureNote}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onAddDraft(activeProject.id, {
                                  id: `draft-pin-${Date.now()}`,
                                  title: `Moodboard Cue: ${tile.title}`,
                                  kind: 'note',
                                  notes: `${tile.compositionCue} · ${tile.textureNote} · Palette swatch ${tile.hexColor}`,
                                  addedAt: new Date().toISOString().slice(0, 10),
                                });
                                setPinnedTileKey(tileKey);
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer pt-0.5"
                            >
                              <BookmarkPlus className="w-3 h-3" aria-hidden="true" />
                              <span>{isPinned ? 'Pinned to Sources' : 'Pin Cue to Notebook'}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <div className="p-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-ink)]">
                      <span className="font-semibold">Stimulation Curb Tip: </span>
                      <span className="text-[var(--text-muted)]">{board.curbTip}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : null}

          {/* TAB 3: Goal Setting & AI Stimulation-Curbing Coach */}
          {activeTab === 'goals' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Deadline & Deliverable Count */}
              <div className="lg:col-span-6 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold">
                    Deadline &amp; Deliverable Goals
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="goal-deadline" className="block text-xs font-semibold mb-1">
                      Target Date
                    </label>
                    <div className="relative">
                      <input
                        id="goal-deadline"
                        type="date"
                        value={activeProject.goals.deadline}
                        onChange={(e) =>
                          handleGoalUpdate(
                            e.target.value,
                            activeProject.goals.deliverableTarget
                          )
                        }
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] font-mono-tabular text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="goal-target" className="block text-xs font-semibold mb-1">
                      Deliverable Quantity
                    </label>
                    <input
                      id="goal-target"
                      type="number"
                      min={1}
                      max={50}
                      value={activeProject.goals.deliverableTarget}
                      onChange={(e) =>
                        handleGoalUpdate(
                          activeProject.goals.deadline,
                          Number(e.target.value)
                        )
                      }
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] font-mono-tabular text-sm"
                    />
                  </div>
                </div>

                {goalError ? (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {goalError}
                  </p>
                ) : null}

                {/* Deliverable Progress Stepper */}
                <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold">Completed Deliverables</span>
                    <span className="font-mono-tabular text-sm font-bold">
                      {activeProject.goals.deliverablesCompleted} /{' '}
                      {activeProject.goals.deliverableTarget}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject(activeProject.id, (p) => ({
                          ...p,
                          goals: {
                            ...p.goals,
                            deliverablesCompleted: Math.max(
                              0,
                              p.goals.deliverablesCompleted - 1
                            ),
                          },
                        }))
                      }
                      className="min-h-[38px] px-3 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-semibold cursor-pointer"
                    >
                      -1
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject(activeProject.id, (p) => ({
                          ...p,
                          goals: {
                            ...p.goals,
                            deliverablesCompleted: Math.min(
                              p.goals.deliverableTarget,
                              p.goals.deliverablesCompleted + 1
                            ),
                          },
                        }))
                      }
                      className="min-h-[38px] px-3 py-1 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold cursor-pointer"
                    >
                      +1 Finished Deliverable
                    </button>
                  </div>
                </div>

                {/* Micro Milestones */}
                <div>
                  <h3 className="text-xs font-semibold text-[var(--text-ink)] mb-2">
                    Micro-Sprints &amp; Steps
                  </h3>
                  <div className="space-y-2 mb-3">
                    {activeProject.goals.milestones.map((ms) => (
                      <button
                        key={ms.id}
                        type="button"
                        onClick={() =>
                          onUpdateProject(activeProject.id, (p) => ({
                            ...p,
                            goals: {
                              ...p.goals,
                              milestones: p.goals.milestones.map((item) =>
                                item.id === ms.id ? { ...item, done: !item.done } : item
                              ),
                            },
                          }))
                        }
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex items-center gap-2.5 text-left text-xs cursor-pointer"
                      >
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                            ms.done
                              ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                          }`}
                        >
                          {ms.done ? <Check className="w-3 h-3" /> : null}
                        </span>
                        <span className={ms.done ? 'line-through text-[var(--text-muted)]' : ''}>
                          {ms.label}
                        </span>
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleAddMilestone} className="flex gap-2">
                    <input
                      type="text"
                      aria-label="Add micro-sprint step"
                      value={newMilestone}
                      onChange={(e) => setNewMilestone(e.target.value)}
                      placeholder="Add tiny 10-minute step..."
                      className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs"
                    />
                    <button
                      type="submit"
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[var(--text-ink)] text-white text-xs font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                </div>
              </div>

              {/* AI Stimulation-Curbing Coach */}
              <div className="lg:col-span-6 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold">
                      AI Stimulation-Curbing Coach
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      Reads your goals + onboarding profile ({user.neuroProfile.stimulation_profile.replace('_', ' ')}).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleGenerateCoaching}
                    disabled={coachLoading}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                  >
                    {coachLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    <span>{coachLoading ? 'Thinking...' : 'Get Tailored Curbs'}</span>
                  </button>
                </div>

                {/* Live Instant Cue */}
                <div className="p-4 rounded-xl bg-[var(--bg-subtle)]/75 border border-[var(--border-hairline)]">
                  <div className="text-xs font-semibold text-[var(--accent-primary)] mb-1">
                    Instant Thermostat Cue
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-ink)] leading-relaxed">
                    {paceInfo.stimulationCue}
                  </p>
                </div>

                {/* AI Coaching Cards */}
                <div className="space-y-3">
                  {activeProject.coachingTips.map((tip) => (
                    <div
                      key={tip.id}
                      className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)]"
                    >
                      <div className="text-[11px] font-medium text-[var(--text-muted)] mb-1">
                        {tip.curbReason} · {tip.createdAt}
                      </div>
                      <h3 className="font-display text-base font-bold text-[var(--text-ink)] mb-1">
                        {tip.headline}
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                        {tip.actionStep}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* TAB 4: Collaborators & Selective Profile Publishing */}
          {activeTab === 'collaborators' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-4">
                <h2 className="font-display text-lg font-bold">
                  Notebook Collaborators (Inspees &amp; Inspos)
                </h2>
                <div className="space-y-2.5">
                  {activeProject.collaboratorIds.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">
                      Working solo right now—invite an Inspee or Inspo anytime to body-double or co-create.
                    </p>
                  ) : (
                    activeProject.collaboratorIds.map((cid) => {
                      const peer = peers.find((p) => p.id === cid);
                      if (!peer) return null;
                      return (
                        <div
                          key={cid}
                          className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex items-center gap-3"
                        >
                          <img
                            src={peer.avatarUrl}
                            alt={peer.name}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-full object-cover"
                          />
                          <div>
                            <div className="text-xs font-semibold">{peer.name}</div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              {peer.handle} · {peer.spectrumFocus}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <select
                    aria-label="Choose peer to invite"
                    value={peerToInvite}
                    onChange={(e) => setPeerToInvite(e.target.value)}
                    className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs"
                  >
                    {peers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.handle})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onInviteCollaborator(activeProject.id, peerToInvite)}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-semibold cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Invite</span>
                  </button>
                </div>
              </div>

              <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-4">
                <h2 className="font-display text-lg font-bold">
                  Public Profile Presentation Control
                </h2>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Decide whether this project appears on your public Profile in Presentation Format. Your private messy notes stay inside this notebook.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateProject(activeProject.id, (p) => ({
                      ...p,
                      publishedToProfile: !p.publishedToProfile,
                    }))
                  }
                  aria-pressed={activeProject.publishedToProfile}
                  className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    activeProject.publishedToProfile
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-ink)]'
                  }`}
                >
                  {activeProject.publishedToProfile
                    ? 'Published to Public Profile (Presentation Mode)'
                    : 'Private Notebook Only — Click to Publish to Profile'}
                </button>

                <div>
                  <label htmlFor="pres-summary" className="block text-xs font-semibold mb-1">
                    Presentation Summary Copy
                  </label>
                  <textarea
                    id="pres-summary"
                    rows={3}
                    value={activeProject.presentationSummary}
                    onChange={(e) =>
                      onUpdateProject(activeProject.id, (p) => ({
                        ...p,
                        presentationSummary: e.target.value,
                      }))
                    }
                    className="w-full p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs"
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Always-Accessible Quick Inspo & Moodboard Slide-Over Drawer */}
      {inspoDrawerOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-inspo-title"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-end"
        >
          <div className="w-full max-w-lg h-full bg-[var(--bg-surface)] border-l border-[var(--border-hairline)] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-[var(--border-hairline)] flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[var(--accent-primary)]">
                  Always-Accessible Visual Consistency Engine
                </p>
                <h2 id="quick-inspo-title" className="font-display text-xl font-bold text-[var(--text-ink)]">
                  Quick Inspo · {activeProject.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInspoDrawerOpen(false)}
                aria-label="Close Quick Inspo drawer"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-5">
              {/* Locked Style & Palette Summary */}
              <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-2">
                <div className="text-xs font-semibold text-[var(--text-ink)]">
                  Locked Aesthetic Memory
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  {activeProject.visualDna.style} · {activeProject.visualDna.mood}
                </p>
                <div className="flex items-center gap-1.5 pt-1">
                  {activeProject.visualDna.palette.map((hex) => (
                    <div key={hex} className="flex-1 text-center">
                      <div
                        className="h-6 rounded-md border border-[var(--border-hairline)]"
                        style={{ backgroundColor: hex }}
                      />
                      <span className="font-mono-tabular text-[10px] text-[var(--text-muted)]">
                        {hex}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Generate Without Leaving Current Tab */}
              <div className="space-y-2.5">
                <label htmlFor="drawer-mood-prompt" className="block text-xs font-semibold">
                  Spark a Draft-Locked Moodboard Right Here
                </label>
                <input
                  id="drawer-mood-prompt"
                  type="text"
                  value={moodPrompt}
                  onChange={(e) => setMoodPrompt(e.target.value)}
                  placeholder="e.g. Fresh shadow interplay, tactile edge details..."
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleGenerateMoodboard(false)}
                    disabled={moodLoading}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                  >
                    {moodLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    <span>{moodLoading ? 'Generating...' : 'Spark Quick Board'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInspoDrawerOpen(false);
                      setActiveTab('moodboards');
                    }}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-semibold cursor-pointer"
                  >
                    Open Full Studio
                  </button>
                </div>
              </div>

              {/* Latest Board Preview */}
              {activeProject.moodboards.length > 0 ? (
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-[var(--text-ink)]">
                    Latest Notebook Board · {activeProject.moodboards[0].title}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {activeProject.moodboards[0].tiles.map((tile, idx) => (
                      <div key={idx} className="space-y-1">
                        <MoodboardTileArtwork
                          tile={tile}
                          palette={activeProject.moodboards[0].palette}
                        />
                        <div className="text-xs font-semibold text-[var(--text-ink)] truncate">
                          {tile.title}
                        </div>
                        <div className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                          {tile.hexColor}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
                    {activeProject.moodboards[0].curbTip}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">
                  No moodboards in this notebook yet—spark one above to generate 4 style-locked visual cues.
                </p>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
