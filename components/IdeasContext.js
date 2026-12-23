"use client";

import { createContext, useContext, useState } from "react";

// Shares the ideas between the form screen and the ideas screen.
const IdeasContext = createContext(null);

export function IdeasProvider({ children }) {
  // null means nobody has pressed "Create hangout" yet.
  const [ideas, setIdeas] = useState(null);
  return <IdeasContext value={{ ideas, setIdeas }}>{children}</IdeasContext>;
}

export function useIdeas() {
  return useContext(IdeasContext);
}
