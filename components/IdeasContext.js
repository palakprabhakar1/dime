"use client";

import { createContext, useContext, useState } from "react";
import { MAX_SWAPS } from "../lib/rankingRules";

// Shares the ideas between the form screen and the ideas screen.
const IdeasContext = createContext(null);

export function IdeasProvider({ children }) {
  // null means nobody has pressed "Create hangout" yet.
  const [ideas, setIdeas] = useState(null);
  // true after "I'm done ranking" is pressed, which locks the order.
  const [isDone, setIsDone] = useState(false);

  // true once your sample friends have all finished ranking too.
  const [friendsDone, setFriendsDone] = useState(false);

  // Each idea's place in the group's vote. null until everyone is done ranking.
  const [result, setResult] = useState(null);

  // What you filled in, so Dime can look for more ideas later.
  const [answers, setAnswers] = useState(null);
  // Every idea this hangout has shown, so new lists never repeat one.
  const [seenIds, setSeenIds] = useState([]);
  const [swapsLeft, setSwapsLeft] = useState(MAX_SWAPS);
  // true while your group is deciding whether to get new ideas.
  const [isAsking, setIsAsking] = useState(false);

  // New ideas need a new ranking, so everyone starts over.
  function showIdeas(newIdeas) {
    setIdeas(newIdeas);
    setIsAsking(false);
    setIsDone(false);
    setFriendsDone(false);
    setResult(null);
  }

  // A brand new hangout.
  function startRanking(newIdeas, newAnswers) {
    showIdeas(newIdeas);
    setAnswers(newAnswers);
    setSeenIds(newIdeas.map((idea) => idea.id));
    setSwapsLeft(MAX_SWAPS);
  }

  // The same hangout with a new list.
  function swapIdeas(newIdeas) {
    showIdeas(newIdeas);
    setSeenIds([...seenIds, ...newIdeas.map((idea) => idea.id)]);
    setSwapsLeft(swapsLeft - 1);
  }

  return (
    <IdeasContext
      value={{
        ideas,
        setIdeas,
        isDone,
        setIsDone,
        friendsDone,
        setFriendsDone,
        result,
        setResult,
        startRanking,
        answers,
        seenIds,
        swapsLeft,
        isAsking,
        setIsAsking,
        swapIdeas,
      }}
    >
      {children}
    </IdeasContext>
  );
}

export function useIdeas() {
  return useContext(IdeasContext);
}
