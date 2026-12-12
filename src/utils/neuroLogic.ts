import type {
  CollabStyleId,
  NeuroCreativeProfile,
  OnboardingAnswers,
  PeerProfile,
  ProjectContainer,
  StimulationProfile,
  SuperpowerId,
  TriggerId,
  UserProfileData,
} from '../types/adhdes';

export const TRIGGER_CATALOG: Record<
  TriggerId,
  {
    chipLabel: string;
    patternName: string;
    curbTitle: string;
    curbMethod: string;
  }
> = {
  initiation_paralysis: {
    chipLabel: 'The Blank-Page Freeze',
    patternName: 'Initiation Paralysis & Inertia',
    curbTitle: '3-Stroke Micro-Start',
    curbMethod:
      'Skip the finished frame. Drop one ugly thumbnail or color swatch first so your brain reacts instead of inventing from zero.',
  },
  novelty_dropoff: {
    chipLabel: 'The 70% Dopamine Cliff',
    patternName: 'Interest-Based Drop-Off',
    curbTitle: 'Style-Locked Remix Spark',
    curbMethod:
      'When novelty fades near the finish line, generate a fresh moodboard remix locked to your own draft palette to reignite play.',
  },
  project_hopping: {
    chipLabel: 'Shiny New Idea Ambush',
    patternName: 'Project Hopping',
    curbTitle: 'Spark Parking Lot',
    curbMethod:
      'Never suppress a new idea—open a Spark container in 10 seconds so its memory is safely saved, then hop back whenever energy returns.',
  },
  rsd_perfectionism: {
    chipLabel: 'Perfectionism / Critique Spiral',
    patternName: 'RSD & Perfectionism',
    curbTitle: 'Warm Milestone Framing',
    curbMethod:
      'Share half-baked studies in low-judgment spectrum Q&A threads or switch to Calm view to hide self-critique clutter.',
  },
  time_blindness: {
    chipLabel: 'Time Just Vanished',
    patternName: 'Time Blindness',
    curbTitle: 'Visible Deliverable Anchors',
    curbMethod:
      'Translate abstract deadlines into concrete deliverable counts and 20-minute sensory sprints instead of vague calendar pressure.',
  },
};

export const SUPERPOWER_CATALOG: Record<
  SuperpowerId,
  {
    cardTitle: string;
    driverName: string;
    highlightBadge: string;
    flowKey: string;
  }
> = {
  rabbit_hole: {
    cardTitle: 'The Rabbit Hole',
    driverName: 'Hyperfocus & Monotropic Flow',
    highlightBadge: 'Deep Dive Architect',
    flowKey: 'Protect uninterrupted single-thread immersion when a special interest locks in.',
  },
  divergent_synthesis: {
    cardTitle: 'The Wild Mashup',
    driverName: 'Divergent Thinking & Wild Synthesis',
    highlightBadge: 'Pattern Alchemist',
    flowKey: 'Cross-pollinate unlikely references across Graphic Design, Fine Art, and sound.',
  },
  perceptual_attunement: {
    cardTitle: 'The Sensory Zone',
    driverName: 'Heightened Sensory & Perceptual Attunement',
    highlightBadge: 'Color & Texture Savant',
    flowKey: 'Trust sharp color, grain, and spatial sensitivity to anchor cohesive visual systems.',
  },
  pinch_urgency: {
    cardTitle: 'The Crunch / Game',
    driverName: 'PINCH Urgency & Playful Challenge',
    highlightBadge: 'Momentum Sprinter',
    flowKey: 'Turn deliverables into timed micro-games with clear finish lines.',
  },
  emotional_alchemy: {
    cardTitle: 'The Emotional Pour',
    driverName: 'Emotional Alchemy',
    highlightBadge: 'Expressive Storyteller',
    flowKey: 'Channel intense feeling straight into expressive form before over-editing.',
  },
};

export function buildNeuroCreativeProfile(
  answers: OnboardingAnswers
): NeuroCreativeProfile {
  const creative_domains =
    answers.creativeDomains.length > 0
      ? answers.creativeDomains
      : ['Graphic & Brand Design', 'Illustration & Fine Art'];

  const triggers: TriggerId[] =
    answers.triggers.length > 0
      ? answers.triggers.slice(0, 3)
      : ['novelty_dropoff', 'initiation_paralysis'];

  const stimulation_profile: StimulationProfile =
    answers.stimulationProfile ?? 'flip_flop';

  const superpowers: SuperpowerId[] =
    answers.superpowers.length > 0
      ? answers.superpowers.slice(0, 2)
      : ['divergent_synthesis', 'perceptual_attunement'];

  const collab_style: CollabStyleId[] =
    answers.collabStyle.length > 0
      ? answers.collabStyle
      : ['body_doubling', 'peer_advice'];

  return {
    creative_domains,
    triggers,
    stimulation_profile,
    superpowers,
    collab_style,
    ai_curb_rules: {
      on_stalled_project:
        stimulation_profile === 'dial_down'
          ? 'simplify_workspace_surface_one_micro_deliverable'
          : 'surface_style_consistent_moodboard_remix',
      on_blank_project: triggers.includes('initiation_paralysis')
        ? 'offer_3_low_friction_visual_starters'
        : 'extract_palette_from_first_reference',
      on_deadline_approaching: triggers.includes('time_blindness')
        ? 'break_deliverables_into_playful_micro_sprints'
        : 'celebrate_completed_milestones_and_scope_down',
    },
    calibrated: true,
    skippedCards: answers.skippedCards,
  };
}

export function getCreativeBrainSummary(profile: NeuroCreativeProfile) {
  const primarySuperpower =
    SUPERPOWER_CATALOG[profile.superpowers[0] ?? 'divergent_synthesis'];
  const secondarySuperpower = profile.superpowers[1]
    ? SUPERPOWER_CATALOG[profile.superpowers[1]]
    : null;

  const comboTitle = secondarySuperpower
    ? `${primarySuperpower.highlightBadge} + ${secondarySuperpower.highlightBadge}`
    : primarySuperpower.highlightBadge;

  const watchOuts = profile.triggers.map((triggerId) => ({
    id: triggerId,
    ...TRIGGER_CATALOG[triggerId],
  }));

  const defaultSensoryMode =
    profile.stimulation_profile === 'dial_down'
      ? ('calm' as const)
      : profile.stimulation_profile === 'dial_up'
        ? ('dial_up' as const)
        : ('balanced' as const);

  return {
    comboTitle,
    primarySuperpower,
    secondarySuperpower,
    watchOuts,
    defaultSensoryMode,
  };
}

export function computeNetworkAlignment(
  viewer: Pick<UserProfileData, 'niches' | 'talents' | 'hobbies' | 'careers'>,
  peer: Pick<PeerProfile, 'niches' | 'talents' | 'hobbies' | 'careers'>
): { sharedTags: string[]; score: number } {
  const viewerSet = new Set(
    [...viewer.niches, ...viewer.talents, ...viewer.hobbies, ...viewer.careers].map(
      (t) => t.toLowerCase().trim()
    )
  );
  const peerTags = [
    ...peer.niches,
    ...peer.talents,
    ...peer.hobbies,
    ...peer.careers,
  ];

  const sharedTags: string[] = [];
  for (const tag of peerTags) {
    if (viewerSet.has(tag.toLowerCase().trim()) && !sharedTags.includes(tag)) {
      sharedTags.push(tag);
    }
  }

  return {
    sharedTags,
    score: sharedTags.length,
  };
}

export function buildDeterministicFallbackCurbs(
  project: ProjectContainer,
  profile: NeuroCreativeProfile,
  referenceDate: Date = new Date()
) {
  const remainingDeliverables = Math.max(
    0,
    project.goals.deliverableTarget - project.goals.deliverablesCompleted
  );

  const deadlineDate = new Date(project.goals.deadline);
  const msDiff = deadlineDate.getTime() - referenceDate.getTime();
  const daysRemaining = Number.isNaN(msDiff)
    ? null
    : Math.max(0, Math.ceil(msDiff / (1000 * 60 * 60 * 24)));

  const progressRatio =
    project.goals.deliverableTarget > 0
      ? Math.min(
          1,
          project.goals.deliverablesCompleted / project.goals.deliverableTarget
        )
      : 0;

  const isNearCliff = progressRatio >= 0.65 && progressRatio < 1;

  let paceSummary = 'Open exploration pace';
  if (daysRemaining !== null) {
    paceSummary =
      daysRemaining === 0
        ? 'Target window is today — pick one gentle closing move'
        : `${daysRemaining} day${daysRemaining === 1 ? '' : 's'} left · ${remainingDeliverables} deliverable${remainingDeliverables === 1 ? '' : 's'} remaining`;
  }

  const stimulationCue =
    profile.stimulation_profile === 'dial_down'
      ? 'Switch to Calm view, hide other open sparks, and complete 1 concrete milestone without judging polish.'
      : profile.stimulation_profile === 'dial_up'
        ? isNearCliff
          ? 'You are in the 70% zone—run a fresh AI Moodboard remix locked to your palette to spark a playful sprint.'
          : 'Launch a 15-minute visual sprint: drop two contrasting textures onto your canvas and test them side by side.'
        : isNearCliff
          ? 'Flip-Flop check: if restless, generate a moodboard spark; if scattered, toggle Calm mode and finish 1 milestone.'
          : 'Alternate 20 minutes of messy ideation with 5 minutes of palette cleanup to keep momentum warm.';

  return {
    remainingDeliverables,
    daysRemaining,
    progressRatio,
    isNearCliff,
    paceSummary,
    stimulationCue,
  };
}

export function validateProjectGoal(
  deadline: string,
  deliverableTarget: number
): { valid: boolean; error?: string } {
  if (!deadline || !deadline.trim()) {
    return { valid: false, error: 'Choose a target date to anchor your timeline.' };
  }
  const parsed = new Date(deadline);
  if (Number.isNaN(parsed.getTime())) {
    return { valid: false, error: 'Please enter a valid target date.' };
  }
  if (!Number.isInteger(deliverableTarget) || deliverableTarget < 1 || deliverableTarget > 50) {
    return {
      valid: false,
      error: 'Deliverable count must be a whole number between 1 and 50.',
    };
  }
  return { valid: true };
}

export function seedTaxonomyFromDomains(
  existingTalents: string[],
  selectedDomains: string[]
): string[] {
  const merged = [...existingTalents];
  for (const domain of selectedDomains) {
    if (!merged.some((t) => t.toLowerCase() === domain.toLowerCase())) {
      merged.push(domain);
    }
  }
  return merged;
}

export interface PresentationSlide {
  id: string;
  label: string;
  title: string;
  body: string;
  imageUrl?: string;
  palette?: string[];
  bullets?: string[];
}

export function buildPresentationSlides(
  project: ProjectContainer
): PresentationSlide[] {
  const completedMilestones = project.goals.milestones.filter((m) => m.done);
  return [
    {
      id: 'overview',
      label: '01 · Overview',
      title: project.title,
      body: project.presentationSummary,
      imageUrl: project.coverImage,
    },
    {
      id: 'visual-dna',
      label: '02 · Visual System',
      title: 'Style, Mood & Color Language',
      body: `${project.visualDna.style}. ${project.visualDna.mood}. Texture & materiality: ${project.visualDna.textureNotes}.`,
      palette: project.visualDna.palette,
    },
    {
      id: 'process',
      label: '03 · Process & Drafts',
      title: `${project.drafts.length} Studio Artifacts & Studies`,
      body: 'Curated snapshots from the creative notebook showing how initial sparks evolved into expressive form.',
      bullets: project.drafts.map((d) => `${d.title} — ${d.notes}`),
      imageUrl: project.drafts.find((d) => d.imageUrl)?.imageUrl,
    },
    {
      id: 'outcome',
      label: '04 · Execution & Deliverables',
      title: `${project.goals.deliverablesCompleted} of ${project.goals.deliverableTarget} Deliverables Realized`,
      body: `Domain: ${project.domain} · ${project.subdomain}. Status: ${project.status}.`,
      bullets:
        completedMilestones.length > 0
          ? completedMilestones.map((m) => m.label)
          : project.goals.milestones.map((m) => m.label),
    },
  ];
}

