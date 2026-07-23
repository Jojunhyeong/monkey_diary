"use client";

import { Banana, CloudOff, PenLine, Shirt } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import {
  isOnboardingComplete,
  ONBOARDING_EVENT,
  setOnboardingComplete,
} from "@/services/onboarding.service";

const slides = [
  {
    icon: PenLine,
    eyebrow: "STEP 1",
    title: "오늘을 남겨요",
    description: "타이핑과 손글씨 중 그날 편한 방법으로 마음을 기록할 수 있어요.",
  },
  {
    icon: Shirt,
    eyebrow: "STEP 2",
    title: "오늘의 나를 만들어요",
    description: "옷 사진을 고르면 기기 안의 목업 분석이 비슷한 아바타 코디를 찾아줘요.",
  },
  {
    icon: Banana,
    eyebrow: "STEP 3",
    title: "몽이와 함께해요",
    description: "꾸준히 기록해 바나나를 받고, 반려 원숭이 몽이와 작은 방을 꾸며보세요.",
  },
  {
    icon: CloudOff,
    eyebrow: "STEP 4",
    title: "기기에 안전하게 보관해요",
    description:
      "현재 기록은 이 기기에 저장돼요. 브라우저 데이터를 지우면 사라질 수 있으니 중요한 기록은 설정에서 백업해 주세요.",
  },
];

function subscribe(callback: () => void) {
  window.addEventListener(ONBOARDING_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(ONBOARDING_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function OnboardingGate() {
  const complete = useSyncExternalStore(subscribe, isOnboardingComplete, () => true);
  const [index, setIndex] = useState(0);
  if (complete) return null;
  const slide = slides[index];
  const Icon = slide.icon;
  return (
    <div className="onboarding-backdrop" role="presentation">
      <section
        aria-describedby="onboarding-description"
        aria-labelledby="onboarding-title"
        aria-modal="true"
        className="onboarding-card"
        role="dialog"
      >
        <button
          className="onboarding-skip"
          onClick={() => setOnboardingComplete(true)}
          type="button"
        >
          건너뛰기
        </button>
        <div className={`onboarding-illustration onboarding-illustration--${index + 1}`}>
          <Icon aria-hidden="true" />
          <span aria-hidden="true">🍌</span>
        </div>
        <p className="section-kicker">{slide.eyebrow}</p>
        <h1 id="onboarding-title">{slide.title}</h1>
        <p id="onboarding-description">{slide.description}</p>
        <div aria-label={`총 ${slides.length}단계 중 ${index + 1}단계`} className="onboarding-dots">
          {slides.map((item, dotIndex) => (
            <span className={dotIndex === index ? "active" : ""} key={item.title} />
          ))}
        </div>
        <div className="onboarding-actions">
          <button
            disabled={index === 0}
            onClick={() => setIndex((value) => Math.max(0, value - 1))}
            type="button"
          >
            이전
          </button>
          <button
            className="primary"
            onClick={() => {
              if (index === slides.length - 1) setOnboardingComplete(true);
              else setIndex((value) => value + 1);
            }}
            type="button"
          >
            {index === slides.length - 1 ? "시작하기" : "다음"}
          </button>
        </div>
      </section>
    </div>
  );
}

