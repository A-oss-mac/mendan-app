"use client";

import { ScenarioStep } from "../scenario";

interface ConversationScreenProps {
  currentStep: number;
  totalSteps: number;
  stepData: ScenarioStep;
  selectedOption: number | null;
  timeLeft: number;
  feedbackTimeLeft: number;
  isTimeout: boolean;
  isFlickering: boolean;
  isStatic: boolean;
  onSelectOption: (index: number) => void;
  onNextStep: () => void;
}

export default function ConversationScreen({
  currentStep,
  totalSteps,
  stepData,
  selectedOption,
  timeLeft,
  feedbackTimeLeft,
  isTimeout,
  isFlickering,
  isStatic,
  onSelectOption,
  onNextStep,
}: ConversationScreenProps) {
  const getTeacherSpeech = () => {
    if (!stepData) return "";
    if (selectedOption === null) return stepData.question;
    if (isTimeout) return stepData.timeoutReaction;
    return stepData.reactions[selectedOption];
  };

  const getTeacherSpeechClass = () => {
    let classes = "teacher-speech";
    if (isFlickering) {
      classes += " flicker-transition";
    } else if (currentStep >= 2 && selectedOption === null) {
      classes += " flicker-continuous";
    }
    return classes;
  };

  const isWarningTime = timeLeft <= 3 && selectedOption === null;

  return (
    <>
      <div className="status-indicator">
        <span
          className="status-dot"
          style={{
            backgroundColor: isTimeout ? "#a63e3e" : "#8c7662",
            boxShadow: isTimeout ? "0 0 8px #a63e3e" : "0 0 8px #8c7662",
          }}
        ></span>
        {`質問 ${currentStep + 1} / ${totalSteps}`}
      </div>

      {selectedOption === null && stepData && (
        <div className="timer-container">
          <div className="timer-text-container">
            <span>残り時間:</span>
            <span className={`timer-seconds ${isWarningTime ? "warning" : ""}`}>
              {timeLeft}
            </span>
            <span>秒</span>
          </div>
          <div className="timer-bar-bg">
            <div
              className={`timer-bar-fill ${isWarningTime ? "warning" : ""}`}
              style={{ width: `${(timeLeft / stepData.timeLimit) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      <div className={`teacher-area ${isTimeout ? "timeout-mode" : ""}`}>
        <div className={`teacher-label ${isTimeout ? "timeout-mode" : ""}`}>教師</div>
        <p className={getTeacherSpeechClass()}>
          {getTeacherSpeech()}
        </p>
      </div>

      {selectedOption === null && stepData ? (
        <div className="options-container">
          {stepData.options.map((option, index) => (
            <button
              key={index}
              className="option-btn"
              onClick={() => onSelectOption(index)}
              type="button"
            >
              {index + 1}. {option}
            </button>
          ))}
        </div>
      ) : (
        <div className="options-container" style={{ marginTop: "12px" }}>
          <div className="feedback-box">
            {isTimeout ? (
              <>
                {stepData && <div>選択肢: 「{stepData.options[0]}」</div>}
                <div className="feedback-alert">※ 制限時間内に応答がなかったため、自動的に選択されました。</div>
              </>
            ) : (
              stepData && <div>選択肢: 「{stepData.options[selectedOption!]}」</div>
            )}
          </div>

          <div className="feedback-timer" style={{ textAlign: "center", marginTop: "16px", color: "#a63e3e", fontSize: "0.9rem" }}>
            次の質問まで: <span style={{ fontWeight: "bold" }}>{feedbackTimeLeft}</span> 秒
          </div>

          <button
            className="btn-primary"
            onClick={onNextStep}
            type="button"
            disabled={isStatic}
            style={{ marginTop: "16px", alignSelf: "center" }}
          >
            {currentStep < totalSteps - 1 ? "次へ進む" : "面談を終える"}
          </button>
        </div>
      )}
    </>
  );
}
