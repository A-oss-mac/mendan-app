"use client";

export default function EndingScreen() {
  return (
    <>
      <div className="status-indicator">
        <span
          className="status-dot"
          style={{
            backgroundColor: "#a63e3e",
            boxShadow: "0 0 8px #a63e3e",
          }}
        ></span>
        面談終了
      </div>
    </>
  );
}
