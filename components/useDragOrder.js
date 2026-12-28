"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

// Moves one item to a new spot in a list.
export function moveItem(list, from, to) {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

// Lets people drag cards in a list. While you drag, cards only slide around
// on screen. The real order changes once, when you let go.
// "line" is how many cards sit above the limit line.
export function useDragOrder({ ids, line, onDrop }) {
  const listRef = useRef(null);
  const pointer = useRef(null); // Where the finger or mouse is right now.
  const [drag, setDrag] = useState(null); // null means nothing is moving.

  const order = drag ? moveItem(ids, drag.from, drag.to) : ids;

  function startDrag(event, from) {
    if (event.button !== 0 || drag) return;
    // Measure everything once, so we know where each card can go.
    const items = [...listRef.current.children];
    const boxes = items.map((item) => ({
      key: item.dataset.id ?? "line",
      top: item.offsetTop,
      height: item.offsetHeight,
    }));
    pointer.current = { id: event.pointerId, y: event.clientY };
    setDrag({ from, to: from, moved: 0, startY: event.clientY + scrollY, boxes });
  }

  // Works out which spot the card is over.
  const followPointer = useEffectEvent(() => {
    const moved = pointer.current.y + scrollY - drag.startY;
    const cards = drag.boxes.filter((box) => box.key !== "line");
    const { top, height } = cards[drag.from];
    const middle = (box) => box.top + box.height / 2;
    let to = drag.from;
    cards.forEach((box, index) => {
      if (index > drag.from && top + height + moved > middle(box)) to = index;
    });
    // Going up, stop at the highest card we have passed.
    const passed = cards.findIndex(
      (box, index) => index < drag.from && top + moved < middle(box)
    );
    if (passed !== -1) to = passed;
    setDrag({ ...drag, moved, to });
  });

  const endDrag = useEffectEvent((shouldKeep) => {
    if (shouldKeep && drag.to !== drag.from) onDrop(drag.from, drag.to);
    setDrag(null);
  });

  const isDragging = drag !== null;
  useEffect(() => {
    if (!isDragging) return;
    const isSame = (event) => event.pointerId === pointer.current.id;

    const onMove = (event) => {
      if (!isSame(event)) return;
      pointer.current.y = event.clientY;
      followPointer();
    };
    const onUp = (event) => isSame(event) && endDrag(true);
    const onCancel = (event) => isSame(event) && endDrag(false);
    const onKey = (event) => event.key === "Escape" && endDrag(false);

    // Scrolls the page when you drag near the top or bottom of the screen.
    let frame;
    const scroll = () => {
      const { y } = pointer.current;
      const speed = y < 90 ? -9 : y > innerHeight - 150 ? 9 : 0;
      const before = scrollY;
      if (speed) scrollBy(0, speed);
      if (scrollY !== before) followPointer();
      frame = requestAnimationFrame(scroll);
    };
    frame = requestAnimationFrame(scroll);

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
  }, [isDragging]);

  // How far each card (and the line) slides to show the new order.
  const shifts = {};
  if (drag) {
    const find = (key) => drag.boxes.find((box) => box.key === String(key));
    const hasLine = find("line") !== undefined;
    const gap =
      drag.boxes.length > 1
        ? drag.boxes[1].top - drag.boxes[0].top - drag.boxes[0].height
        : 0;
    const keys = hasLine
      ? [...order.slice(0, line), "line", ...order.slice(line)]
      : order;
    let top = drag.boxes[0].top;
    for (const key of keys) {
      const box = find(key);
      shifts[key] = top - box.top;
      top += box.height + gap;
    }
  }

  return {
    listRef,
    startDrag,
    order,
    shifts,
    draggedId: drag ? ids[drag.from] : null,
    moved: drag ? drag.moved : 0,
  };
}
