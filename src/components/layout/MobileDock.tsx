"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import CreatePost from "@/features/posts/components/CreatePost";

type DockItem =
  | { kind: "link"; label: string; href: string; icon: string; size?: number }
  | { kind: "action"; label: string; icon: string; size?: number };

export default function MobileDock({ username }: { username: string }) {
  const pathname = usePathname();
  const [createOpen, setCreateOpen] = useState(false);

  const items: DockItem[] = [
    { kind: "link", label: "Home", href: "/", icon: "/home.svg" },
    { kind: "link", label: "Followers", href: "/follows", icon: "/users-group.svg" },
    { kind: "action", label: "New post", icon: "/add-circle.svg", size: 30 },
    { kind: "link", label: "Notifications", href: "/notifications", icon: "/bell.svg" },
    { kind: "link", label: "Profile", href: `/profile/${username}`, icon: "/user.svg" },
  ];

  const tileClass =
    "grid size-10 place-items-center rounded-xl transition-transform duration-200 active:scale-95";

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 md:hidden">
        <div className="relative max-w-full">
          <div className="absolute inset-0 rounded-2xl border border-gray-200/60 bg-[#80B0EC] shadow-lg backdrop-blur-xl dark:border-gray-600/60 dark:bg-gray-700" />

          <div className="relative flex items-end gap-3 rounded-3xl px-3 py-1">
            {items.map((item) => {
              const icon = (
                <Image
                  src={item.icon}
                  alt=""
                  width={item.size ?? 24}
                  height={item.size ?? 24}
                />
              );

              if (item.kind === "action") {
                return (
                  <button
                    key={item.label}
                    type="button"
                    aria-label={item.label}
                    onClick={() => setCreateOpen(true)}
                    className="relative z-10 flex flex-col items-center p-2"
                  >
                    <div className={cn(tileClass, "bg-transparent")}>{icon}</div>
                  </button>
                );
              }

              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  className="relative z-10 flex flex-col items-center p-2"
                >
                  <div
                    className={cn(
                      tileClass,
                      active
                        ? "bg-slate-200 dark:bg-[#80B0EC]"
                        : "bg-transparent shadow-inner",
                    )}
                  >
                    {icon}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="w-[calc(100%-2rem)] sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="sr-only">Create post</DialogTitle>
          </DialogHeader>
          <CreatePost onPosted={() => setCreateOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}