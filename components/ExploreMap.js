"use client";

import { useEffect, useRef, useState } from "react";
import { mapLabels } from "../data/mapLabels";
import { getSpot, groupPins, MAP_HEIGHT, MAP_WIDTH } from "../lib/map";
import { showPrice } from "../lib/format";
import OsmCredit from "./OsmCredit";
import PriceCoin from "./PriceCoin";

const MAX_SCALE = 6;
const COIN = 46; // How wide a coin is on screen.

// Where the map starts: Telegraph and Durant. "scale" is how far it's zoomed in.
const start = { x: 590, y: 1515, scale: 1.7 };

const keepBetween = (value, low, high) => Math.min(high, Math.max(low, value));

// Keeps the picture filling the box, so you never drag past its edge.
function keepInside({ x, y, scale }, box) {
  const lowest = Math.max(box.width / MAP_WIDTH, box.height / MAP_HEIGHT);
  const newScale = keepBetween(scale, lowest, MAX_SCALE);
  const halfWidth = box.width / 2 / newScale;
  const halfHeight = box.height / 2 / newScale;
  return {
    x: keepBetween(x, halfWidth, MAP_WIDTH - halfWidth),
    y: keepBetween(y, halfHeight, MAP_HEIGHT - halfHeight),
    scale: newScale,
  };
}

// The view that shows all of these pins at once.
function fitPins(pins, box) {
  const xs = pins.map((pin) => pin.x);
  const ys = pins.map((pin) => pin.y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  // The extra room keeps coins clear of the edges and the card at the bottom.
  const scale = Math.min(
    (box.width - 90) / Math.max(right - left, 1),
    (box.height - 240) / Math.max(bottom - top, 1)
  );
  return { x: (left + right) / 2, y: (top + bottom) / 2 + 60 / scale, scale };
}

// A map you can drag, pinch and zoom. "picked" is a list of place ids, and
// "setPicked" gets one id, several from the same spot, or none.
// "children" is the card at the bottom.
export default function ExploreMap({ places, isFiltered, picked, setPicked, children }) {
  const box = useRef(null);
  const fingers = useRef(new Map()); // Every finger that's down, and where.
  const isDragging = useRef(false);
  const animation = useRef(0);
  // The middle of the screen, as a spot on the picture.
  const [view, setView] = useState(start);

  const pins = places
    .map((place) => ({ place, ...getSpot(place) }))
    .filter((pin) => pin.x !== undefined);
  const groups = groupPins(pins, COIN / view.scale);

  const getBox = () => box.current.getBoundingClientRect();

  // Glides to a new view, or jumps for people who prefer less motion.
  function glideTo(getNext) {
    cancelAnimationFrame(animation.current);
    const goal = keepInside(getNext, getBox());
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setView(goal);

    const from = view;
    const began = performance.now();
    function step(now) {
      const time = keepBetween((now - began) / 280, 0, 1);
      const part = 1 - (1 - time) ** 3;
      const mix = (key) => from[key] + (goal[key] - from[key]) * part;
      setView({ x: mix("x"), y: mix("y"), scale: mix("scale") });
      if (time < 1) animation.current = requestAnimationFrame(step);
    }
    animation.current = requestAnimationFrame(step);
  }

  // Moves the map by some pixels and zooms it, keeping the spot under the
  // finger or mouse where it is.
  function moveMap({ across = 0, down = 0, zoom = 1, at }) {
    cancelAnimationFrame(animation.current);
    const area = getBox();
    const offset = at
      ? { x: at.x - area.left - area.width / 2, y: at.y - area.top - area.height / 2 }
      : { x: 0, y: 0 };
    setView((old) => {
      const lowest = Math.max(area.width / MAP_WIDTH, area.height / MAP_HEIGHT);
      const scale = keepBetween(old.scale * zoom, lowest, MAX_SCALE);
      return keepInside(
        {
          x: old.x + (offset.x - across) / old.scale - offset.x / scale,
          y: old.y + (offset.y - down) / old.scale - offset.y / scale,
          scale,
        },
        area
      );
    });
  }

  // The scroll wheel zooms. React can't stop the page from scrolling too, so
  // this one is added by hand.
  useEffect(() => {
    const element = box.current;
    function handleWheel(event) {
      event.preventDefault();
      const speed = event.ctrlKey ? 0.01 : 0.002; // ctrlKey means a trackpad pinch.
      moveMap({
        zoom: Math.exp(-event.deltaY * speed),
        at: { x: event.clientX, y: event.clientY },
      });
    }
    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      element.removeEventListener("wheel", handleWheel);
      cancelAnimationFrame(animation.current);
    };
  }, []);

  // A new filter shows every place that matches, and "All" goes back to the start.
  const filterKey = isFiltered ? places.map((place) => place.id).join() : "";
  const shownFilter = useRef("");
  useEffect(() => {
    if (shownFilter.current === filterKey) return;
    if (getBox().width === 0) return; // Hidden by the list, so wait until it shows.
    shownFilter.current = filterKey;
    glideTo(filterKey && pins.length > 0 ? fitPins(pins, getBox()) : start);
  });

  function handleDown(event) {
    if (event.target.closest(".map-tools, .map-bottom")) return;
    if (fingers.current.size === 0) isDragging.current = false;
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }

  function handleMove(event) {
    const before = fingers.current.get(event.pointerId);
    if (!before) return;
    const now = { x: event.clientX, y: event.clientY };
    // A tiny wobble is still a tap.
    if (!isDragging.current && Math.hypot(now.x - before.x, now.y - before.y) < 5) return;
    if (!isDragging.current) {
      isDragging.current = true;
      box.current.setPointerCapture(event.pointerId);
    }

    const other = [...fingers.current].find(([id]) => id !== event.pointerId)?.[1];
    fingers.current.set(event.pointerId, now);
    if (!other) {
      moveMap({ across: now.x - before.x, down: now.y - before.y });
      return;
    }
    // Two fingers: zoom by how much further apart they are.
    const gap = (point) => Math.hypot(point.x - other.x, point.y - other.y);
    moveMap({
      across: (now.x - before.x) / 2,
      down: (now.y - before.y) / 2,
      zoom: gap(now) / Math.max(gap(before), 1),
      at: { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 },
    });
  }

  const handleUp = (event) => fingers.current.delete(event.pointerId);

  function openGroup(group) {
    const ids = group.pins.map((pin) => pin.place.id);
    // Zoom in, unless they'd still cover each other up close.
    const splitsApart = groupPins(group.pins, COIN / MAX_SCALE).length > 1;
    if (ids.length > 1 && splitsApart && view.scale < MAX_SCALE * 0.99) {
      const next = fitPins(group.pins, getBox());
      setPicked([]);
      glideTo({ ...next, scale: Math.max(next.scale, view.scale * 1.6) });
      return;
    }
    setPicked(ids);
  }

  return (
    <section
      ref={box}
      className="map"
      aria-label="Map of Southside"
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      // Letting go after a drag isn't a tap.
      onClickCapture={(event) => {
        if (!isDragging.current) return;
        isDragging.current = false;
        event.stopPropagation();
      }}
      // A tap on an empty part puts the card away.
      onClick={(event) => {
        if (!event.target.closest("button, a, .map-bottom")) setPicked([]);
      }}
    >
      <div className="map-middle">
        {/* A plain img because Next can't shrink a drawing like this one. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/southside-map.svg"
          alt=""
          draggable={false}
          style={{
            left: -view.x * view.scale,
            top: -view.y * view.scale,
            width: MAP_WIDTH * view.scale,
            height: MAP_HEIGHT * view.scale,
          }}
        />

        {/* Street names stay the same size, and hide when there's no room. */}
        <div aria-hidden="true">
          {mapLabels
            .filter((label) => label.big || view.scale > 1)
            .map((label) => (
              <span
                key={`${label.name}-${label.x}-${label.y}`}
                className={label.big ? "map-label big" : "map-label"}
                style={{
                  left: (label.x - view.x) * view.scale,
                  top: (label.y - view.y) * view.scale,
                  rotate: `${label.turn}deg`,
                }}
              >
                {label.name}
              </span>
            ))}
        </div>

        {groups.map((group) => {
          const { place } = group.pins[0];
          const isGroup = group.pins.length > 1;
          const isPicked = group.pins.some((pin) => picked.includes(pin.place.id));
          const names = group.pins.map((pin) => pin.place.name).join(", ");
          return (
            <button
              key={place.id}
              type="button"
              className={isGroup ? "pin group" : "pin"}
              aria-pressed={isPicked}
              aria-label={
                isGroup
                  ? `${group.pins.length} places close together: ${names}`
                  : `${place.name}, ${place.browse ? "free to browse" : place.price === null ? "price not checked" : showPrice(place.price)}`
              }
              style={{
                left: (group.x - view.x) * view.scale,
                top: (group.y - view.y) * view.scale,
              }}
              onClick={() => openGroup(group)}
              // Tabbing to a coin that's out of view brings it to the middle.
              onFocus={(event) => {
                if (!event.target.matches(":focus-visible")) return;
                const area = getBox();
                const isOutside =
                  Math.abs(group.x - view.x) * view.scale > area.width / 2 - 30 ||
                  Math.abs(group.y - view.y) * view.scale > area.height / 2 - 30;
                if (isOutside) glideTo({ ...view, x: group.x, y: group.y });
              }}
            >
              {isGroup ? (
                <span className="group-count">{group.pins.length}</span>
              ) : (
                <PriceCoin price={place.price} browse={place.browse} size={COIN} />
              )}
            </button>
          );
        })}
      </div>

      <div className="map-tools">
        <button type="button" aria-label="Zoom in" onClick={() => glideTo({ ...view, scale: view.scale * 1.7 })}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        </button>
        <button type="button" aria-label="Zoom out" onClick={() => glideTo({ ...view, scale: view.scale / 1.7 })}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
        </button>
      </div>

      <div className="map-bottom">
        <OsmCredit />
        {children}
      </div>
    </section>
  );
}
