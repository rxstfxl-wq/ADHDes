import { ArrowLeft, ArrowRight, ArrowUpRight, Brain, Check, Eye, Layers, Plus, Sparkles, UserPlus, Users, X } from 'lucide-react';
import { useState } from 'react';
import type {
  PeerProfile,
  ProjectContainer,
  SuperpowerHighlight,
  UserProfileData,
} from '../types/adhdes';
import {
  buildPresentationSlides,
  computeNetworkAlignment,
  getCreativeBrainSummary,
} from '../utils/neuroLogic';

interface ProfileSurfaceProps {
  user: UserProfileData;
  peers: PeerProfile[];
  projects: ProjectContainer[];
  onOpenDashboard: () => void;
  onOpenCalibration: () => void;
  onSelectProject: (projectId: string) => void;
  onUpdateTaxonomy: (
    field: 'niches' | 'talents' | 'hobbies' | 'careers',
    values: string[]
  ) => void;
  onTogglePeerFollow: (peerId: string) => void;
  onAddHighlight: (highlight: SuperpowerHighlight) => void;
  onToggleProjectPublished: (projectId: string) => void;
  onInviteCollaborator: (projectId: string, peerId: string) => void;
}

export function ProfileSurface({
  user,
  peers,
  projects,
  onOpenDashboard,
  onOpenCalibration,
  onSelectProject,
  onUpdateTaxonomy,
  onTogglePeerFollow,
  onAddHighlight,
  onToggleProjectPublished,
  onInviteCollaborator,
}: ProfileSurfaceProps) {
  const brainSummary = getCreativeBrainSummary(user.neuroProfile);

  // Taxonomy inputs
  const [taxonomyInputs, setTaxonomyInputs] = useState<
    Record<'niches' | 'talents' | 'hobbies' | 'careers', string>
  >({
    niches: '',
    talents: '',
    hobbies: '',
    careers: '',
  });

  // Network filter
  const [networkTab, setNetworkTab] = useState<'all' | 'inspees' | 'inspos'>('all');

  // Highlights modal
  const [activeHighlight, setActiveHighlight] = useState<SuperpowerHighlight | null>(
    null
  );
  const [showAddHighlight, setShowAddHighlight] = useState(false);
  const [hlTitle, setHlTitle] = useState('');
  const [hlProject, setHlProject] = useState(projects[0]?.title || '');
  const [hlSuperpower, setHlSuperpower] = useState(
    brainSummary.primarySuperpower.highlightBadge
  );
  const [hlInterest, setHlInterest] = useState(
    user.neuroProfile.creative_domains[0] || 'Graphic & Brand Design'
  );
  const [hlReflection, setHlReflection] = useState('');
  const [hlError, setHlError] = useState('');

  // Presentation lightbox
  const [presentationProject, setPresentationProject] =
    useState<ProjectContainer | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);

  // Collab invite state
  const [inviteProjectId, setInviteProjectId] = useState(projects[0]?.id || '');
  const [invitePeerId, setInvitePeerId] = useState(peers[0]?.id || '');
  const [inviteConfirmation, setInviteConfirmation] = useState('');

  const handleAddTaxonomyItem = (
    field: 'niches' | 'talents' | 'hobbies' | 'careers'
  ) => {
    const val = taxonomyInputs[field].trim();
    if (!val) return;
    if (!user[field].includes(val)) {
      onUpdateTaxonomy(field, [...user[field], val]);
    }
    setTaxonomyInputs((prev) => ({ ...prev, [field]: '' }));
  };

  const handleRemoveTaxonomyItem = (
    field: 'niches' | 'talents' | 'hobbies' | 'careers',
    val: string
  ) => {
    onUpdateTaxonomy(
      field,
      user[field].filter((item) => item !== val)
    );
  };

  const handleCreateHighlight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hlTitle.trim() || !hlReflection.trim()) {
      setHlError('Add a title and what you noticed about your creative superpower.');
      return;
    }
    setHlError('');
    const matchedProj = projects.find(
      (p) => p.title.toLowerCase() === hlProject.trim().toLowerCase()
    );
    onAddHighlight({
      id: `hl-${Date.now()}`,
      title: hlTitle.trim(),
      projectTitle: hlProject.trim() || 'Studio Exploration',
      superpowerLabel: hlSuperpower.trim() || brainSummary.primarySuperpower.highlightBadge,
      creativeInterest: hlInterest.trim() || 'Design & Fine Art',
      reflection: hlReflection.trim(),
      coverImage: matchedProj?.coverImage,
      accentColor: matchedProj?.visualDna.palette[0] || '#2E4FF2',
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setHlTitle('');
    setHlReflection('');
    setShowAddHighlight(false);
  };

  const handleSendCollabInvite = () => {
    if (!inviteProjectId || !invitePeerId) return;
    onInviteCollaborator(inviteProjectId, invitePeerId);
    const peer = peers.find((p) => p.id === invitePeerId);
    const proj = projects.find((p) => p.id === inviteProjectId);
    if (peer && proj) {
      setInviteConfirmation(`Invited ${peer.name} into "${proj.title}".`);
    }
  };

  const filteredPeers = peers.filter((peer) => {
    if (networkTab === 'inspees') {
      return peer.relationship === 'inspee' || peer.relationship === 'mutual';
    }
    if (networkTab === 'inspos') {
      return peer.relationship === 'inspo' || peer.relationship === 'mutual';
    }
    return true;
  });

  const inspeesCount = peers.filter(
    (p) => p.relationship === 'inspee' || p.relationship === 'mutual'
  ).length;
  const insposCount = peers.filter(
    (p) => p.relationship === 'inspo' || p.relationship === 'mutual'
  ).length;

  const publishedProjects = projects.filter((p) => p.publishedToProfile);

  return (
    <section className="max-w-7xl mx-auto px-4 lg:px-8 py-6 lg:py-8 space-y-8">
      {/* FUNCTION 1 (Priority 1): Primary Gateway to Project Dashboard + Identity Header */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl p-5 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 sm:gap-5">
            <img
              src={user.avatarUrl}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-[var(--border-hairline)] shrink-0"
            />
            <div>
              <p className="text-xs font-medium text-[var(--accent-primary)] mb-1">
                {brainSummary.comboTitle} · {user.handle}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
                {user.name}
              </h1>
              <p className="text-sm text-[var(--text-muted)] max-w-2xl mt-1 leading-relaxed">
                {user.bio}
              </p>
            </div>
          </div>

          {/* Primary Gateway CTA */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenCalibration}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-[var(--text-ink)] text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                <Brain className="w-4 h-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>View / Tune Brain Card</span>
              </button>
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Open Project Dashboard</span>
              </button>
            </div>
            <div className="font-mono-tabular text-xs text-[var(--text-muted)]">
              {projects.filter((p) => p.status === 'active').length} active ·{' '}
              {projects.filter((p) => p.status === 'spark').length} sparks ·{' '}
              {projects.filter((p) => p.status === 'paused').length} paused
            </div>
          </div>
        </div>

        {/* Direct Notebook Quick Jump Strip */}
        <div className="mt-6 pt-5 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[var(--text-muted)] mr-1">
            Jump straight into notebook:
          </span>
          {projects.map((proj) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => onSelectProject(proj.id)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] hover:border-[var(--accent-primary)] text-xs font-medium text-[var(--text-ink)] cursor-pointer"
            >
              <span className="truncate max-w-[180px]">{proj.title}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* FUNCTION 4 & 2 Grid: Superpower Highlights + Niches/Talents/Hobbies/Careers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* FUNCTION 2: Niches, Talents, Hobbies & Careers Definition */}
        <div className="lg:col-span-6 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="font-display text-xl font-bold text-[var(--text-ink)]">
              02. Creative Taxonomy
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Define your niches, talents, hobbies, and careers to drive Inspee &amp; Inspo matching.
            </p>
          </div>

          <div className="space-y-5">
            {(
              [
                { key: 'niches', label: 'Niches', placeholder: 'e.g. Risograph Zines' },
                { key: 'talents', label: 'Expressive Talents', placeholder: 'e.g. Color Systems' },
                { key: 'hobbies', label: 'Hobbies', placeholder: 'e.g. Ceramic Glazing' },
                { key: 'careers', label: 'Careers / Roles', placeholder: 'e.g. Brand Designer' },
              ] as const
            ).map((group) => (
              <div key={group.key}>
                <div className="text-xs font-semibold text-[var(--text-ink)] mb-2">
                  {group.label}
                </div>
                <div className="flex flex-wrap items-center gap-2 mb-2 text-xs text-[var(--text-muted)]">
                  {user[group.key].map((item, idx) => (
                    <span key={item} className="inline-flex items-center gap-1">
                      {idx > 0 ? <span aria-hidden="true">·</span> : null}
                      <span className="text-[var(--text-ink)] font-medium">{item}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTaxonomyItem(group.key, item)}
                        aria-label={`Remove ${item} from ${group.label}`}
                        className="text-[var(--text-muted)] hover:text-red-700 p-0.5 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    aria-label={`Add ${group.label}`}
                    value={taxonomyInputs[group.key]}
                    onChange={(e) =>
                      setTaxonomyInputs((prev) => ({
                        ...prev,
                        [group.key]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTaxonomyItem(group.key);
                      }
                    }}
                    placeholder={group.placeholder}
                    className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddTaxonomyItem(group.key)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)] text-xs font-semibold text-[var(--text-ink)] cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FUNCTION 3: Public Network — Inspees & Inspos */}
        <div className="lg:col-span-6 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text-ink)]">
                03. Inspees &amp; Inspos
              </h2>
              <p className="font-mono-tabular text-xs text-[var(--text-muted)] mt-0.5">
                {inspeesCount} Inspees (followers) · {insposCount} Inspos (following)
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'inspees', label: 'Inspees' },
                  { id: 'inspos', label: 'Inspos' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setNetworkTab(tab.id)}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                    networkTab === tab.id
                      ? 'bg-[var(--text-ink)] text-white'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[var(--border-hairline)]">
            {filteredPeers.map((peer) => {
              const alignment = computeNetworkAlignment(user, peer);
              const isFollowing =
                peer.relationship === 'inspo' || peer.relationship === 'mutual';
              return (
                <div
                  key={peer.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <img
                      src={peer.avatarUrl}
                      alt={peer.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover border border-[var(--border-hairline)] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-ink)] truncate">
                        {peer.name}{' '}
                        <span className="font-normal text-[var(--text-muted)]">
                          {peer.handle}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--text-muted)] truncate">
                        {peer.spectrumFocus}
                      </div>
                      <div className="text-xs text-[var(--accent-primary)] mt-1">
                        {alignment.score > 0
                          ? `Shared alignment: ${alignment.sharedTags.join(' · ')}`
                          : `Explores: ${peer.niches.slice(0, 2).join(' · ')}`}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onTogglePeerFollow(peer.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      isFollowing
                        ? 'bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-ink)]'
                        : 'bg-[var(--accent-primary)] text-white'
                    }`}
                  >
                    {peer.relationship === 'mutual'
                      ? 'Mutual Inspo'
                      : isFollowing
                        ? 'Following Inspo'
                        : 'Add Inspo'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* FUNCTION 4: Development & Superpower Highlights (Instagram Highlights-inspired) */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-ink)]">
              04. Development &amp; Superpower Highlights
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Story-style chapters capturing project evolution and what you discovered about your spectrum superpowers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddHighlight(true)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl border border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Highlight</span>
          </button>
        </div>

        <div className="flex items-start gap-5 overflow-x-auto pb-2">
          {user.highlights.map((hl) => (
            <button
              key={hl.id}
              type="button"
              onClick={() => setActiveHighlight(hl)}
              className="group flex flex-col items-center gap-2 min-w-[96px] max-w-[112px] text-center shrink-0 cursor-pointer"
            >
              <div
                className="w-20 h-20 rounded-full p-1 border-2 transition-transform group-hover:scale-105"
                style={{ borderColor: hl.accentColor }}
              >
                {hl.coverImage ? (
                  <img
                    src={hl.coverImage}
                    alt={hl.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full rounded-full flex items-center justify-center text-white font-display font-bold text-lg"
                    style={{ backgroundColor: hl.accentColor }}
                  >
                    {hl.title.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <span className="text-xs font-semibold text-[var(--text-ink)] line-clamp-2">
                {hl.title}
              </span>
              <span className="text-[11px] text-[var(--text-muted)] truncate w-full">
                {hl.superpowerLabel}
              </span>
              {hl.creativeInterest ? (
                <span className="text-[10px] text-[var(--accent-primary)] truncate w-full">
                  {hl.creativeInterest}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {/* FUNCTION 5: Selective Public Project Publishing (Dual-View Presentation Format) */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl p-5 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-ink)]">
              05. Public Portfolio Presentation (Dual-View Publishing)
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 max-w-2xl">
              Choose which private dashboard notebooks appear publicly here in curated presentation format—while messy drafts stay safely inside your workspace.
            </p>
          </div>
          <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
            {publishedProjects.length} of {projects.length} published
          </span>
        </div>

        {/* Toggle Switcher Bar for Selective Publishing */}
        <div className="mb-6 p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
          <div className="text-xs font-semibold text-[var(--text-ink)] mb-3">
            Select projects to display in Public Presentation Format:
          </div>
          <div className="flex flex-wrap gap-2">
            {projects.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => onToggleProjectPublished(proj.id)}
                aria-pressed={proj.publishedToProfile}
                className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  proj.publishedToProfile
                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-ink)]'
                }`}
              >
                {proj.publishedToProfile ? (
                  <Check className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{proj.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Curated Presentation Format Showcase */}
        {publishedProjects.length === 0 ? (
          <div className="p-8 rounded-2xl border border-dashed border-[var(--border-hairline)] text-center text-sm text-[var(--text-muted)]">
            All your notebooks are currently private. Toggle any project above to publish it in Presentation Format.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {publishedProjects.map((proj) => (
              <article
                key={proj.id}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] overflow-hidden flex flex-col justify-between"
              >
                {proj.coverImage ? (
                  <div className="aspect-[4/3] bg-[var(--bg-subtle)] overflow-hidden">
                    <img
                      src={proj.coverImage}
                      alt={proj.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className="aspect-[4/3] p-6 flex flex-col justify-end"
                    style={{ backgroundColor: proj.visualDna.palette[0] || '#2E4FF2' }}
                  >
                    <p className="font-display text-2xl font-bold text-white">
                      {proj.title}
                    </p>
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs text-[var(--text-muted)] mb-1">
                      {proj.domain} · {proj.subdomain} · Presentation View
                    </div>
                    <h3 className="font-display text-xl font-bold text-[var(--text-ink)] mb-2">
                      {proj.title}
                    </h3>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-4">
                      {proj.presentationSummary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-hairline)]">
                    <div className="flex items-center gap-1.5">
                      {proj.visualDna.palette.slice(0, 5).map((hex) => (
                        <span
                          key={hex}
                          className="w-4 h-4 rounded-full border border-[var(--border-hairline)]"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPresentationProject(proj);
                          setSlideIndex(0);
                        }}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-semibold text-[var(--text-ink)] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>View Presentation</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectProject(proj.id)}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-[var(--text-ink)] text-white text-xs font-semibold cursor-pointer"
                      >
                        <span>Open Notebook</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* FUNCTION 6: Direct Project Collaboration Invites */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-1">
          <Users className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-[var(--text-ink)]">
            06. Direct Project Collaboration Invites
          </h2>
        </div>
        <p className="text-xs text-[var(--text-muted)] mb-5">
          Invite your Inspees or Inspos directly into a project notebook for body-doubling, color feedback, or co-creation.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <div>
            <label htmlFor="collab-project" className="block text-xs font-semibold mb-1.5">
              Select Dashboard Project
            </label>
            <select
              id="collab-project"
              value={inviteProjectId}
              onChange={(e) => setInviteProjectId(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="collab-peer" className="block text-xs font-semibold mb-1.5">
              Select Inspee / Inspo
            </label>
            <select
              id="collab-peer"
              value={invitePeerId}
              onChange={(e) => setInvitePeerId(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm"
            >
              {peers.map((peer) => (
                <option key={peer.id} value={peer.id}>
                  {peer.name} ({peer.handle})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSendCollabInvite}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-semibold cursor-pointer"
          >
            <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Invite to Notebook</span>
          </button>
        </div>

        {inviteConfirmation ? (
          <p className="mt-3 text-xs font-medium text-[var(--accent-primary)]">
            {inviteConfirmation}
          </p>
        ) : null}

        {/* Active Collaborators Directory across Dashboard Projects */}
        <div className="mt-5 pt-4 border-t border-[var(--border-hairline)]">
          <div className="text-xs font-semibold text-[var(--text-ink)] mb-2.5">
            Active Notebook Collaborators
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {projects.map((proj) => {
              const collabPeers = proj.collaboratorIds
                .map((cid) => peers.find((p) => p.id === cid))
                .filter((p): p is PeerProfile => Boolean(p));
              return (
                <div
                  key={proj.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProject(proj.id)}
                    className="font-semibold text-[var(--text-ink)] hover:text-[var(--accent-primary)] cursor-pointer"
                  >
                    {proj.title}
                  </button>
                  <span className="text-[var(--text-muted)]">
                    {collabPeers.length > 0
                      ? collabPeers.map((cp) => `${cp.name} (${cp.handle})`).join(' · ')
                      : 'Solo right now'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Highlight Viewer Modal */}
      {activeHighlight ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="hl-viewer-title"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl overflow-hidden">
            {activeHighlight.coverImage ? (
              <div className="aspect-[4/3] bg-[var(--bg-subtle)]">
                <img
                  src={activeHighlight.coverImage}
                  alt={activeHighlight.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : null}
            <div className="p-6">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <p className="text-xs font-semibold text-[var(--accent-primary)]">
                    {activeHighlight.superpowerLabel}
                    {activeHighlight.creativeInterest
                      ? ` · ${activeHighlight.creativeInterest}`
                      : ''}{' '}
                    · {activeHighlight.projectTitle}
                  </p>
                  <h3 id="hl-viewer-title" className="font-display text-xl font-bold mt-1">
                    {activeHighlight.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveHighlight(null)}
                  aria-label="Close highlight"
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-4">
                {activeHighlight.reflection}
              </p>
              <p className="font-mono-tabular text-xs text-[var(--text-muted)]">
                Captured {activeHighlight.createdAt}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {/* Add Highlight Modal */}
      {showAddHighlight ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-hl-title"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreateHighlight}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 id="add-hl-title" className="font-display text-lg font-bold">
                Add Superpower Highlight
              </h3>
              <button
                type="button"
                onClick={() => setShowAddHighlight(false)}
                aria-label="Close add highlight dialog"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label htmlFor="hl-title" className="block text-xs font-semibold mb-1">
                Highlight Title
              </label>
              <input
                id="hl-title"
                type="text"
                value={hlTitle}
                onChange={(e) => setHlTitle(e.target.value)}
                placeholder="e.g. Tactile Thumbnail Warm-Ups"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="hl-proj" className="block text-xs font-semibold mb-1">
                  Project
                </label>
                <input
                  id="hl-proj"
                  type="text"
                  value={hlProject}
                  onChange={(e) => setHlProject(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs"
                />
              </div>
              <div>
                <label htmlFor="hl-sp" className="block text-xs font-semibold mb-1">
                  Superpower Learned
                </label>
                <input
                  id="hl-sp"
                  type="text"
                  value={hlSuperpower}
                  onChange={(e) => setHlSuperpower(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs"
                />
              </div>
            </div>
            <div>
              <label htmlFor="hl-interest" className="block text-xs font-semibold mb-1">
                Creative Interest / Discipline
              </label>
              <input
                id="hl-interest"
                type="text"
                value={hlInterest}
                onChange={(e) => setHlInterest(e.target.value)}
                placeholder="e.g. Ceramics & Tactile Craft, Editorial Design"
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs"
              />
            </div>
            <div>
              <label htmlFor="hl-reflection" className="block text-xs font-semibold mb-1">
                What clicked for your brain?
              </label>
              <textarea
                id="hl-reflection"
                rows={3}
                value={hlReflection}
                onChange={(e) => setHlReflection(e.target.value)}
                placeholder="Share a development win or sensory pattern you noticed..."
                className="w-full p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm"
              />
            </div>
            {hlError ? (
              <p role="alert" className="text-xs font-medium text-red-700">
                {hlError}
              </p>
            ) : null}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddHighlight(false)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-semibold cursor-pointer"
              >
                Save Highlight
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Curated 4-Slide Presentation Deck Modal */}
      {presentationProject ? (() => {
        const slides = buildPresentationSlides(presentationProject);
        const currentSlide = slides[slideIndex] || slides[0];
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pres-title"
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    Public Presentation Deck · {presentationProject.domain} ·{' '}
                    {presentationProject.subdomain}
                  </p>
                  <h3 id="pres-title" className="font-display text-2xl sm:text-3xl font-bold mt-1">
                    {presentationProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPresentationProject(null)}
                  aria-label="Close presentation view"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Slide Switcher Tabs */}
              <div className="flex flex-wrap gap-2 mb-5">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      slideIndex === idx
                        ? 'bg-[var(--text-ink)] text-white'
                        : 'bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                    }`}
                  >
                    {slide.label}
                  </button>
                ))}
              </div>

              {/* Active Slide Canvas */}
              <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] mb-5 space-y-4">
                <div className="text-xs font-semibold text-[var(--accent-primary)]">
                  {currentSlide.label}
                </div>
                <h4 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-ink)]">
                  {currentSlide.title}
                </h4>

                {currentSlide.imageUrl ? (
                  <div className="rounded-xl overflow-hidden border border-[var(--border-hairline)]">
                    <img
                      src={currentSlide.imageUrl}
                      alt={currentSlide.title}
                      referrerPolicy="no-referrer"
                      className="w-full max-h-[360px] object-cover"
                    />
                  </div>
                ) : null}

                <p className="text-sm sm:text-base text-[var(--text-ink)] leading-relaxed">
                  {currentSlide.body}
                </p>

                {currentSlide.palette && currentSlide.palette.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2">
                    {currentSlide.palette.map((hex) => (
                      <div
                        key={hex}
                        className="p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
                      >
                        <div
                          className="h-12 rounded-lg border border-[var(--border-hairline)] mb-1.5"
                          style={{ backgroundColor: hex }}
                        />
                        <div className="font-mono-tabular text-xs font-medium text-[var(--text-ink)]">
                          {hex}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                {currentSlide.bullets && currentSlide.bullets.length > 0 ? (
                  <ul className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] pt-2">
                    {currentSlide.bullets.map((item, bIdx) => (
                      <li key={bIdx} className="py-2.5 text-xs sm:text-sm text-[var(--text-ink)]">
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
                    disabled={slideIndex === 0}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-[var(--border-hairline)] disabled:opacity-40 text-xs font-semibold cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Prev Slide</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIndex((i) => Math.min(slides.length - 1, i + 1))
                    }
                    disabled={slideIndex >= slides.length - 1}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-[var(--border-hairline)] disabled:opacity-40 text-xs font-semibold cursor-pointer"
                  >
                    <span>Next Slide</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const id = presentationProject.id;
                    setPresentationProject(null);
                    onSelectProject(id);
                  }}
                  className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-semibold cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Open Private Notebook</span>
                </button>
              </div>
            </div>
          </div>
        );
      })() : null}
    </section>
  );
}
