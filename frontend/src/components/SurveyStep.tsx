"use client";

import { useState } from "react";
import type { SurveyData } from "@/lib/types";

interface Props {
  onConfirm: (data: SurveyData) => void;
  onSkip: () => void;
}

const EQUIPMENT_OPTIONS = [
  "프라이팬", "냄비", "전자레인지", "에어프라이기", "오븐",
  "압력솥", "찜기", "전기밥솥", "블렌더/믹서", "그릴/불판",
];

const ALLERGY_OPTIONS = [
  "견과류", "유제품", "계란", "밀/글루텐", "갑각류",
  "생선", "대두/콩", "땅콩", "돼지고기", "복숭아",
];

const DIETARY_OPTIONS = [
  "채식", "비건", "할랄", "코셔", "저염",
  "저칼로리", "글루텐 프리", "당뇨 식단",
];

const TERRA = "#C8714A";

function toggle(arr: string[], value: string): string[] {
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
}

export default function SurveyStep({ onConfirm, onSkip }: Props) {
  const [equipment, setEquipment] = useState<string[]>(["프라이팬", "냄비", "전자레인지"]);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [dietary, setDietary] = useState<string[]>([]);

  function handleConfirm() {
    onConfirm({ equipment, allergies, dietary });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── 조리 도구 ── */}
      <div style={{
        background: "rgba(30,10,0,0.45)",
        backdropFilter: "blur(16px)",
        borderRadius: 28,
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 8px 48px rgba(0,0,0,0.5)",
        padding: "24px 24px 20px",
      }}>
        <span style={{
          fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.14em",
          textTransform: "uppercase", color: "rgba(255,255,255,0.4)",
        }}>
          KITCHEN EQUIPMENT
        </span>
        <h3 style={{
          fontWeight: 800, fontSize: "1.1rem", color: "white",
          margin: "6px 0 16px", letterSpacing: "-0.01em",
        }}>
          사용 가능한 조리 도구
        </h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {EQUIPMENT_OPTIONS.map((item) => {
            const selected = equipment.includes(item);
            return (
              <button
                key={item}
                onClick={() => setEquipment((p) => toggle(p, item))}
                style={{
                  display: "flex", alignItems: "center", gap: 7,
                  padding: "9px 16px", borderRadius: 100,
                  border: selected
                    ? `2px solid ${TERRA}`
                    : "2px solid rgba(255,255,255,0.18)",
                  background: selected
                    ? `${TERRA}22`
                    : "rgba(255,255,255,0.06)",
                  color: selected ? TERRA : "rgba(255,255,255,0.75)",
                  fontWeight: 700, fontSize: 13,
                  cursor: "none",
                  transition: "all 150ms",
                  letterSpacing: "-0.01em",
                }}
              >
                {selected && (
                  <svg
                    width={13} height={13} viewBox="0 0 24 24"
                    fill="none" stroke={TERRA} strokeWidth={3}
                    strokeLinecap="round" strokeLinejoin="round"
                    style={{ flexShrink: 0 }}
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 알레르기 ── */}
      <div style={{
        background: "rgba(30,10,0,0.45)",
        backdropFilter: "blur(16px)",
        borderRadius: 28,
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 8px 48px rgba(0,0,0,0.5)",
        padding: "24px 24px 20px",
      }}>
        <span style={{
          fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.14em",
          textTransform: "uppercase", color: "rgba(255,255,255,0.4)",
        }}>
          FOOD ALLERGIES
        </span>
        <h3 style={{
          fontWeight: 800, fontSize: "1.1rem", color: "white",
          margin: "6px 0 16px", letterSpacing: "-0.01em",
        }}>
          알레르기 제외 식재료
        </h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {ALLERGY_OPTIONS.map((item) => {
            const selected = allergies.includes(item);
            return (
              <button
                key={item}
                onClick={() => setAllergies((p) => toggle(p, item))}
                style={{
                  display: "flex", alignItems: "center", gap: 9,
                  padding: "9px 16px 9px 10px", borderRadius: 100,
                  border: "2px solid transparent",
                  background: selected
                    ? `${TERRA}22`
                    : "rgba(255,255,255,0.06)",
                  color: selected ? TERRA : "rgba(255,255,255,0.75)",
                  fontWeight: 700, fontSize: 13,
                  cursor: "none",
                  transition: "all 150ms",
                  letterSpacing: "-0.01em",
                  outline: selected ? `2px solid ${TERRA}` : "2px solid rgba(255,255,255,0.18)",
                  outlineOffset: "-2px",
                }}
              >
                {/* Circle indicator */}
                <span style={{
                  width: 18, height: 18, borderRadius: "50%", flexShrink: 0,
                  border: selected ? `2px solid ${TERRA}` : "2px solid rgba(255,255,255,0.4)",
                  background: selected ? TERRA : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 150ms",
                }}>
                  {selected && (
                    <svg
                      width={9} height={9} viewBox="0 0 24 24"
                      fill="none" stroke="white" strokeWidth={3.5}
                      strokeLinecap="round" strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </span>
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 식이 제한 ── */}
      <div style={{
        background: "rgba(30,10,0,0.45)",
        backdropFilter: "blur(16px)",
        borderRadius: 28,
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 8px 48px rgba(0,0,0,0.5)",
        padding: "24px 24px 20px",
      }}>
        <span style={{
          fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.14em",
          textTransform: "uppercase", color: "rgba(255,255,255,0.4)",
        }}>
          DIETARY PREFERENCES
        </span>
        <h3 style={{
          fontWeight: 800, fontSize: "1.1rem", color: "white",
          margin: "6px 0 16px", letterSpacing: "-0.01em",
        }}>
          식이 제한 / 선호
        </h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {DIETARY_OPTIONS.map((item) => {
            const selected = dietary.includes(item);
            return (
              <button
                key={item}
                onClick={() => setDietary((p) => toggle(p, item))}
                style={{
                  display: "flex", alignItems: "center", gap: 9,
                  padding: "9px 16px 9px 10px", borderRadius: 100,
                  border: "2px solid transparent",
                  background: selected
                    ? `${TERRA}22`
                    : "rgba(255,255,255,0.06)",
                  color: selected ? TERRA : "rgba(255,255,255,0.75)",
                  fontWeight: 700, fontSize: 13,
                  cursor: "none",
                  transition: "all 150ms",
                  letterSpacing: "-0.01em",
                  outline: selected ? `2px solid ${TERRA}` : "2px solid rgba(255,255,255,0.18)",
                  outlineOffset: "-2px",
                }}
              >
                {/* Circle indicator */}
                <span style={{
                  width: 18, height: 18, borderRadius: "50%", flexShrink: 0,
                  border: selected ? `2px solid ${TERRA}` : "2px solid rgba(255,255,255,0.4)",
                  background: selected ? TERRA : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 150ms",
                }}>
                  {selected && (
                    <svg
                      width={9} height={9} viewBox="0 0 24 24"
                      fill="none" stroke="white" strokeWidth={3.5}
                      strokeLinecap="round" strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </span>
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── CTA ── */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, paddingBottom: 8 }}>
        <button
          onClick={handleConfirm}
          style={{
            width: "100%", padding: "17px 24px",
            borderRadius: 20, fontWeight: 800, fontSize: 15,
            background: TERRA, color: "white",
            border: "none", cursor: "none",
            letterSpacing: "-0.01em",
            boxShadow: `0 6px 28px ${TERRA}66`,
            transition: "opacity 150ms, transform 150ms",
          }}
          onMouseOver={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "0.9"; }}
          onMouseOut={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "1"; }}
        >
          레시피 추천받기 →
        </button>
        <button
          onClick={onSkip}
          style={{
            background: "none", border: "none",
            color: "rgba(255,255,255,0.4)",
            fontWeight: 600, fontSize: 13,
            cursor: "none", letterSpacing: "-0.01em",
            textDecoration: "underline", textUnderlineOffset: 3,
            transition: "color 150ms",
          }}
          onMouseOver={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.7)"; }}
          onMouseOut={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.4)"; }}
        >
          건너뛰기
        </button>
      </div>
    </div>
  );
}
