import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { API_URL } from "../constants.js";
import { useQueryHistory } from "../context/QueryHistoryContext.jsx";

export default function ChatPage() {
  const { addEntry } = useQueryHistory();
  const [searchParams, setSearchParams] = useSearchParams();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Ask a question about Apple 10-K filings." },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q == null || q === "") return;
    setQuestion(q);
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  async function ask() {
    const trimmed = question.trim();
    if (!trimmed || isLoading) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setQuestion("");
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });

      if (!response.ok) {
        throw new Error("Failed to get answer");
      }

      const data = await response.json();
      const sourceText = (data.sources || []).length
        ? `\n\nSources:\n- ${data.sources.join("\n- ")}`
        : "\n\nSources: none";

      addEntry({
        question: trimmed,
        answer: data.answer,
        sources: data.sources || [],
      });

      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: `${data.answer}${sourceText}` },
      ]);
    } catch (_error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "There was an error calling the backend. Check containers and backend logs.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    ask();
  }

  return (
    <>
      <main className="chat">
        {messages.map((message, idx) => (
          <div key={idx} className={`bubble ${message.role}`}>
            {message.text}
          </div>
        ))}
        {isLoading && <div className="bubble assistant">Thinking...</div>}
      </main>

      <form onSubmit={onSubmit} className="composer">
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="What are Apple's main risks?"
          aria-label="Your question"
        />
        <button type="submit" disabled={isLoading}>
          Send
        </button>
      </form>
    </>
  );
}
