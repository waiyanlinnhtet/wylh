
"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

export const ThemeSwitcherButton = () => {
  const { theme, setTheme } = useTheme();

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );


  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <Button
        type="button"
        variant={"ghost"}
        disabled
        aria-label="Loading theme switcher"
        className="group relative inline-flex items-center gap-2 overflow-hidden rounded-md px-2 py-1 font-medium tracking-tight text-neutral-600"
      >
        <span className="relative size-6 scale-75 rounded-full" />
        <span className="relative h-6 w-12" />
      </Button>
    );
  }

  return (
    
<Button
  className="group relative inline-flex items-center overflow-hidden rounded-2xl px-1 py-1 font-medium text-neutral-600 tracking-tight hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-700"
  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
  type="button"
  variant={"ghost"}
  aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
>
  <span className="relative size-6 scale-75 rounded-full bg-linear-to-tr">
    <span
      className={cn(
        "absolute top-0 left-0 z-10 h-full w-full transform-gpu rounded-full bg-linear-to-tr from-indigo-400 to-sky-200 transition-colors duration-500",
        theme === "dark" ? "scale-100" : "scale-90",
      )}
    />

    <span
      className={cn(
        "absolute top-0 left-0 z-10 h-full w-full transform-gpu rounded-full bg-linear-to-tr from-rose-400 to-amber-300 transition-colors duration-500 dark:from-rose-600 dark:to-amber-600",
        theme === "light" ? "opacity-100" : "opacity-0",
      )}
    />

    <span
      className={cn(
        "absolute top-0 right-0 z-20 size-4 origin-top-right transform-gpu rounded-full bg-white transition-transform duration-500 group-hover:bg-neutral-100 dark:bg-neutral-950 dark:group-hover:bg-neutral-700",
        theme === "dark" ? "scale-100" : "scale-0",
      )}
    />
  </span>
</Button>

  );
};

export default ThemeSwitcherButton;
