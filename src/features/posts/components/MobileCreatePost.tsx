"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Image from "next/image";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import CreatePost from "./CreatePost";

const SIZE = 56;
const EDGE = 16;
const TOP_LIMIT = 72;
const BOTTOM_LIMIT = 16;
const DRAG_THRESHOLD = 6;

const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);

type Point = { x: number; y: number };

type Gesture = {
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  moved: boolean;
};

function MobileCreatePost() {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<"left" | "right">("right");
  const [restY, setReatY] = useState<number | null>(null); //null = default bottom
  const [dragPos, setDragPos] = useState<Point | null>(null);

  const gesture = useRef<Gesture | null>(null);
  const lastDragEnd = useRef(0);

  const pointForm = (e: PointerEvent<HTMLButtonElement>): Point | null => {
    const g = gesture.current;
    if (!g) return null;

    return {
      x: clamp(g.originX + e.clientX - g.startX, 0, window.innerWidth - SIZE),
      y: clamp(
        g.originY + e.clientY - g.startY,
        TOP_LIMIT,
        window.innerHeight - SIZE - BOTTOM_LIMIT,
      ),
    };
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();

    e.currentTarget.setPointerCapture(e.pointerId);

    gesture.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
      moved: false,
    };
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const g = gesture.current;

    if (!g) return;

    if (
      !g.moved &&
      Math.hypot(e.clientX - g.startX, e.clientY - g.startY) < DRAG_THRESHOLD
    ) {
      return;
    }
    g.moved = true;

    setDragPos(pointForm(e));
  };

  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    const p = pointForm(e);
    const g = gesture.current;
    gesture.current = null;

    if (!g?.moved || !p) return;

    lastDragEnd.current = performance.now();
    setSide(p.x + SIZE / 2 < window.innerWidth / 2 ? "left" : "right");
    setReatY(p.y);
    setDragPos(null);
  };

  const onPointerCancle = () => {
    gesture.current = null;
    setDragPos(null);
  };

  const onClick = () => {
    if (performance.now() - lastDragEnd.current < 300) return;
    setOpen(true);
  };

  const style: CSSProperties = dragPos
    ? { left: dragPos.x, top: dragPos.y }
    : {
        ...(side === "left" ? { left: EDGE } : { right: EDGE }),
        ...(restY !== null
          ? { top: `min(${restY}px, calc(100dvh - ${SIZE + BOTTOM_LIMIT}px))` }
          : { bottom: "calc(1rem + env(safe-area-inset-bottom))" }),
      };
  return (
    <>
      <Button
        type="button"
        variant={"ghost"}
        aria-label="Create post"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancle}
        onClick={onClick}
        style={style}
        size="icon"
        className="fixed z-40 size-14 flex touch-none select-none items-center justify-center rounded-full"
      >
        <Image src={"/add-circle.svg"} alt="" width={100} height={100} className="brightness-0 dark:invert" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[calc(100%-2rem)] sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="sr-only">Create post</DialogTitle>
          </DialogHeader>
          <CreatePost onPosted={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}

export default MobileCreatePost;
