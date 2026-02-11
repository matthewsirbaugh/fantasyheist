export default function RoomBanner({ roomCode, peerCount, onLeave }) {
  return (
    <div
      style={{
        position: "fixed",
        top: 8,
        left: "50%",
        transform: "translateX(-50%)",
        background: "rgba(15,17,25,0.9)",
        border: "1px solid #334155",
        borderRadius: 8,
        padding: "4px 16px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        zIndex: 50,
        fontFamily: "monospace",
      }}
    >
      <span style={{ color: "#64748b", fontSize: 10 }}>Room</span>
      <span
        style={{
          color: "#e2e8f0",
          fontSize: 14,
          fontWeight: 700,
          letterSpacing: 3,
        }}
      >
        {roomCode}
      </span>
      <span style={{ color: "#475569", fontSize: 10 }}>
        {peerCount} connected
      </span>
      <button
        onClick={onLeave}
        style={{
          background: "none",
          border: "none",
          color: "#64748b",
          cursor: "pointer",
          fontSize: 10,
          fontFamily: "monospace",
        }}
      >
        Leave
      </button>
    </div>
  );
}
