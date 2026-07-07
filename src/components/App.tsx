"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/lib/store";
import { NavProvider, useNav } from "@/lib/nav";
import Onboarding from "@/components/Onboarding";
import BottomNav from "@/components/BottomNav";
import AddDeposit from "@/components/AddDeposit";
import Notifications from "@/components/Notifications";
import GlobalSearch from "@/components/GlobalSearch";
import InstallPrompt from "@/components/InstallPrompt";
import Dashboard from "@/components/screens/Dashboard";
import Challenges from "@/components/screens/Challenges";
import ChallengeDetail from "@/components/screens/ChallengeDetail";
import CreateChallenge from "@/components/screens/CreateChallenge";
import Statistics from "@/components/screens/Statistics";
import Profile from "@/components/screens/Profile";
import CalendarScreen from "@/components/screens/CalendarScreen";
import Timeline from "@/components/screens/Timeline";

function Splash() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl brand-gradient text-4xl text-white shadow-xl animate-floaty">
        💰
      </div>
      <p className="text-2xl font-extrabold text-gradient">Savora</p>
      <p className="text-sm text-soft">Your journey to consistent saving.</p>
    </div>
  );
}

function Screens() {
  const { view } = useNav();
  const render = () => {
    switch (view) {
      case "home":
        return <Dashboard />;
      case "challenges":
        return <Challenges />;
      case "detail":
        return <ChallengeDetail />;
      case "create":
        return <CreateChallenge />;
      case "stats":
        return <Statistics />;
      case "profile":
        return <Profile />;
      case "calendar":
        return <CalendarScreen />;
      case "timeline":
        return <Timeline />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={view}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.28 }}
      >
        {render()}
      </motion.div>
    </AnimatePresence>
  );
}

function Inner() {
  const { ready, data } = useApp();

  if (!ready) return <Splash />;
  if (!data.onboarded) return <Onboarding />;

  return (
    <div className="mx-auto min-h-[100dvh] max-w-md px-5 pb-32 pt-2">
      <Screens />
      <BottomNav />
      <AddDeposit />
      <Notifications />
      <GlobalSearch />
      <InstallPrompt />
    </div>
  );
}

export default function App() {
  return (
    <NavProvider>
      <Inner />
    </NavProvider>
  );
}
