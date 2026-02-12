import { LOAD_STATE } from "../../state/actionTypes.js";

export default function SaveLoadBar({ state, dispatch, onReset }) {
  const handleSave = () => {
    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `heist-map-${state.board.cols}x${state.board.rows}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoad = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          dispatch({ type: LOAD_STATE, state: data });
        } catch {
          alert("Invalid map file");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div style={{ position: "fixed", bottom: 12, right: 12, display: "flex", gap: 6, zIndex: 40 }}>
      <button
        onClick={handleSave}
        style={{
          background: "rgba(255,255,255,0.06)",
          border: "1px solid #ffffff15",
          borderRadius: 6,
          padding: "5px 12px",
          color: "#94a3b8",
          cursor: "pointer",
          fontSize: 10,
          fontFamily: "monospace",
        }}
      >
        💾 Save
      </button>
      <button
        onClick={handleLoad}
        style={{
          background: "rgba(255,255,255,0.06)",
          border: "1px solid #ffffff15",
          borderRadius: 6,
          padding: "5px 12px",
          color: "#94a3b8",
          cursor: "pointer",
          fontSize: 10,
          fontFamily: "monospace",
        }}
      >
        📂 Load
      </button>
      {onReset && (
        <button
          onClick={onReset}
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid #ffffff15",
            borderRadius: 6,
            padding: "5px 12px",
            color: "#94a3b8",
            cursor: "pointer",
            fontSize: 10,
            fontFamily: "monospace",
          }}
        >
          Reset
        </button>
      )}
    </div>
  );
}
