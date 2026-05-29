"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { scenarioData } from "./scenario";
import StaticNoise from "./components/StaticNoise";
import WaitingScreen from "./components/WaitingScreen";
import ConversationScreen from "./components/ConversationScreen";
import EndingScreen from "./components/EndingScreen";

type ScreenType = "waiting" | "conversation" | "ending";

const STATIC_DURATION_MS = 700;

export default function Home() {
  const [screen, setScreen] = useState<ScreenType>("waiting");
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(8);
  const [feedbackTimeLeft, setFeedbackTimeLeft] = useState<number>(4);
  const [isTimeout, setIsTimeout] = useState<boolean>(false);
  const [timeoutCount, setTimeoutCount] = useState<number>(0);

  // Flicker animation states
  const [isFlickering, setIsFlickering] = useState<boolean>(false);

  // Blackout climax state
  const [isBlackout, setIsBlackout] = useState<boolean>(false);

  // Static noise overlay state
  const [isStatic, setIsStatic] = useState<boolean>(false);
  const pendingActionRef = useRef<(() => void) | null>(null);

  const stepData = scenarioData[currentStep];

  // Fire static, run action after it fades
  const triggerStaticThen = useCallback((action: () => void) => {
    pendingActionRef.current = action;
    setIsStatic(true);
    setTimeout(() => {
      setIsStatic(false);
      pendingActionRef.current?.();
      pendingActionRef.current = null;
    }, STATIC_DURATION_MS);
  }, []);

  // Initialize and Reset Game
  const handleStart = useCallback(() => {
    triggerStaticThen(() => {
      setCurrentStep(0);
      setSelectedOption(null);
      setTimeLeft(scenarioData[0].timeLimit);
      setFeedbackTimeLeft(4);
      setIsTimeout(false);
      setTimeoutCount(0);
      setIsFlickering(true);
      setIsBlackout(false);
      setScreen("conversation");
    });
  }, [triggerStaticThen]);

  const handleSelectOption = useCallback((index: number) => {
    setSelectedOption(index);
    setFeedbackTimeLeft(4);
  }, []);

  const handleNextStep = useCallback(() => {
    triggerStaticThen(() => {
      setIsFlickering(true);
      if (currentStep < scenarioData.length - 1) {
        const nextStep = currentStep + 1;
        setCurrentStep(nextStep);
        setSelectedOption(null);
        setIsTimeout(false);
        setTimeLeft(scenarioData[nextStep].timeLimit);
      } else {
        setScreen("ending");
      }
    });
  }, [currentStep, triggerStaticThen]);

  // Timer Effect (For options selection)
  useEffect(() => {
    if (screen !== "conversation" || selectedOption !== null || isStatic) {
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setSelectedOption(0);
          setIsTimeout(true);
          setTimeoutCount((c) => c + 1);
          setFeedbackTimeLeft(4);

          if (typeof window !== "undefined") {
            document.body.classList.add("flash-red");
            setTimeout(() => {
              document.body.classList.remove("flash-red");
            }, 800);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [screen, selectedOption, currentStep, isStatic]);

  // Timer Effect (For reading teacher's reaction - 4 seconds)
  useEffect(() => {
    if (screen !== "conversation" || selectedOption === null || isStatic) {
      return;
    }

    const timer = setInterval(() => {
      setFeedbackTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleNextStep();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [screen, selectedOption, isStatic, handleNextStep]);

  // Flicker Reset Effect
  useEffect(() => {
    if (isFlickering) {
      const resetFlicker = setTimeout(() => {
        setIsFlickering(false);
      }, 600);
      return () => clearTimeout(resetFlicker);
    }
  }, [isFlickering]);

  // Blackout Trigger Effect on Ending Screen
  useEffect(() => {
    if (screen === "ending") {
      const blackoutTimer = setTimeout(() => {
        setIsBlackout(true);
      }, 4000);
      return () => clearTimeout(blackoutTimer);
    }
  }, [screen]);

  return (
    <main className="main-wrapper">
      <div className="mendan-card">
        <h1 className="mendan-title">二者面談</h1>

        {screen === "waiting" && (
          <WaitingScreen onStart={handleStart} isStatic={isStatic} />
        )}

        {screen === "conversation" && stepData && (
          <ConversationScreen
            currentStep={currentStep}
            totalSteps={scenarioData.length}
            stepData={stepData}
            selectedOption={selectedOption}
            timeLeft={timeLeft}
            feedbackTimeLeft={feedbackTimeLeft}
            isTimeout={isTimeout}
            isFlickering={isFlickering}
            isStatic={isStatic}
            onSelectOption={handleSelectOption}
            onNextStep={handleNextStep}
          />
        )}

        {screen === "ending" && <EndingScreen />}
      </div>

      <StaticNoise active={isStatic} />

      <div className={`blackout-screen ${isBlackout ? "active" : ""}`}>
        <div className="blackout-text">指示があるまで待機してください</div>
      </div>
    </main>
  );
}
