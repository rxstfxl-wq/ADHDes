export type SurfaceTab = 'onboarding' | 'home' | 'profile' | 'dashboard';

export type StimulationProfile = 'dial_up' | 'dial_down' | 'flip_flop';

export type VisualSensoryMode = 'balanced' | 'calm' | 'dial_up';

export type TriggerId =
  | 'initiation_paralysis'
  | 'novelty_dropoff'
  | 'project_hopping'
  | 'rsd_perfectionism'
  | 'time_blindness';

export type SuperpowerId =
  | 'rabbit_hole'
  | 'divergent_synthesis'
  | 'perceptual_attunement'
  | 'pinch_urgency'
  | 'emotional_alchemy';

export type CollabStyleId =
  | 'body_doubling'
  | 'celebrate_work'
  | 'peer_advice'
  | 'quiet_lurking';

export interface NeuroCreativeProfile {
  creative_domains: string[];
  triggers: TriggerId[];
  stimulation_profile: StimulationProfile;
  superpowers: SuperpowerId[];
  collab_style: CollabStyleId[];
  ai_curb_rules: {
    on_stalled_project: string;
    on_blank_project: string;
    on_deadline_approaching: string;
  };
  calibrated: boolean;
  skippedCards: number[];
}

export interface OnboardingAnswers {
  displayName: string;
  handle: string;
  creativeDomains: string[];
  triggers: TriggerId[];
  stimulationProfile: StimulationProfile | null;
  superpowers: SuperpowerId[];
  collabStyle: CollabStyleId[];
  skippedCards: number[];
}

export interface SuperpowerHighlight {
  id: string;
  title: string;
  projectTitle: string;
  superpowerLabel: string;
  creativeInterest?: string;
  reflection: string;
  coverImage?: string;
  accentColor: string;
  createdAt: string;
}

export interface PeerProfile {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
  spectrumFocus: string;
  relationship: 'inspee' | 'inspo' | 'mutual';
  niches: string[];
  talents: string[];
  hobbies: string[];
  careers: string[];
}

export interface UserProfileData {
  id: string;
  name: string;
  handle: string;
  bio: string;
  avatarUrl: string;
  niches: string[];
  talents: string[];
  hobbies: string[];
  careers: string[];
  neuroProfile: NeuroCreativeProfile;
  highlights: SuperpowerHighlight[];
}

export interface ProjectDraft {
  id: string;
  title: string;
  kind: 'draft' | 'inspiration' | 'note';
  imageUrl?: string;
  notes: string;
  addedAt: string;
}

export interface MoodboardTile {
  title: string;
  compositionCue: string;
  textureNote: string;
  hexColor: string;
  shapeMotif: 'grid' | 'arch' | 'wave' | 'botanical' | 'prism';
}

export interface MoodboardBoard {
  id: string;
  title: string;
  promptFocus: string;
  styleLock: string;
  moodLock: string;
  palette: string[];
  lightingDirection: string;
  curbTip: string;
  tiles: MoodboardTile[];
  createdAt: string;
  source: 'gemini' | 'curated';
}

export interface ProjectMilestone {
  id: string;
  label: string;
  done: boolean;
}

export interface CoachingTip {
  id: string;
  headline: string;
  actionStep: string;
  curbReason: string;
  modeTag: StimulationProfile;
  createdAt: string;
}

export interface VisualDNA {
  style: string;
  mood: string;
  palette: string[];
  textureNotes: string;
}

export interface ProjectContainer {
  id: string;
  title: string;
  domain: 'Design' | 'Fine Art' | 'Craft' | 'Music (Early Access)';
  subdomain: string;
  status: 'active' | 'paused' | 'spark' | 'finished';
  publishedToProfile: boolean;
  presentationSummary: string;
  coverImage?: string;
  visualDna: VisualDNA;
  drafts: ProjectDraft[];
  moodboards: MoodboardBoard[];
  goals: {
    deadline: string;
    deliverableTarget: number;
    deliverablesCompleted: number;
    milestones: ProjectMilestone[];
  };
  coachingTips: CoachingTip[];
  collaboratorIds: string[];
  updatedAt: string;
}

export interface CommunityReply {
  id: string;
  authorName: string;
  authorHandle: string;
  authorAvatar?: string;
  body: string;
  isPeerHack?: boolean;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  type: 'showcase' | 'question' | 'peer_advice';
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar?: string;
  authorSuperpower: string;
  title: string;
  body: string;
  domain: string;
  mediaUrl?: string;
  palette?: string[];
  hypes: number;
  hypedByMe: boolean;
  replies: CommunityReply[];
  createdAt: string;
}
