"use client";

import { Fragment } from "react";
import { flushSync } from "react-dom";
import { showDate, showTime } from "../lib/format";
import PriceCoin from "./PriceCoin";
import { useDragOrder } from "./useDragOrder";

// Every idea in your order. Drag a card to move it. Only the ones above the
// purple line count, and the rest turn grey.
export default function RankList({ ideas, maxPicks, isLocked, onMove }) {
  const { listRef, startDrag, order, shifts, draggedId, moved } = useDragOrder({
    ids: ideas.map((idea) => idea.id),
    line: maxPicks,
    onDrop: onMove,
  });
  const canMove = !isLocked && ideas.length > 1;

  // Moves a card one spot, for people using a keyboard or a screen reader.
  function step(index, change, button) {
    const target = index + change;
    if (draggedId !== null || target < 0 || target >= ideas.length) return;
    flushSync(() => onMove(index, target));
    button.focus(); // Moving a card can drop the focus, so put it back.
  }

  function handleKey(event, index) {
    const change = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!change) return;
    event.preventDefault(); // Don't scroll the page too.
    step(index, change, event.currentTarget);
  }

  function handlePress(event, index) {
    // On a touch screen only the dots drag, so you can still scroll the page.
    const isMouse = event.pointerType === "mouse";
    if (isMouse || event.target.closest(".dots")) startDrag(event, index);
  }

  const slide = (key) =>
    shifts[key] ? { transform: `translateY(${shifts[key]}px)` } : undefined;

  return (
    <ol
      ref={listRef}
      className={draggedId === null ? "rank-list" : "rank-list dragging"}
    >
      {ideas.map((idea, index) => {
        const place = order.indexOf(idea.id) + 1;
        const isDragged = idea.id === draggedId;
        const isLeftOut = place > maxPicks;
        return (
          <Fragment key={idea.id}>
            {/* Only you see what's below the line, never your friends. */}
            {index === maxPicks && (
              <li className="limit" style={slide("line")}>
                Not in your top {maxPicks} picks
              </li>
            )}
            {/* The outer box is the grey space the card will drop into. */}
            <li
              data-id={idea.id}
              className={isDragged ? "slot" : undefined}
              style={slide(idea.id)}
            >
              <div
                className={[
                  "rank-card",
                  canMove && "movable",
                  isLeftOut && "left-out",
                  isDragged && "lifted",
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={
                  isDragged
                    ? { transform: `translateY(${moved - shifts[idea.id]}px)` }
                    : undefined
                }
                onPointerDown={
                  canMove ? (event) => handlePress(event, index) : undefined
                }
              >
                {canMove && (
                  <button
                    type="button"
                    className="dots"
                    aria-label={`Move ${idea.name}, number ${place}. Use the up and down arrow keys.`}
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
                {ideas.length > 1 && <span className="number">{place}</span>}
                <div className="rank-words">
                  <h2 className="place">{idea.name}</h2>
                  <p className="tags">
                    {idea.vibe} in {idea.area}
                  </p>
                  <p>{idea.about}</p>
                  <p>
                    {showDate(idea.date)}
                    <br />
                    {showTime(idea.start)} to {showTime(idea.end)}
                  </p>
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
                        onClick={(event) =>
                          step(index, change, event.currentTarget)
                        }
                      >
                        Move {idea.name} {word}
                      </button>
                    ))}
                </div>
                <PriceCoin price={idea.price} each />
              </div>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
