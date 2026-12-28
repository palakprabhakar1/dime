"use client";

import { createContext, useContext, useState } from "react";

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

  // New ideas need a new ranking, so everyone starts over.
  function startRanking(newIdeas) {
    setIdeas(newIdeas);
    setIsDone(false);
    setFriendsDone(false);
    setResult(null);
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
      }}
    >
      {children}
    </IdeasContext>
  );
}

export function useIdeas() {
  return useContext(IdeasContext);
}
