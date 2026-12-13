"use client";

import { motion, useDragControls, useMotionValue, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import {
  useCallback, useEffect, useLayoutEffect, useRef, useState,
  type KeyboardEvent, type PointerEvent, type ReactNode,
} from "react";

type Point = { x: number; y: number };
type Placement = Point & { width?: number; height?: number };
type Placements = Record<string, Placement>;
type Size = { width: number; height: number };

// Width, height and offset from the centre of the board, in CSS pixels.
const cardPositions = {
  nav: { width: 280, height: 434, x: -356, y: -97 },
  art: { width: 360, height: 200, x: 0, y: -304 },
  about: { width: 360, height: 288, x: 0, y: -24 },
  writing: { width: 266, height: 160, x: -397, y: 224 },
  social: { width: 162, height: 46, x: 99, y: 167 },
  recommendation: { width: 266, height: 160, x: -107, y: 332 },
  clock: { width: 232, height: 132, x: 332, y: -182 },
  calendar: { width: 350, height: 286, x: 391, y: 63 },
  music: { width: 293, height: 66, x: 242, y: 275 },
  like: { width: 54, height: 54, x: 123, y: 359 },
  hat: { width: 54, height: 54, x: 201, y: 359 },
  beian: { width: 184, height: 34, x: -90, y: 167 },
  timeline: { width: 266, height: 76, x: -397, y: 366 },
} as const;
type WidgetId = keyof typeof cardPositions;
// A smaller board keeps drag coordinates in CSS pixels on laptop displays.
const compactPositions: Record<WidgetId, Point & Size> = {
  nav: { width: 264, height: 370, x: -351, y: -107 },
  art: { width: 342, height: 176, x: -20, y: -252 },
  about: { width: 342, height: 220, x: -20, y: -30 },
  writing: { width: 264, height: 144, x: -351, y: 170 },
  social: { width: 162, height: 46, x: 70, y: 123 },
  recommendation: { width: 248, height: 156, x: -65, y: 254 },
  clock: { width: 232, height: 120, x: 291, y: -186 },
  calendar: { width: 310, height: 286, x: 330, y: 41 },
  music: { width: 293, height: 66, x: 238, y: 241 },
  like: { width: 54, height: 54, x: 424, y: 241 },
  hat: { width: 54, height: 54, x: 122, y: 318 },
  beian: { width: 200, height: 34, x: 268, y: 318 },
  timeline: { width: 264, height: 76, x: -351, y: 302 },
};
const ids = Object.keys(cardPositions);
const desktopQuery = "(min-width: 1025px) and (pointer: fine)";
const storageKey = "research-home.desktop-layout.v2";
const legacyKey = "research-home.desktop-layout.v1";
const origin: Placement = { x: 0, y: 0 };

function loadPlacements(): Placements {
  try {
    const raw = window.localStorage.getItem(storageKey) ?? window.localStorage.getItem(legacyKey);
    const data = JSON.parse(raw ?? "{}");
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    return Object.fromEntries(ids.flatMap(id => {
      const value = data[id];
      if (!value || !Number.isFinite(value.x) || !Number.isFinite(value.y)) return [];
      const position: Placement = { x: value.x, y: value.y };
      if (Number.isFinite(value.width) && value.width > 0) position.width = value.width;
      if (Number.isFinite(value.height) && value.height > 0) position.height = value.height;
      return [[id, position]];
    }));
  } catch {
    return {};
  }
}

export function useDesktopLayout() {
  const boardRef = useRef<HTMLDivElement>(null);
  const [canEdit, setCanEdit] = useState(false);
  const [saved, setSaved] = useState<Placements>({});
  const [draft, setDraft] = useState<Placements | null>(null);
  const [boardSize, setBoardSize] = useState<Size | null>(null);
  const placements = draft ?? saved;
  const editing = draft !== null;

  useEffect(() => {
    const desktop = window.matchMedia(desktopQuery);
    const board = boardRef.current;
    if (!board) return;

    function syncDesktop() {
      setCanEdit(desktop.matches);
      if (!desktop.matches) setDraft(null);
    }
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBoardSize(previous => previous?.width === width && previous?.height === height
        ? previous : { width, height });
    });
    syncDesktop();
    setSaved(loadPlacements());
    observer.observe(board);
    desktop.addEventListener("change", syncDesktop);
    return () => {
      observer.disconnect();
      desktop.removeEventListener("change", syncDesktop);
    };
  }, []);

  function beginEdit() {
    if (!canEdit) return;
    setDraft(saved);
  }

  function saveLayout() {
    if (draft === null) return;
    setSaved(draft);
    setDraft(null);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(draft));
      toast.success("布局已保存");
    } catch {
      toast.error("布局已应用，浏览器未允许保存");
    }
  }

  function cancelEdit() {
    setDraft(null);
  }

  const place = useCallback((id: string, placement: Placement) => {
    setDraft(current => current === null ? null : { ...current, [id]: placement });
  }, []);

  return {
    boardRef, boardSize, canEdit, editing, placements, place,
    beginEdit, saveLayout, cancelEdit, resetLayout: () => setDraft({}),
  };
}

type DesktopLayout = ReturnType<typeof useDesktopLayout>;
function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function confine(board: HTMLDivElement, widget: HTMLDivElement, offset: Point): Point {
  const boundary = board.getBoundingClientRect();
  const box = widget.getBoundingClientRect();
  const transform = getComputedStyle(widget).transform;
  const matrix = new DOMMatrixReadOnly(transform === "none" ? undefined : transform);
  const defaultLeft = box.left - matrix.m41;
  const defaultTop = box.top - matrix.m42;
  return {
    x: clamp(offset.x, boundary.left - defaultLeft, Math.max(boundary.left, boundary.right - box.width) - defaultLeft),
    y: clamp(offset.y, boundary.top - defaultTop, Math.max(boundary.top, boundary.bottom - box.height) - defaultTop),
  };
}

const direction: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
};

export function DesktopWidget({ id, className, label, children, layout }: {
  id: WidgetId; className: string; label: string; children: ReactNode; layout: DesktopLayout;
}) {
  const { boardRef, boardSize, canEdit, editing, place, placements } = layout;
  const ref = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();
  const resizeStart = useRef<{ point: Point; size: Size; pointerId: number } | null>(null);
  const [operating, setOperating] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [entered, setEntered] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const reduced = useReducedMotion();
  // The player has a dedicated round control. Keep its progress track stationary.
  const animateCard = canEdit && !editing && !operating && id !== "music";
  const showHover = hovered && animateCard;
  const target = placements[id] ?? origin;
  const width = canEdit && boardSize && target.width ? Math.min(target.width, boardSize.width) : undefined;
  const height = canEdit && boardSize && target.height ? Math.min(target.height, boardSize.height) : undefined;
  const defaults = boardSize && (boardSize.width < 1132 || boardSize.height < 862)
    ? compactPositions[id] : cardPositions[id];
  const delay = entered || reduced || editing ? 0 : .3 + ids.indexOf(id) * .1;
  const style = {
    x, y, width, height,
    "--card-x": `${defaults.x}px`, "--card-y": `${defaults.y}px`,
    "--card-width": `${defaults.width}px`, "--card-height": `${defaults.height}px`,
  };

  useLayoutEffect(() => {
    if (editing) return;
    dragControls.cancel();
    resizeStart.current = null;
    setOperating(false);
  }, [dragControls, editing]);

  useLayoutEffect(() => {
    if (!canEdit) {
      x.jump(0);
      y.jump(0);
      return;
    }
    const board = boardRef.current;
    const widget = ref.current;
    if (!board || !widget || operating) return;
    const offset = confine(board, widget, target);
    x.jump(offset.x);
    y.jump(offset.y);
  }, [boardRef, boardSize, canEdit, operating, target, x, y]);

  function commitOffset(offset: Point) {
    if (!boardRef.current || !ref.current) return;
    const confined = confine(boardRef.current, ref.current, offset);
    x.jump(confined.x);
    y.jump(confined.y);
    place(id, { ...target, ...confined });
  }

  function commitSize(size: Size) {
    if (!boardRef.current || !ref.current) return;
    const board = boardRef.current.getBoundingClientRect();
    const box = ref.current.getBoundingClientRect();
    const maxWidth = Math.max(1, board.right - box.left);
    const maxHeight = Math.max(1, board.bottom - box.top);
    place(id, {
      x: x.get(), y: y.get(),
      width: clamp(size.width, Math.min(144, defaults.width, maxWidth), maxWidth),
      height: clamp(size.height, Math.min(62, defaults.height, maxHeight), maxHeight),
    });
  }

  function startResize(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    resizeStart.current = {
      point: { x: event.clientX, y: event.clientY },
      size: { width: box.width, height: box.height },
      pointerId: event.pointerId,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setOperating(true);
  }

  function resize(event: PointerEvent<HTMLButtonElement>) {
    const initial = resizeStart.current;
    if (!initial || initial.pointerId !== event.pointerId) return;
    commitSize({
      width: initial.size.width + event.clientX - initial.point.x,
      height: initial.size.height + event.clientY - initial.point.y,
    });
  }

  function endResize() {
    if (!resizeStart.current) return;
    resizeStart.current = null;
    setOperating(false);
  }

  function nudge(event: KeyboardEvent<HTMLButtonElement>, resizing = false) {
    if (!Object.hasOwn(direction, event.key)) return;
    const vector = direction[event.key];
    const step = event.shiftKey ? 32 : 8;
    event.preventDefault();
    if (resizing && ref.current) {
      const box = ref.current.getBoundingClientRect();
      commitSize({ width: box.width + vector.x * step, height: box.height + vector.y * step });
    } else {
      commitOffset({ x: x.get() + vector.x * step, y: y.get() + vector.y * step });
    }
  }

  return (
    <motion.div
      ref={ref} className={className} style={style}
      data-widget-id={id} data-editing={editing || undefined}
      data-dragging={operating || undefined} data-hovered={showHover || undefined}
      data-resized={Boolean(width || height) || undefined}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      drag={editing} dragListener={false} dragControls={dragControls}
      dragConstraints={editing ? boardRef : undefined} dragMomentum={false} dragElastic={0}
      onDragStart={() => setOperating(true)}
      onDragEnd={() => {
        setOperating(false);
        if (editing) commitOffset({ x: x.get(), y: y.get() });
      }}
    >
      {editing && (
        <button
          type="button" className="widget-drag-handle" aria-label={`移动${label}卡片`}
          aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight" title="拖动，或用方向键移动"
          onPointerDown={event => dragControls.start(event)} onKeyDown={event => nudge(event)}
        ><span aria-hidden="true">⠿</span></button>
      )}
      <motion.div
        className="widget-surface"
        initial={reduced ? false : { opacity: 0, scale: .6 }}
        animate={{ opacity: 1, scale: showHover && !reduced ? 1.05 : 1 }}
        whileTap={animateCard && !reduced ? { scale: .95 } : undefined}
        transition={{ duration: reduced ? 0 : .36, delay, ease: "easeOut", scale: { duration: editing || reduced ? 0 : entered ? .22 : .36, delay, ease: "easeOut" } }}
        onAnimationComplete={() => setEntered(true)}
      >{children}</motion.div>
      {editing && (
        <button
          type="button" className="widget-resize-handle" aria-label={`调整${label}尺寸`}
          aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight" title="拖动，或用方向键调整尺寸"
          onPointerDown={startResize} onPointerMove={resize}
          onPointerUp={endResize} onPointerCancel={endResize} onLostPointerCapture={endResize}
          onKeyDown={event => nudge(event, true)}
        ><span aria-hidden="true" /></button>
      )}
    </motion.div>
  );
}
