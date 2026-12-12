import { useEffect, useState } from 'react';
import {
  INITIAL_COMMUNITY_POSTS,
  INITIAL_PEERS,
  INITIAL_PROJECTS,
  INITIAL_USER_PROFILE,
} from '../data/seedData';
import type {
  CoachingTip,
  CommunityPost,
  MoodboardBoard,
  NeuroCreativeProfile,
  PeerProfile,
  ProjectContainer,
  ProjectDraft,
  SuperpowerHighlight,
  SurfaceTab,
  UserProfileData,
  VisualDNA,
  VisualSensoryMode,
} from '../types/adhdes';
import {
  getCreativeBrainSummary,
  seedTaxonomyFromDomains,
} from '../utils/neuroLogic';

const STORAGE_KEY = 'adhdes_platform_state_v1';

interface StoredState {
  activeSurface: SurfaceTab;
  sensoryMode: VisualSensoryMode;
  user: UserProfileData;
  peers: PeerProfile[];
  projects: ProjectContainer[];
  posts: CommunityPost[];
  selectedProjectId: string;
}

function getInitialState(): StoredState {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredState;
        return {
          ...parsed,
          activeSurface: autostart
            ? 'dashboard'
            : parsed.activeSurface || 'onboarding',
        };
      }
    } catch {
      // ignore corrupted storage and fall back to seed
    }
  }

  return {
    activeSurface: autostart ? 'dashboard' : 'onboarding',
    sensoryMode: 'balanced',
    user: INITIAL_USER_PROFILE,
    peers: INITIAL_PEERS,
    projects: INITIAL_PROJECTS,
    posts: INITIAL_COMMUNITY_POSTS,
    selectedProjectId: INITIAL_PROJECTS[0].id,
  };
}

export function useAdhdesStore() {
  const [state, setState] = useState<StoredState>(getInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-sensory', state.sensoryMode);
  }, [state.sensoryMode]);

  const setActiveSurface = (surface: SurfaceTab) => {
    setState((prev) => ({ ...prev, activeSurface: surface }));
  };

  const setSensoryMode = (mode: VisualSensoryMode) => {
    setState((prev) => ({ ...prev, sensoryMode: mode }));
  };

  const toggleCalmMode = () => {
    setState((prev) => ({
      ...prev,
      sensoryMode: prev.sensoryMode === 'calm' ? 'balanced' : 'calm',
    }));
  };

  const completeOnboarding = (
    displayName: string,
    handle: string,
    neuroProfile: NeuroCreativeProfile,
    destination: 'dashboard' | 'home'
  ) => {
    const summary = getCreativeBrainSummary(neuroProfile);
    const cleanHandle = handle.startsWith('@') ? handle : `@${handle}`;
    setState((prev) => ({
      ...prev,
      activeSurface: destination,
      sensoryMode: summary.defaultSensoryMode,
      user: {
        ...prev.user,
        name: displayName.trim() || prev.user.name,
        handle: cleanHandle.trim() || prev.user.handle,
        talents: seedTaxonomyFromDomains(
          prev.user.talents,
          neuroProfile.creative_domains
        ),
        neuroProfile,
      },
    }));
  };

  const selectProject = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      selectedProjectId: projectId,
      activeSurface: 'dashboard',
    }));
  };

  const createProjectSpark = (input: {
    title: string;
    domain: ProjectContainer['domain'];
    subdomain: string;
    summary: string;
  }) => {
    const newId = `proj-${Date.now()}`;
    const newProject: ProjectContainer = {
      id: newId,
      title: input.title.trim(),
      domain: input.domain,
      subdomain: input.subdomain.trim() || 'Creative Exploration',
      status: 'spark',
      publishedToProfile: false,
      presentationSummary:
        input.summary.trim() ||
        'Fresh creative spark captured before inspiration could slip away.',
      visualDna: {
        style: 'Fresh exploration — add a draft to lock your visual style',
        mood: 'Curious, open studio momentum',
        palette: ['#2E4FF2', '#EFECE6', '#18181B', '#D97706', '#0F8A5F'],
        textureNotes: 'Ready for uploaded sketches, photos, or notes',
      },
      drafts: [],
      moodboards: [],
      goals: {
        deadline: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
        deliverableTarget: 4,
        deliverablesCompleted: 0,
        milestones: [
          { id: `ms-${Date.now()}-1`, label: 'Drop 1 messy visual starter or note', done: false },
          { id: `ms-${Date.now()}-2`, label: 'Generate draft-grounded AI moodboard', done: false },
        ],
      },
      coachingTips: [],
      collaboratorIds: [],
      updatedAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      projects: [newProject, ...prev.projects],
      selectedProjectId: newId,
      activeSurface: 'dashboard',
    }));
    return newProject;
  };

  const updateProject = (
    projectId: string,
    updater: (project: ProjectContainer) => ProjectContainer
  ) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? { ...updater(p), updatedAt: new Date().toISOString() }
          : p
      ),
    }));
  };

  const addDraftToProject = (projectId: string, draft: ProjectDraft) => {
    updateProject(projectId, (p) => ({
      ...p,
      coverImage: p.coverImage || draft.imageUrl,
      drafts: [draft, ...p.drafts],
    }));
  };

  const updateProjectVisualDna = (projectId: string, visualDna: VisualDNA) => {
    updateProject(projectId, (p) => ({ ...p, visualDna }));
  };

  const addMoodboardToProject = (projectId: string, board: MoodboardBoard) => {
    updateProject(projectId, (p) => ({
      ...p,
      moodboards: [board, ...p.moodboards],
    }));
  };

  const addCoachingTipsToProject = (projectId: string, tips: CoachingTip[]) => {
    updateProject(projectId, (p) => ({
      ...p,
      coachingTips: [...tips, ...p.coachingTips],
    }));
  };

  const inviteCollaborator = (projectId: string, peerId: string) => {
    updateProject(projectId, (p) => ({
      ...p,
      collaboratorIds: p.collaboratorIds.includes(peerId)
        ? p.collaboratorIds
        : [...p.collaboratorIds, peerId],
    }));
  };

  const toggleProjectPublished = (projectId: string) => {
    updateProject(projectId, (p) => ({
      ...p,
      publishedToProfile: !p.publishedToProfile,
    }));
  };

  const updateTaxonomy = (
    field: 'niches' | 'talents' | 'hobbies' | 'careers',
    values: string[]
  ) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        [field]: values,
      },
    }));
  };

  const togglePeerFollow = (peerId: string) => {
    setState((prev) => ({
      ...prev,
      peers: prev.peers.map((peer) => {
        if (peer.id !== peerId) return peer;
        const nextRel =
          peer.relationship === 'mutual'
            ? 'inspee'
            : peer.relationship === 'inspee'
              ? 'mutual'
              : peer.relationship === 'inspo'
                ? 'inspee'
                : 'inspo';
        return { ...peer, relationship: nextRel };
      }),
    }));
  };

  const addHighlight = (highlight: SuperpowerHighlight) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        highlights: [highlight, ...prev.user.highlights],
      },
    }));
  };

  const togglePostHype = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) => {
        if (post.id !== postId) return post;
        const hypedByMe = !post.hypedByMe;
        return {
          ...post,
          hypedByMe,
          hypes: hypedByMe ? post.hypes + 1 : Math.max(0, post.hypes - 1),
        };
      }),
    }));
  };

  const addCommunityPost = (input: {
    type: CommunityPost['type'];
    title: string;
    body: string;
    domain: string;
    mediaUrl?: string;
    palette?: string[];
  }) => {
    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      type: input.type,
      authorId: state.user.id,
      authorName: state.user.name,
      authorHandle: state.user.handle,
      authorAvatar: state.user.avatarUrl,
      authorSuperpower: getCreativeBrainSummary(state.user.neuroProfile).primarySuperpower
        .highlightBadge,
      title: input.title.trim(),
      body: input.body.trim(),
      domain: input.domain,
      mediaUrl: input.mediaUrl,
      palette: input.palette,
      hypes: 1,
      hypedByMe: true,
      replies: [],
      createdAt: 'Just now',
    };
    setState((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
    }));
  };

  const addCommunityReply = (postId: string, body: string, isPeerHack: boolean) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) =>
        post.id === postId
          ? {
              ...post,
              replies: [
                ...post.replies,
                {
                  id: `rep-${Date.now()}`,
                  authorName: prev.user.name,
                  authorHandle: prev.user.handle,
                  authorAvatar: prev.user.avatarUrl,
                  body: body.trim(),
                  isPeerHack,
                  createdAt: 'Just now',
                },
              ],
            }
          : post
      ),
    }));
  };

  return {
    state,
    setActiveSurface,
    setSensoryMode,
    toggleCalmMode,
    completeOnboarding,
    selectProject,
    createProjectSpark,
    updateProject,
    addDraftToProject,
    updateProjectVisualDna,
    addMoodboardToProject,
    addCoachingTipsToProject,
    inviteCollaborator,
    toggleProjectPublished,
    updateTaxonomy,
    togglePeerFollow,
    addHighlight,
    togglePostHype,
    addCommunityPost,
    addCommunityReply,
  };
}
