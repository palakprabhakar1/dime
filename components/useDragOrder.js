"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";

// Moves one item to a new spot in a list.
export function moveItem(list, from, to) {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

// Lets people drag cards in a list. The spots stay still, and the cards slide
// between them. The real order changes once, when you let go.
// "onStart" runs just before the first move, so the list can close anything open.
export function useDragOrder({ onStart, onDrop }) {
  const listRef = useRef(null);
  const pointer = useRef(null); // Where the finger or mouse is right now.
  // null means nothing is pressed. "isLive" turns true once the card moves,
  // so a plain tap still counts as a tap.
  const [drag, setDrag] = useState(null);

  function startDrag(event, from) {
    if (event.button !== 0 || drag) return;
    const y = event.clientY;
    pointer.current = { id: event.pointerId, y, startY: y + scrollY };
    setDrag({ from, to: from, isLive: false });
  }

  // Measures every spot, so we know where each card can go.
  function measure() {
    const spots = [...listRef.current.querySelectorAll("[data-id]")];
    const pressed = spots[drag.from];
    const before = pressed.offsetTop;
    flushSync(onStart);
    // Closing something above moves the card, so keep it under your finger.
    pointer.current.startY += pressed.offsetTop - before;
    return {
      ...drag,
      isLive: true,
      tops: spots.map((spot) => spot.offsetTop),
      height: pressed.offsetHeight,
    };
  }

  // Works out which spot the card is closest to.
  const followPointer = useEffectEvent(() => {
    const getDistance = () => pointer.current.y + scrollY - pointer.current.startY;
    if (!drag.isLive && Math.abs(getDistance()) < 5) return;
    const current = drag.isLive ? drag : measure();
    const { from, tops } = current;
    // Don't let the card leave the list.
    const lowest = tops[0] - tops[from] - 12;
    const highest = tops.at(-1) - tops[from] + 12;
    const moved = Math.min(Math.max(getDistance(), lowest), highest);
    const gaps = tops.map((top) => Math.abs(top - tops[from] - moved));
    setDrag({ ...current, moved, to: gaps.indexOf(Math.min(...gaps)) });
  });

  // Scrolls the page when you drag near the top or bottom of the screen.
  const scrollNearEdge = useEffectEvent(() => {
    if (!drag.isLive) return;
    const { y } = pointer.current;
    const speed = y < 90 ? -9 : y > innerHeight - 150 ? 9 : 0;
    const before = scrollY;
    if (speed) scrollBy(0, speed);
    if (scrollY !== before) followPointer();
  });

  const endDrag = useEffectEvent((shouldKeep) => {
    if (drag.isLive) {
      // Letting go of a mouse also counts as a click, so ignore that one.
      const ignore = (event) => event.stopPropagation();
      window.addEventListener("click", ignore, { capture: true });
      setTimeout(() => window.removeEventListener("click", ignore, { capture: true }));
    }
    if (shouldKeep && drag.to !== drag.from) onDrop(drag.from, drag.to);
    setDrag(null);
  });

  const isPressed = drag !== null;
  useEffect(() => {
    if (!isPressed) return;
    const isSame = (event) => event.pointerId === pointer.current.id;

    const onMove = (event) => {
      if (!isSame(event)) return;
      pointer.current.y = event.clientY;
      followPointer();
    };
    const onUp = (event) => isSame(event) && endDrag(true);
    const onCancel = (event) => isSame(event) && endDrag(false);
    const onKey = (event) => event.key === "Escape" && endDrag(false);

    let frame;
    const onFrame = () => {
      scrollNearEdge();
      frame = requestAnimationFrame(onFrame);
    };
    frame = requestAnimationFrame(onFrame);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey);
    };
  }, [isPressed]);

  const live = drag?.isLive ? drag : null;

  // How far a card slides to make room for the one you're dragging.
  function getShift(index) {
    if (!live) return 0;
    const { from, to, tops, moved } = live;
    if (index === from) return moved;
    if (index > from && index <= to) return tops[index - 1] - tops[index];
    if (index < from && index >= to) return tops[index + 1] - tops[index];
    return 0;
  }

  return {
    listRef,
    startDrag,
    getShift,
    draggedIndex: live ? live.from : null,
    // The grey space where the card will land.
    space: live ? { top: live.tops[live.to], height: live.height } : null,
  };
}
