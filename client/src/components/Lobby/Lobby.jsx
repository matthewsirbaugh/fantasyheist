import { useState } from "react";
import { COLORS } from "../../constants/colors.js";

export default function Lobby({ onCreateRoom, onJoinRoom, error }) {
  const [joinCode, setJoinCode] = useState("");
  const [isJoining, setIsJoining] = useState(false);

  const handleJoin = () => {
    if (joinCode.length === 4) {
      setIsJoining(true);
      onJoinRoom(joinCode.toUpperCase());
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: COLORS.bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: COLORS.cardBg,
          border: "1px solid #334155",
          borderRadius: 14,
          padding: "32px 40px",
          maxWidth: 420,
          width: "90%",
        }}
      >
        <h2
          style={{
            color: COLORS.text,
            margin: "0 0 4px",
            fontSize: 20,
            fontFamily: "'Courier New', monospace",
            fontWeight: 700,
          }}
        >
          MINIATURE HEIST GAME
        </h2>
        <p
          style={{
            color: "#64748b",
            fontSize: 12,
            fontFamily: "monospace",
            margin: "0 0 24px",
          }}
        >
          Multiplayer Board Prototype
        </p>

        <button
          onClick={onCreateRoom}
          style={{
            width: "100%",
            padding: "12px",
            background: "rgba(56,140,255,0.15)",
            border: "1px solid rgba(56,140,255,0.4)",
            borderRadius: 8,
            color: COLORS.blueSolid,
            cursor: "pointer",
            fontSize: 14,
            fontFamily: "monospace",
            fontWeight: 600,
            marginBottom: 16,
          }}
        >
          Create New Room
        </button>

        <div style={{ borderTop: "1px solid #ffffff10", paddingTop: 16 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span
              style={{
                color: "#64748b",
                fontSize: 11,
                fontFamily: "monospace",
              }}
            >
              Join:
            </span>
            <input
              type="text"
              maxLength={4}
              value={joinCode}
              onChange={(e) =>
                setJoinCode(
                  e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")
                )
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") handleJoin();
              }}
              placeholder="CODE"
              style={{
                width: 80,
                background: "#0f1119",
                border: "1px solid #334155",
                borderRadius: 4,
                color: COLORS.text,
                padding: "8px 12px",
                fontSize: 16,
                fontFamily: "monospace",
                textAlign: "center",
                letterSpacing: 4,
                textTransform: "uppercase",
                outline: "none",
              }}
            />
            <button
              onClick={handleJoin}
              disabled={joinCode.length !== 4 || isJoining}
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid #475569",
                borderRadius: 6,
                padding: "8px 18px",
                color: COLORS.text,
                cursor: joinCode.length !== 4 ? "default" : "pointer",
                fontSize: 12,
                fontFamily: "monospace",
                opacity: joinCode.length !== 4 ? 0.4 : 1,
              }}
            >
              Join
            </button>
          </div>
          {error && (
            <div
              style={{
                color: COLORS.redSolid,
                fontSize: 11,
                fontFamily: "monospace",
                marginTop: 8,
              }}
            >
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
