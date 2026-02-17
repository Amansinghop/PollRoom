import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/poll.css";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

export default function CreatePoll() {
  const navigate = useNavigate();

  const [question, setQuestion] = useState("");
  const [options, setOptions]   = useState(["", ""]);
  const [shareLink, setShareLink] = useState("");
  const [pollId, setPollId]     = useState(null);
  const [copied, setCopied]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  /* ── option management ─────────────────────────── */
  const addOption = () => {
    if (options.length >= 8) return;
    setOptions(prev => [...prev, ""]);
  };

  const updateOption = (i, val) => {
    setOptions(prev => prev.map((o, idx) => (idx === i ? val : o)));
  };

  const removeOption = (i) => {
    if (options.length <= 2) return;
    setOptions(prev => prev.filter((_, idx) => idx !== i));
  };

  /* ── create poll ───────────────────────────────── */
  const handleCreate = async () => {
    setError("");
    const trimmedQ = question.trim();
    const filledOpts = options.map(o => o.trim()).filter(Boolean);

    if (!trimmedQ)           return setError("Please enter a question.");
    if (filledOpts.length < 2) return setError("Please fill in at least 2 options.");

    setLoading(true);
    try {
      const res = await fetch(`${API}/poll`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmedQ, options: filledOpts }),
      });

      if (!res.ok) throw new Error("Server error. Please try again.");

      const data = await res.json();
      const link = `${window.location.origin}/poll/${data.id}`;
      setPollId(data.id);
      setShareLink(link);

      // Mark this browser as the creator so PollPage shows results-only view
      const created = JSON.parse(localStorage.getItem("created_polls") ?? "[]");
      localStorage.setItem("created_polls", JSON.stringify([...created, data.id]));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ── copy link ─────────────────────────────────── */
  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="page">
      <div className="card">

        {/* Header */}
        <div className="badge">
          <span className="badge-dot" />
          Real-time polls
        </div>
        <h1 className="card-title">Create a poll</h1>
        <p className="card-subtitle">
          Ask anything — share a link and watch results come in live.
        </p>

        {/* Question */}
        <div className="field">
          <label className="field-label">Question</label>
          <input
            className="input"
            placeholder="What do you want to ask?"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            disabled={!!shareLink}
          />
        </div>

        {/* Options */}
        <div className="field">
          <label className="field-label">Options</label>
          <div className="options-list">
            {options.map((opt, i) => (
              <div className="option-row" key={i}>
                <span className="option-num">{i + 1}</span>
                <input
                  className="input"
                  placeholder={`Option ${i + 1}`}
                  value={opt}
                  onChange={e => updateOption(i, e.target.value)}
                  disabled={!!shareLink}
                />
                {options.length > 2 && !shareLink && (
                  <button
                    className="option-remove"
                    onClick={() => removeOption(i)}
                    aria-label="Remove option"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          {!shareLink && options.length < 8 && (
            <button className="btn-ghost" onClick={addOption}>
              <span>＋</span> Add option
            </button>
          )}
        </div>

        {/* Error */}
        {error && <div className="error-msg">{error}</div>}

        {/* Submit */}
        {!shareLink && (
          <button
            className="btn-primary"
            onClick={handleCreate}
            disabled={loading}
          >
            {loading ? "Creating…" : "Create Poll →"}
          </button>
        )}

        {/* Share box */}
        {shareLink && (
          <div className="share-box">
            <div className="share-label">
              <span>✓</span> Poll created — share the link
            </div>

            <div className="share-link-row">
              <input
                className="input"
                value={shareLink}
                readOnly
                onFocus={e => e.target.select()}
              />
              <button
                className={`btn-copy ${copied ? "copied" : ""}`}
                onClick={handleCopy}
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>

            <button
              className="btn-primary"
              onClick={() => navigate(`/poll/${pollId}`)}
            >
              Open Poll →
            </button>
          </div>
        )}

      </div>
    </div>
  );
}