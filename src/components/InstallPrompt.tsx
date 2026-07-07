"use client";

import { useEffect, useState } from "react";
import { Download, X, Share } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallPrompt() {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [showIOS, setShowIOS] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("savora.install.dismissed") === "1") {
      setDismissed(true);
    }

    const onBIP = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", onBIP);

    // iOS detection
    const ua = window.navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/.test(ua);
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // @ts-expect-error iOS-only
      window.navigator.standalone === true;
    if (isIOS && !isStandalone) setShowIOS(true);

    return () => window.removeEventListener("beforeinstallprompt", onBIP);
  }, []);

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
  };

  const close = () => {
    setDismissed(true);
    localStorage.setItem("savora.install.dismissed", "1");
  };

  if (dismissed) return null;

  // Native install button (Android/Desktop Chrome)
  if (deferred) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          className="fixed inset-x-0 bottom-24 z-40 mx-auto flex max-w-md items-center gap-3 px-4"
        >
          <div className="glass flex w-full items-center gap-3 rounded-2xl p-3 shadow-xl">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl brand-gradient text-white">
              <Download className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-bold">Install Savora</p>
              <p className="text-[11px] text-soft">Add to your home screen for the full app experience.</p>
            </div>
            <button onClick={install} className="rounded-full brand-gradient px-4 py-2 text-xs font-bold text-white">
              Install
            </button>
            <button onClick={close} className="text-soft">
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // iOS instruction banner
  if (showIOS) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          className="fixed inset-x-0 bottom-24 z-40 mx-auto flex max-w-md px-4"
        >
          <div className="glass flex w-full items-center gap-3 rounded-2xl p-3 shadow-xl">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl brand-gradient text-white">
              <Share className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-bold">Add to Home Screen</p>
              <p className="text-[11px] text-soft">
                Tap the Share icon, then “Add to Home Screen” to install Savora.
              </p>
            </div>
            <button onClick={close} className="text-soft">
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  return null;
}
