import { useState } from 'react';
import { AppShell } from './components/AppShell';
import { DashboardSurface } from './components/DashboardSurface';
import { HomeSurface } from './components/HomeSurface';
import { NewSparkModal } from './components/NewSparkModal';
import { OnboardingSurface } from './components/OnboardingSurface';
import { ProfileSurface } from './components/ProfileSurface';
import { useAdhdesStore } from './hooks/useAdhdesStore';

export default function App() {
  const {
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
  } = useAdhdesStore();

  const [newSparkOpen, setNewSparkOpen] = useState(false);

  return (
    <AppShell
      activeSurface={state.activeSurface}
      sensoryMode={state.sensoryMode}
      onSelectSurface={setActiveSurface}
      onToggleCalm={toggleCalmMode}
      onOpenNewSpark={() => setNewSparkOpen(true)}
    >
      {state.activeSurface === 'onboarding' ? (
        <OnboardingSurface
          initialName={state.user.name}
          initialHandle={state.user.handle}
          existingProfile={state.user.neuroProfile}
          onComplete={completeOnboarding}
          onSkipToDemo={(dest) => setActiveSurface(dest)}
        />
      ) : null}

      {state.activeSurface === 'home' ? (
        <HomeSurface
          posts={state.posts}
          userId={state.user.id}
          userName={state.user.name}
          projects={state.projects}
          peers={state.peers}
          onToggleHype={togglePostHype}
          onTogglePeerFollow={togglePeerFollow}
          onAddPost={addCommunityPost}
          onAddReply={addCommunityReply}
          onOpenDashboard={() => setActiveSurface('dashboard')}
        />
      ) : null}

      {state.activeSurface === 'profile' ? (
        <ProfileSurface
          user={state.user}
          peers={state.peers}
          projects={state.projects}
          onOpenDashboard={() => setActiveSurface('dashboard')}
          onOpenCalibration={() => setActiveSurface('onboarding')}
          onSelectProject={selectProject}
          onUpdateTaxonomy={updateTaxonomy}
          onTogglePeerFollow={togglePeerFollow}
          onAddHighlight={addHighlight}
          onToggleProjectPublished={toggleProjectPublished}
          onInviteCollaborator={inviteCollaborator}
        />
      ) : null}

      {state.activeSurface === 'dashboard' ? (
        <DashboardSurface
          user={state.user}
          peers={state.peers}
          projects={state.projects}
          selectedProjectId={state.selectedProjectId}
          sensoryMode={state.sensoryMode}
          onSelectProject={selectProject}
          onSetSensoryMode={setSensoryMode}
          onOpenNewSpark={() => setNewSparkOpen(true)}
          onUpdateProject={updateProject}
          onAddDraft={addDraftToProject}
          onUpdateVisualDna={updateProjectVisualDna}
          onAddMoodboard={addMoodboardToProject}
          onAddCoachingTips={addCoachingTipsToProject}
          onInviteCollaborator={inviteCollaborator}
        />
      ) : null}

      <NewSparkModal
        open={newSparkOpen}
        onClose={() => setNewSparkOpen(false)}
        onCreate={createProjectSpark}
      />
    </AppShell>
  );
}
