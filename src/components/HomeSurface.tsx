import { Heart, HelpCircle, Lightbulb, MessageCircle, Plus, Send, Trophy, UserCheck, UserPlus } from 'lucide-react';
import { useState } from 'react';
import type { CommunityPost, PeerProfile, ProjectContainer } from '../types/adhdes';

interface HomeSurfaceProps {
  posts: CommunityPost[];
  userId: string;
  userName: string;
  projects: ProjectContainer[];
  peers: PeerProfile[];
  onToggleHype: (postId: string) => void;
  onTogglePeerFollow: (peerId: string) => void;
  onAddPost: (input: {
    type: CommunityPost['type'];
    title: string;
    body: string;
    domain: string;
    mediaUrl?: string;
    palette?: string[];
  }) => void;
  onAddReply: (postId: string, body: string, isPeerHack: boolean) => void;
  onOpenDashboard: () => void;
}

export function HomeSurface({
  posts,
  userId,
  userName,
  projects,
  peers,
  onToggleHype,
  onTogglePeerFollow,
  onAddPost,
  onAddReply,
  onOpenDashboard,
}: HomeSurfaceProps) {
  const [filter, setFilter] = useState<'all' | CommunityPost['type']>('all');
  const [showComposer, setShowComposer] = useState(false);

  const [postType, setPostType] = useState<CommunityPost['type']>('showcase');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [domain, setDomain] = useState('Graphic & Brand Design');
  const [attachedProjectId, setAttachedProjectId] = useState('');
  const [composerError, setComposerError] = useState('');

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyIsHack, setReplyIsHack] = useState<Record<string, boolean>>({});
  const [openReplies, setOpenReplies] = useState<Record<string, boolean>>({
    'post-1': true,
    'post-2': true,
  });

  const filteredPosts =
    filter === 'all' ? posts : posts.filter((p) => p.type === filter);

  const handleAttachProject = (projId: string) => {
    setAttachedProjectId(projId);
    const proj = projects.find((p) => p.id === projId);
    if (!proj) return;
    if (!title.trim()) {
      setTitle(`Finished: ${proj.title}`);
    }
    if (!body.trim()) {
      setBody(proj.presentationSummary);
    }
    if (proj.domain === 'Fine Art') {
      setDomain('Illustration & Fine Art');
    } else if (proj.domain === 'Craft') {
      setDomain('Ceramics & Tactile Craft');
    } else if (proj.domain === 'Music (Early Access)') {
      setDomain('Music & Sound');
    } else {
      setDomain('Graphic & Brand Design');
    }
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      setComposerError('Add both a headline and your creative notes before posting.');
      return;
    }
    setComposerError('');
    const linkedProject =
      postType === 'showcase' && attachedProjectId
        ? projects.find((p) => p.id === attachedProjectId)
        : undefined;
    onAddPost({
      type: postType,
      title,
      body,
      domain,
      mediaUrl:
        linkedProject?.coverImage ||
        linkedProject?.drafts.find((d) => d.imageUrl)?.imageUrl,
      palette: linkedProject?.visualDna.palette,
    });
    setTitle('');
    setBody('');
    setAttachedProjectId('');
    setShowComposer(false);
  };

  const handleReplySubmit = (postId: string) => {
    const text = (replyDrafts[postId] || '').trim();
    if (!text) return;
    onAddReply(postId, text, Boolean(replyIsHack[postId]));
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
    setReplyIsHack((prev) => ({ ...prev, [postId]: false }));
    setOpenReplies((prev) => ({ ...prev, [postId]: true }));
  };

  const typeMeta = (type: CommunityPost['type']) => {
    if (type === 'showcase') {
      return {
        label: 'Finished Showcase',
        icon: Trophy,
      };
    }
    if (type === 'question') {
      return {
        label: 'Craft & Process Q&A',
        icon: HelpCircle,
      };
    }
    return {
      label: 'Spectrum Peer Advice',
      icon: Lightbulb,
    };
  };

  return (
    <section className="max-w-7xl mx-auto px-4 lg:px-8 py-6 lg:py-8">
      {/* Top Feed Header & Priority Mission */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)] mb-1">
            Spectrum Community Feed · Zero Algorithmic Bait
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
            Celebrate finishes, ask stuck questions, swap brain hacks.
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowComposer((v) => !v)}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{showComposer ? 'Close Composer' : 'Share Work or Ask'}</span>
        </button>
      </div>

      {/* Interactive Filter Segmented Bar */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {(
          [
            { id: 'all', label: 'All Community' },
            { id: 'showcase', label: 'Finished Showcases' },
            { id: 'question', label: 'Questions' },
            { id: 'peer_advice', label: 'Peer Advice & Hacks' },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[var(--text-ink)] text-white'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-ink)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Inline Composer Drawer */}
      {showComposer ? (
        <form
          onSubmit={handlePublish}
          className="mb-8 p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-ink)]">
              Post to the Community as {userName}
            </h2>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'showcase', label: 'Showcase Finished Work' },
                  { id: 'question', label: 'Ask a Question' },
                  { id: 'peer_advice', label: 'Share Peer Advice' },
                ] as const
              ).map((kind) => (
                <button
                  key={kind.id}
                  type="button"
                  onClick={() => setPostType(kind.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    postType === kind.id
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-ink)]'
                  }`}
                >
                  {kind.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="post-title" className="block text-xs font-semibold mb-1.5">
                Headline
              </label>
              <input
                id="post-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  postType === 'showcase'
                    ? 'What did you bring across the finish line?'
                    : postType === 'question'
                      ? 'Where is your project feeling sticky right now?'
                      : 'What neurodivergent creative hack worked for you?'
                }
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm"
              />
            </div>
            <div>
              <label htmlFor="post-domain" className="block text-xs font-semibold mb-1.5">
                Creative Domain
              </label>
              <select
                id="post-domain"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm"
              >
                <option value="Graphic & Brand Design">Graphic &amp; Brand Design</option>
                <option value="Illustration & Fine Art">Illustration &amp; Fine Art</option>
                <option value="Ceramics & Tactile Craft">Ceramics &amp; Tactile Craft</option>
                <option value="3D / Spatial / Product">3D / Spatial / Product</option>
                <option value="Photography & Film">Photography &amp; Film</option>
                <option value="Fashion & Textile">Fashion &amp; Textile</option>
                <option value="Music & Sound">Music &amp; Sound (Early Space)</option>
              </select>
            </div>
          </div>

          {postType === 'showcase' ? (
            <div>
              <label htmlFor="attach-project" className="block text-xs font-semibold mb-1.5">
                Attach Project from Workspace (Optional)
              </label>
              <select
                id="attach-project"
                value={attachedProjectId}
                onChange={(e) => handleAttachProject(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm"
              >
                <option value="">Write a standalone showcase post</option>
                {projects.map((proj) => (
                  <option key={proj.id} value={proj.id}>
                    {proj.title} ({proj.domain} · {proj.status})
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div>
            <label htmlFor="post-body" className="block text-xs font-semibold mb-1.5">
              Story, Question, or Hack
            </label>
            <textarea
              id="post-body"
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share context, messy steps, or encouragement for fellow spectrum creatives..."
              className="w-full p-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm"
            />
          </div>

          {composerError ? (
            <p role="alert" className="text-xs font-medium text-red-700">
              {composerError}
            </p>
          ) : null}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-semibold cursor-pointer"
            >
              Publish Post
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Feed Column */}
        <div className="lg:col-span-8 space-y-6">
          {filteredPosts.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-center">
              <p className="text-sm text-[var(--text-muted)] mb-3">
                No posts in this lane yet. Be the first creative to spark this thread.
              </p>
              <button
                type="button"
                onClick={() => setShowComposer(true)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-semibold cursor-pointer"
              >
                Share Something
              </button>
            </div>
          ) : (
            filteredPosts.map((post) => {
              const meta = typeMeta(post.type);
              const Icon = meta.icon;
              const isRepliesOpen = Boolean(openReplies[post.id]);

              return (
                <article
                  key={post.id}
                  className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 sm:p-6"
                >
                  {/* Clean unboxed metadata header */}
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {post.authorAvatar ? (
                        <img
                          src={post.authorAvatar}
                          alt={post.authorName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-[var(--border-hairline)] shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-sm font-bold shrink-0">
                          {post.authorName.slice(0, 1)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[var(--text-ink)] truncate">
                          {post.authorName}{' '}
                          <span className="font-normal text-[var(--text-muted)]">
                            {post.authorHandle}
                          </span>
                        </div>
                        <div className="text-xs text-[var(--text-muted)] truncate">
                          {post.authorSuperpower} · {post.domain} · {post.createdAt}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {(() => {
                        const peer =
                          post.authorId !== userId
                            ? peers.find((p) => p.id === post.authorId)
                            : undefined;
                        if (!peer) return null;
                        const following =
                          peer.relationship === 'inspo' || peer.relationship === 'mutual';
                        return (
                          <button
                            type="button"
                            onClick={() => onTogglePeerFollow(peer.id)}
                            aria-pressed={following}
                            className={`inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              following
                                ? 'bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-ink)]'
                                : 'bg-[var(--bg-subtle)] text-[var(--accent-primary)] hover:bg-[var(--border-hairline)]'
                            }`}
                          >
                            {following ? (
                              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span>{following ? 'Following Inspo' : 'Follow Inspo'}</span>
                          </button>
                        );
                      })()}
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)]">
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">{meta.label}</span>
                      </div>
                    </div>
                  </div>

                  <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text-ink)] mb-2">
                    {post.title}
                  </h2>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-4">
                    {post.body}
                  </p>

                  {post.mediaUrl ? (
                    <div className="mb-4 rounded-xl overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                      <img
                        src={post.mediaUrl}
                        alt={post.title}
                        referrerPolicy="no-referrer"
                        className="w-full max-h-[380px] object-cover"
                      />
                    </div>
                  ) : null}

                  {post.palette && post.palette.length > 0 ? (
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-xs text-[var(--text-muted)]">Palette:</span>
                      <div className="flex items-center gap-1.5">
                        {post.palette.map((hex) => (
                          <span
                            key={hex}
                            title={hex}
                            className="w-4 h-4 rounded-full border border-[var(--border-hairline)]"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {/* Action Row */}
                  <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleHype(post.id)}
                        aria-pressed={post.hypedByMe}
                        className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          post.hypedByMe
                            ? 'bg-[var(--accent-primary)] text-white'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-ink)] hover:bg-[var(--border-hairline)]'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${post.hypedByMe ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                        <span className="font-mono-tabular">
                          {post.hypedByMe ? 'Hyped' : 'Hype'} · {post.hypes}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setOpenReplies((prev) => ({
                            ...prev,
                            [post.id]: !isRepliesOpen,
                          }))
                        }
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-ink)] cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="font-mono-tabular">
                          Peer Replies · {post.replies.length}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Spectrum-to-Spectrum Replies & Advice */}
                  {isRepliesOpen ? (
                    <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] space-y-3">
                      {post.replies.map((reply) => (
                        <div
                          key={reply.id}
                          className="p-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)]"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs mb-1">
                            <span className="font-semibold text-[var(--text-ink)]">
                              {reply.authorName}{' '}
                              <span className="font-normal text-[var(--text-muted)]">
                                {reply.authorHandle} · {reply.createdAt}
                              </span>
                            </span>
                            {reply.isPeerHack ? (
                              <span className="font-medium text-[var(--accent-primary)]">
                                Peer Brain Hack
                              </span>
                            ) : null}
                          </div>
                          <p className="text-xs sm:text-sm text-[var(--text-ink)] leading-relaxed">
                            {reply.body}
                          </p>
                        </div>
                      ))}

                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <input
                          type="text"
                          aria-label={`Reply to ${post.title}`}
                          value={replyDrafts[post.id] || ''}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                          placeholder="Drop warm validation or a lived creative hack..."
                          className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm"
                        />
                        <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] px-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(replyIsHack[post.id])}
                            onChange={(e) =>
                              setReplyIsHack((prev) => ({
                                ...prev,
                                [post.id]: e.target.checked,
                              }))
                            }
                            className="rounded"
                          />
                          <span>Peer Hack</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => handleReplySubmit(post.id)}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[var(--text-ink)] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Send</span>
                        </button>
                      </div>
                    </div>
                  ) : null}
                </article>
              );
            })
          )}
        </div>

        {/* Desktop Community Priorities Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
            <h3 className="font-display text-base font-bold text-[var(--text-ink)] mb-2">
              Three Community Pillars
            </h3>
            <div className="space-y-3 text-xs text-[var(--text-muted)] leading-relaxed">
              <div>
                <div className="font-semibold text-[var(--text-ink)]">
                  01. Showcase Finished Projects
                </div>
                <p>Warm peer validation counters rejection sensitivity when you ship work.</p>
              </div>
              <div>
                <div className="font-semibold text-[var(--text-ink)]">
                  02. Ask Messy Process Questions
                </div>
                <p>Low-judgment help when you stall at 70% or hit blank-page inertia.</p>
              </div>
              <div>
                <div className="font-semibold text-[var(--text-ink)]">
                  03. Spectrum-to-Spectrum Hacks
                </div>
                <p>Real creative curbs shared by artists and designers who think like you.</p>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[var(--bg-subtle)]/70 border border-[var(--border-hairline)]">
            <h3 className="font-display text-base font-bold text-[var(--text-ink)] mb-1.5">
              Ready to hop back into a draft?
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-4">
              Your active notebooks keep every palette lock, uploaded reference, and AI moodboard waiting for you.
            </p>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs font-semibold cursor-pointer"
            >
              Open Project Dashboard
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
