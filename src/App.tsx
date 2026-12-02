import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { OnboardingFlow } from './components/OnboardingFlow';
import { AppShell } from './components/AppShell';
import { WeeklyCheckInModal } from './components/WeeklyCheckInModal';
import { ToastBanner } from './components/ToastBanner';
import { BodiCelebrationOverlay } from './components/BodiCelebrationOverlay';
import { BodiCursor } from './components/BodiCursor';
import { HomeView } from './views/HomeView';
import { RoutineView } from './views/RoutineView';
import { ProgressView } from './views/ProgressView';
import { ProductGuideView } from './views/ProductGuideView';
import { ProfileView } from './views/ProfileView';

const CompanionAppContent: React.FC = () => {
  const { state, activeTab } = useApp();

  if (!state.hasCompletedOnboarding) {
    return (
      <>
        <BodiCursor />
        <OnboardingFlow />
        <ToastBanner />
      </>
    );
  }

  return (
    <>
      <BodiCursor />
      <AppShell>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'home' && <HomeView />}
            {activeTab === 'routine' && <RoutineView />}
            {activeTab === 'progress' && <ProgressView />}
            {activeTab === 'guide' && <ProductGuideView />}
            {activeTab === 'profile' && <ProfileView />}
          </motion.div>
        </AnimatePresence>
      </AppShell>
      <WeeklyCheckInModal />
      <BodiCelebrationOverlay />
      <ToastBanner />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <CompanionAppContent />
    </AppProvider>
  );
}
