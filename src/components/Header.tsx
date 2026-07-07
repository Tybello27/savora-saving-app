"use client";

import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { useNav } from "@/lib/nav";
import type { View } from "@/lib/nav";

export default function Header({
  title,
  back,
  right,
}: {
  title: string;
  back?: View | (() => void);
  right?: ReactNode;
}) {
  const { go } = useNav();
  return (
    <div className="sticky top-0 z-30 -mx-5 mb-2 flex items-center justify-between gap-3 px-5 py-3 glass">
      <div className="flex items-center gap-2">
        {back && (
          <button
            onClick={() => (typeof back === "function" ? back() : go(back))}
            className="flex h-9 w-9 items-center justify-center rounded-full card-flat active:scale-95 transition"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        <h1 className="text-lg font-bold tracking-tight">{title}</h1>
      </div>
      {right}
    </div>
  );
}
