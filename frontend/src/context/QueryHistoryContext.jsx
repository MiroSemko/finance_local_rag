import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "finance-rag-query-history";
const MAX_ENTRIES = 80;

const QueryHistoryContext = createContext(null);

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function QueryHistoryProvider({ children }) {
  const [entries, setEntries] = useState(loadFromStorage);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  const addEntry = useCallback((payload) => {
    const entry = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      question: payload.question,
      answer: payload.answer,
      sources: Array.isArray(payload.sources) ? payload.sources : [],
    };
    setEntries((prev) => [entry, ...prev].slice(0, MAX_ENTRIES));
  }, []);

  const clearHistory = useCallback(() => {
    setEntries([]);
  }, []);

  const value = useMemo(
    () => ({ entries, addEntry, clearHistory }),
    [entries, addEntry, clearHistory]
  );

  return (
    <QueryHistoryContext.Provider value={value}>
      {children}
    </QueryHistoryContext.Provider>
  );
}

export function useQueryHistory() {
  const ctx = useContext(QueryHistoryContext);
  if (!ctx) {
    throw new Error("useQueryHistory must be used within QueryHistoryProvider");
  }
  return ctx;
}
