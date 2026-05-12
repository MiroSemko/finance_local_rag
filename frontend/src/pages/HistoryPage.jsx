import { useDeferredValue, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryHistory } from "../context/QueryHistoryContext.jsx";

function formatWhen(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export default function HistoryPage() {
  const navigate = useNavigate();
  const { entries, clearHistory } = useQueryHistory();
  const [filter, setFilter] = useState("");
  const deferredFilter = useDeferredValue(filter);
  const [expandedId, setExpandedId] = useState(null);

  const filtered = useMemo(() => {
    const q = deferredFilter.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => {
      const inQuestion = e.question.toLowerCase().includes(q);
      const inAnswer = e.answer.toLowerCase().includes(q);
      const inSources = (e.sources || []).some((s) =>
        String(s).toLowerCase().includes(q)
      );
      return inQuestion || inAnswer || inSources;
    });
  }, [entries, deferredFilter]);

  function onClear() {
    if (!entries.length) return;
    if (window.confirm("Remove all saved questions from this browser?")) {
      clearHistory();
      setExpandedId(null);
    }
  }

  return (
    <div className="history">
      <div className="history__toolbar">
        <label className="history__search">
          <span className="sr-only">Filter history</span>
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by question, answer, or source…"
            aria-label="Filter history"
          />
        </label>
        <button
          type="button"
          className="history__clear"
          onClick={onClear}
          disabled={!entries.length}
        >
          Clear all
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="history__empty">
          No queries yet. Ask something on the Chat tab; successful answers are
          saved here in this browser only.
        </p>
      ) : filtered.length === 0 ? (
        <p className="history__empty">No entries match your filter.</p>
      ) : (
        <ul className="history__list">
          {filtered.map((entry) => {
            const open = expandedId === entry.id;
            return (
              <li key={entry.id} className="history__item">
                <div className="history__item-head">
                  <time dateTime={entry.createdAt} className="history__time">
                    {formatWhen(entry.createdAt)}
                  </time>
                  <div className="history__actions">
                    <button
                      type="button"
                      className="history__btn"
                      onClick={() =>
                        navigate({
                          pathname: "/",
                          search: `?q=${encodeURIComponent(entry.question)}`,
                        })
                      }
                    >
                      Ask again
                    </button>
                    <button
                      type="button"
                      className="history__btn history__btn--ghost"
                      onClick={() =>
                        setExpandedId((id) => (id === entry.id ? null : entry.id))
                      }
                      aria-expanded={open}
                    >
                      {open ? "Hide" : "Details"}
                    </button>
                  </div>
                </div>
                <p className="history__question">{entry.question}</p>
                {open && (
                  <div className="history__detail">
                    <section>
                      <h3 className="history__detail-title">Answer</h3>
                      <p className="history__answer">{entry.answer}</p>
                    </section>
                    {entry.sources?.length ? (
                      <section>
                        <h3 className="history__detail-title">Sources</h3>
                        <ul className="history__sources">
                          {entry.sources.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </section>
                    ) : null}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
