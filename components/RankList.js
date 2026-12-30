"use client";

import { Fragment, useState } from "react";
import { flushSync } from "react-dom";
import OpenButton from "./OpenButton";
import PlacePage from "./PlacePage";
import PriceCoin from "./PriceCoin";
import { useDragOrder } from "./useDragOrder";

// Every idea in your order. Drag a card to move it, or tap it for its
// place page.
// Only the ones above the purple line count. The rest turn grey once you're
// done ranking.
export default function RankList({ ideas, maxPicks, isLocked, onMove }) {
  const canRank = ideas.length > 1;
  const canMove = canRank && !isLocked;
  // The idea whose place page is open.
  const [openId, setOpenId] = useState(null);
  const openIndex = ideas.findIndex((idea) => idea.id === openId);
  const { listRef, startDrag, getShift, draggedIndex, space } = useDragOrder({
    onDrop: onMove,
  });
  const isDragging = draggedIndex !== null;

  // Moves a card one spot, for people using a keyboard or a screen reader.
  function step(index, change, button) {
    const target = index + change;
    if (isDragging || target < 0 || target >= ideas.length) return;
    flushSync(() => onMove(index, target));
    button.focus(); // Moving a card can drop the focus, so put it back.
  }

  function handleKey(event, index) {
    const change = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!change) return;
    event.preventDefault(); // Don't scroll the page too.
    step(index, change, event.currentTarget);
  }

  // Goes to the next place in your order, and back to the start after the last.
  function stepPlace(change) {
    const next = (openIndex + change + ideas.length) % ideas.length;
    setOpenId(ideas[next].id);
  }

  function handlePress(event, index) {
    // On a touch screen only the dots drag, so you can still scroll the page.
    const isMouse = event.pointerType === "mouse";
    if (isMouse || event.target.closest(".dots")) startDrag(event, index);
  }

  const listClass = [
    "rank-list",
    canRank && "numbered",
    canMove && "movable",
    isDragging && "dragging",
  ];

  return (
    <>
      <ol ref={listRef} className={listClass.filter(Boolean).join(" ")}>
        {space && <li className="space" style={space} aria-hidden="true" />}
        {ideas.map((idea, index) => {
          const isLeftOut = index >= maxPicks;
          const shift = getShift(index);
          return (
            <Fragment key={idea.id}>
              {/* Only you see what's below the line, never your friends. */}
              {index === maxPicks && (
                <li className="limit">Not in your top {maxPicks}</li>
              )}
              {/* The number stays still while the cards slide past it. */}
              <li
                data-id={idea.id}
                className={isLocked && isLeftOut ? "spot left-out" : "spot"}
              >
                {canRank && (
                  <span className="number">{!isLeftOut && index + 1}</span>
                )}
                <div
                  className={index === draggedIndex ? "rank-card lifted" : "rank-card"}
                  style={shift ? { transform: `translateY(${shift}px)` } : undefined}
                  onPointerDown={
                    canMove ? (event) => handlePress(event, index) : undefined
                  }
                >
                  <div className="rank-row">
                    <OpenButton
                      plan={idea}
                      onClick={() => setOpenId(idea.id)}
                    />
                    <PriceCoin price={idea.price} browse={idea.browse} size={46} />
                    {canMove && (
                      <button
                        type="button"
                        className="dots"
                        aria-label={`Move ${idea.name}, number ${index + 1}. Use the up and down arrow keys.`}
                        onKeyDown={(event) => handleKey(event, index)}
                      >
                        <svg viewBox="0 0 12 20" width="12" height="20" aria-hidden="true">
                          {[3, 10, 17].map((y) => (
                            <Fragment key={y}>
                              <circle cx="3" cy={y} r="1.8" />
                              <circle cx="9" cy={y} r="1.8" />
                            </Fragment>
                          ))}
                        </svg>
                      </button>
                    )}
                  </div>

                  {/* Phone screen readers have no arrow keys, so they get these. */}
                  {canMove &&
                    [
                      ["up", -1],
                      ["down", 1],
                    ].map(([word, change]) => (
                      <button
                        key={word}
                        type="button"
                        className="sr-only"
                        tabIndex={-1}
                        onClick={(event) => step(index, change, event.currentTarget)}
                      >
                        Move {idea.name} {word}
                      </button>
                    ))}
                </div>
              </li>
            </Fragment>
          );
        })}
      </ol>
      {openIndex !== -1 && (
        <PlacePage
          placeId={openId}
          plan={ideas[openIndex]}
          onStep={canRank ? stepPlace : undefined}
          onClose={() => setOpenId(null)}
        >
          {canRank && (
            <div className="your-rank">
              <p role="status">
                <b>
                  {openIndex + 1} of {ideas.length}
                </b>{" "}
                in your ranking
                {openIndex >= maxPicks && <span>Not in your top {maxPicks}</span>}
              </p>
              {canMove &&
                [
                  ["up", -1, "m6 15 6-6 6 6"],
                  ["down", 1, "m6 9 6 6 6-6"],
                ].map(([word, change, path]) => (
                  <button
                    key={word}
                    type="button"
                    aria-label={`Move ${word}`}
                    aria-disabled={!ideas[openIndex + change]}
                    onClick={() => {
                      if (ideas[openIndex + change]) onMove(openIndex, openIndex + change);
                    }}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={path} />
                    </svg>
                  </button>
                ))}
            </div>
          )}
        </PlacePage>
      )}
    </>
  );
}
