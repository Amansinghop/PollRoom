import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import "../styles/poll.css";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

/* ── device id util ──────────────────────────────────── */
function getDeviceId() {
  let id = localStorage.getItem("deviceId");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("deviceId", id);
  }
  return id;
}

/* ── derive totals & winner ──────────────────────────── */
function enrichOptions(options) {
  const total = options.reduce((sum, o) => sum + o.voteCount, 0);
  const max   = Math.max(...options.map(o => o.voteCount));
  return { total, max, options: options.map(o => ({
    ...o,
    pct:      total ? Math.round((o.voteCount / total) * 100) : 0,
    isWinner: total > 0 && o.voteCount === max,
  }))};
}

export default function PollPage() {
  const { id } = useParams();

  const [poll,       setPoll]      = useState(null);
  const [voted,      setVoted]     = useState(false);
  const [isCreator,  setIsCreator] = useState(false);
  const [loading,    setLoading]   = useState(true);
  const [error,      setError]     = useState("");
  const [submitting, setSubmitting] = useState(false);
  const stompRef = useRef(null);

  /* ── check if creator or already voted (localStorage) ── */
  useEffect(() => {
    const created = JSON.parse(localStorage.getItem("created_polls") ?? "[]");
    if (created.includes(id)) setIsCreator(true);
    if (localStorage.getItem(`voted_${id}`)) setVoted(true);
  }, [id]);

  /* ── fetch poll data ────────────────────────────── */
  useEffect(() => {
    fetch(`${API}/poll/${id}`)
      .then(res => {
        if (!res.ok) throw new Error("Poll not found.");
        return res.json();
      })
      .then(data => { setPoll(data); setLoading(false); })
      .catch(err  => { setError(err.message); setLoading(false); });
  }, [id]);

  /* ── websocket: live updates ────────────────────── */
  useEffect(() => {
    const socket = new SockJS(`${API}/ws`);
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe(`/topic/poll/${id}`, msg => {
          setPoll(JSON.parse(msg.body));
        });
      },
    });

    client.activate();
    stompRef.current = client;
    return () => client.deactivate();
  }, [id]);

  /* ── vote handler ───────────────────────────────── */
  const handleVote = async (optionId) => {
    if (voted || submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(`${API}/poll/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pollId:   id,
          optionId,
          deviceId: getDeviceId(),
        }),
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg.includes("Already voted") ? "You've already voted on this poll." : "Failed to submit vote.");
      }

      const data = await res.json();
      setPoll(data);
      setVoted(true);
      localStorage.setItem(`voted_${id}`, "1");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  /* ── states ─────────────────────────────────────── */
  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
        Loading poll
      </div>
    );
  }

  if (error && !poll) {
    return (
      <div className="page">
        <div className="card">
          <div className="card-title">Something went wrong</div>
          <div className="error-msg">{error}</div>
        </div>
      </div>
    );
  }

  const { total, options } = enrichOptions(poll.options);

  // Creator and post-vote views both show results — derive a single flag
  const showResults = isCreator || voted;

  return (
    <div className="page">
      <div className="card">

        {/* Header */}
        <div className="poll-meta">
          <div className="badge">
            <span className="badge-dot" />
            {isCreator ? "Your poll" : "Live poll"}
          </div>
          <span className="live-dot">Live</span>
        </div>

        <h1 className="card-title">{poll.question}</h1>
        <p className="card-subtitle" style={{ marginBottom: 28 }}>
          {isCreator
            ? `You created this poll — watching ${total} vote${total !== 1 ? "s" : ""} come in live.`
            : voted
              ? `${total} vote${total !== 1 ? "s" : ""} cast — results update in real time.`
              : "Select an option to cast your vote."}
        </p>

        {/* Options */}
        <div className="vote-options">
          {options.map(opt => (
            <div className="option-item" key={opt.id}>
              <button
                className={`option-btn ${opt.isWinner && showResults ? "winner" : ""}`}
                onClick={() => !isCreator && handleVote(opt.id)}
                disabled={isCreator || voted || submitting}
              >
                <span className="option-text">{opt.text}</span>
                {showResults && (
                  <span className="option-right">
                    <span className="option-count">{opt.voteCount}</span>
                    <span className="option-pct">{opt.pct}%</span>
                  </span>
                )}
              </button>

              {/* Progress bar — visible to creator always, to voters after voting */}
              {showResults && (
                <div className="bar-track">
                  <div
                    className={`bar-fill ${opt.isWinner ? "winner-bar" : ""}`}
                    style={{ width: `${opt.pct}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Error message */}
        {error && <div className="error-msg">{error}</div>}

        {/* Creator banner */}
        {isCreator && (
          <div className="creator-banner">
            <span>👁</span>
            You're viewing as the poll creator — voting is disabled.
          </div>
        )}

        {/* Voted banner — only for non-creator voters */}
        {voted && !isCreator && (
          <div className="voted-banner">
            <span>✓</span>
            Vote recorded — thanks for participating!
          </div>
        )}

        {/* Total votes footer */}
        {showResults && (
          <>
            <div className="divider" />
            <div className="total-votes">{total} total vote{total !== 1 ? "s" : ""}</div>
          </>
        )}

      </div>
    </div>
  );
}