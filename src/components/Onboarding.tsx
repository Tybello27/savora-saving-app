"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/lib/store";

const slides = [
  {
    img: "/illustrations/hero.png",
    title: "Savora",
    big: true,
    subtitle: "Your journey to consistent saving.",
  },
  {
    img: "/illustrations/challenges.png",
    title: "Discover Challenges.",
    subtitle: "52-Week, Daily, Weekly, Monthly and more.",
  },
  {
    img: "/illustrations/hero.png",
    title: "Save. Grow. Celebrate.",
    subtitle: "Build streaks, earn badges, and reach every goal.",
  },
];

export default function Onboarding() {
  const { setOnboarded } = useApp();
  const [i, setI] = useState(0);
  const last = i === slides.length - 1;

  const next = () => {
    if (last) setOnboarded(true);
    else setI((v) => v + 1);
  };

  const s = slides[i];

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col px-6 pb-10 pt-10">
      <div className="flex justify-end">
        {!last && (
          <button onClick={() => setOnboarded(true)} className="text-sm font-semibold text-soft">
            Skip
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col items-center"
          >
            <div className="relative mb-8 h-72 w-72 animate-floaty">
              <div className="absolute inset-0 rounded-full brand-gradient-soft blur-2xl" />
              <Image
                src={s.img}
                alt={s.title}
                fill
                priority
                className="relative object-contain drop-shadow-xl"
              />
            </div>
            <h1 className={`font-extrabold tracking-tight ${s.big ? "text-5xl text-gradient" : "text-3xl"}`}>
              {s.title}
            </h1>
            <p className="mt-3 max-w-xs text-[15px] text-soft">{s.subtitle}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mb-6 flex justify-center gap-2">
        {slides.map((_, idx) => (
          <span
            key={idx}
            className={`h-2 rounded-full transition-all ${idx === i ? "w-6 brand-gradient" : "w-2 bg-emerald-500/25"}`}
          />
        ))}
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={next}
        className="w-full rounded-full brand-gradient py-4 text-center text-[15px] font-bold text-white shadow-lg shadow-emerald-600/25"
      >
        {last ? "Get Started" : "Continue"}
      </motion.button>
    </div>
  );
}
