"use client";

interface WaitingScreenProps {
  onStart: () => void;
  isStatic: boolean;
}

export default function WaitingScreen({ onStart, isStatic }: WaitingScreenProps) {
  return (
    <>
      <div className="status-indicator">
        <span className="status-dot"></span>
        待機中
      </div>

      <p className="mendan-message">
        まもなく二者面談を開始します
      </p>

      <button
        className="btn-primary"
        onClick={onStart}
        type="button"
        disabled={isStatic}
      >
        開始する
      </button>
    </>
  );
}
