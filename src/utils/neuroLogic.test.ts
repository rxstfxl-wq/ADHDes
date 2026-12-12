import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDeterministicFallbackCurbs,
  buildNeuroCreativeProfile,
  buildPresentationSlides,
  computeNetworkAlignment,
  getCreativeBrainSummary,
  seedTaxonomyFromDomains,
  validateProjectGoal,
} from './neuroLogic';
import type { ProjectContainer } from '../types/adhdes';

test('buildNeuroCreativeProfile maps onboarding selections and curb rules', () => {
  const profile = buildNeuroCreativeProfile({
    displayName: 'Mira Lin',
    handle: '@miralin',
    creativeDomains: ['Graphic & Brand Design', 'Music & Sound'],
    triggers: ['novelty_dropoff', 'time_blindness'],
    stimulationProfile: 'dial_up',
    superpowers: ['divergent_synthesis', 'pinch_urgency'],
    collabStyle: ['body_doubling'],
    skippedCards: [5],
  });

  assert.deepEqual(profile.creative_domains, ['Graphic & Brand Design', 'Music & Sound']);
  assert.equal(profile.stimulation_profile, 'dial_up');
  assert.equal(
    profile.ai_curb_rules.on_stalled_project,
    'surface_style_consistent_moodboard_remix'
  );
  assert.equal(
    profile.ai_curb_rules.on_deadline_approaching,
    'break_deliverables_into_playful_micro_sprints'
  );
  assert.deepEqual(profile.skippedCards, [5]);
});

test('getCreativeBrainSummary recommends calm mode for dial_down profile', () => {
  const profile = buildNeuroCreativeProfile({
    displayName: 'Sol',
    handle: '@sol',
    creativeDomains: ['Illustration & Fine Art'],
    triggers: ['rsd_perfectionism'],
    stimulationProfile: 'dial_down',
    superpowers: ['perceptual_attunement'],
    collabStyle: ['quiet_lurking'],
    skippedCards: [],
  });

  const summary = getCreativeBrainSummary(profile);
  assert.equal(summary.defaultSensoryMode, 'calm');
  assert.equal(summary.comboTitle, 'Color & Texture Savant');
  assert.equal(summary.watchOuts.length, 1);
  assert.equal(summary.watchOuts[0].curbTitle, 'Warm Milestone Framing');
});

test('computeNetworkAlignment finds shared niches, talents, hobbies, and careers', () => {
  const alignment = computeNetworkAlignment(
    {
      niches: ['Risograph Zines', 'Botanical Gouache'],
      talents: ['Color Systems', 'Editorial Layout'],
      hobbies: ['Ceramic Glazing'],
      careers: ['Brand Designer'],
    },
    {
      niches: ['Risograph Zines', 'Kinetic Type'],
      talents: ['Color Systems'],
      hobbies: ['Field Recording'],
      careers: ['Visual Artist'],
    }
  );

  assert.equal(alignment.score, 2);
  assert.deepEqual(alignment.sharedTags, ['Risograph Zines', 'Color Systems']);
});

test('buildDeterministicFallbackCurbs detects 70% dopamine cliff and formats remaining deliverables', () => {
  const profile = buildNeuroCreativeProfile({
    displayName: 'Mira',
    handle: '@mira',
    creativeDomains: ['Graphic & Brand Design'],
    triggers: ['novelty_dropoff'],
    stimulationProfile: 'dial_up',
    superpowers: ['divergent_synthesis'],
    collabStyle: ['peer_advice'],
    skippedCards: [],
  });

  const project: ProjectContainer = {
    id: 'p1',
    title: 'Forma Zine',
    domain: 'Design',
    subdomain: 'Editorial & Print',
    status: 'active',
    publishedToProfile: false,
    presentationSummary: 'Ceramic studio zine.',
    visualDna: {
      style: 'Risograph tactile geometry',
      mood: 'Warm studio craft',
      palette: ['#1E3A8A', '#C26D4A', '#F4EFE6', '#18181B', '#6B8269'],
      textureNotes: 'Uncoated cotton paper',
    },
    drafts: [],
    moodboards: [],
    goals: {
      deadline: '2026-12-20',
      deliverableTarget: 10,
      deliverablesCompleted: 7,
      milestones: [],
    },
    coachingTips: [],
    collaboratorIds: [],
    updatedAt: '2026-12-12T10:00:00Z',
  };

  const result = buildDeterministicFallbackCurbs(
    project,
    profile,
    new Date('2026-12-12T00:00:00Z')
  );

  assert.equal(result.remainingDeliverables, 3);
  assert.equal(result.daysRemaining, 8);
  assert.equal(result.isNearCliff, true);
  assert.match(result.stimulationCue, /70% zone/i);
});

test('validateProjectGoal rejects empty deadline or out-of-range deliverables', () => {
  assert.equal(validateProjectGoal('', 4).valid, false);
  assert.equal(validateProjectGoal('2026-12-25', 0).valid, false);
  assert.equal(validateProjectGoal('2026-12-25', 55).valid, false);
  assert.equal(validateProjectGoal('2026-12-25', 6).valid, true);
});

test('seedTaxonomyFromDomains merges onboarding domains without duplicates', () => {
  const seeded = seedTaxonomyFromDomains(
    ['Color Systems', 'Ceramics & Tactile Craft'],
    ['Ceramics & Tactile Craft', 'Illustration & Fine Art']
  );
  assert.deepEqual(seeded, [
    'Color Systems',
    'Ceramics & Tactile Craft',
    'Illustration & Fine Art',
  ]);
});

test('buildPresentationSlides generates 4 structured presentation slides for public view', () => {
  const project: ProjectContainer = {
    id: 'p2',
    title: 'Stoneware Vessels',
    domain: 'Craft',
    subdomain: 'Ceramics',
    status: 'finished',
    publishedToProfile: true,
    presentationSummary: 'Wheel-thrown vessels with iron oxide glazes.',
    visualDna: {
      style: 'Organic stoneware',
      mood: 'Warm earth',
      palette: ['#B96B49', '#EDE5D7'],
      textureNotes: 'Raw grog clay',
    },
    drafts: [
      {
        id: 'd1',
        title: 'Glaze test 1',
        kind: 'draft',
        notes: 'Matte terracotta coat',
        addedAt: '2026-12-12',
      },
    ],
    moodboards: [],
    goals: {
      deadline: '2026-12-20',
      deliverableTarget: 4,
      deliverablesCompleted: 4,
      milestones: [{ id: 'm1', label: 'Fire kiln batch', done: true }],
    },
    coachingTips: [],
    collaboratorIds: [],
    updatedAt: '2026-12-12T10:00:00Z',
  };

  const slides = buildPresentationSlides(project);
  assert.equal(slides.length, 4);
  assert.equal(slides[0].title, 'Stoneware Vessels');
  assert.deepEqual(slides[1].palette, ['#B96B49', '#EDE5D7']);
  assert.equal(slides[3].bullets?.[0], 'Fire kiln batch');
});

