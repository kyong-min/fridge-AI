"use client";

import { useState, useRef } from "react";
import type { Recipe } from "@/lib/types";

interface Props {
  recipe: Recipe;
  index: number;
}

const HEADER_COLORS = [
  { bg: "var(--teal)",   text: "var(--white)", accent: "rgba(0,0,0,0.14)" },
  { bg: "var(--red)",    text: "var(--white)", accent: "rgba(0,0,0,0.14)" },
  { bg: "var(--yellow)", text: "var(--text)",  accent: "rgba(0,0,0,0.09)" },
  { bg: "var(--terra)",  text: "var(--white)", accent: "rgba(0,0,0,0.14)" },
  { bg: "#4A7A5A",       text: "var(--white)", accent: "rgba(0,0,0,0.14)" },
];

export default function RecipeCard({ recipe, index }: Props) {
  const [expanded, setExpanded] = useState(false);
  const { bg, text, accent } = HEADER_COLORS[index % HEADER_COLORS.length];
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function onMove(e: React.MouseEvent) {
    const r = cardRef.current?.getBoundingClientRect();
    if (!r) return;
    const nx = (e.clientX - r.left - r.width  / 2) / r.width;
    const ny = (e.clientY - r.top  - r.height / 2) / r.height;
    setTilt({ x: ny * -4, y: nx * 4 });
  }

  return (
    <div ref={cardRef}
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className="card fade-up"
      style={{
        boxShadow: "6px 6px 0 var(--terra-dk)",
        borderRadius: 20,
        animationDelay: `${index * 100}ms`,
        transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: tilt.x === 0 ? "transform 500ms cubic-bezier(0.34,1.56,0.64,1)" : "transform 80ms",
        willChange: "transform",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}>

      {/* ── 컬러 헤더 ── */}
      <div style={{
        background: bg, color: text,
        padding: "22px 20px 18px",
        position: "relative", overflow: "hidden",
        flexShrink: 0,
      }}>
        {/* ghost number */}
        <span style={{
          position: "absolute", right: 10, top: -6,
          fontSize: "6rem", fontWeight: 900, lineHeight: 1,
          letterSpacing: "-0.05em", opacity: 0.12,
          pointerEvents: "none", userSelect: "none",
        }}>
          {String(index + 1).padStart(2, "0")}
        </span>

        <span style={{ fontSize: "0.55rem", fontWeight: 700, letterSpacing: "0.14em",
          textTransform: "uppercase", opacity: 0.55 }}>
          RECIPE {String(index + 1).padStart(2, "0")}
        </span>

        <h3 style={{ fontWeight: 900, fontSize: "1.15rem", lineHeight: 1.2,
          letterSpacing: "-0.02em", margin: "6px 0 8px", paddingRight: 60 }}>
          {recipe.name}
        </h3>

        <p style={{ fontSize: 12, opacity: 0.8, lineHeight: 1.55,
          display: "-webkit-box", WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {recipe.description}
        </p>

        {/* badges */}
        <div style={{ display: "flex", gap: 7, marginTop: 12, flexWrap: "wrap" }}>
          <span style={{
            background: accent, borderRadius: 100,
            padding: "5px 12px", fontSize: "0.63rem", fontWeight: 700, letterSpacing: "0.07em",
          }}>
            {recipe.cooking_time}
          </span>
          {recipe.calories != null && (
            <span style={{
              background: accent, borderRadius: 100,
              padding: "5px 12px", fontSize: "0.63rem", fontWeight: 700, letterSpacing: "0.07em",
            }}>
              {recipe.calories} KCAL
            </span>
          )}
        </div>
      </div>

      {/* ── 카드 바디 ── */}
      <div style={{ padding: "16px 18px 18px", flex: 1, display: "flex", flexDirection: "column" }}>

        {/* 재료 */}
        <span style={{ fontSize: "0.55rem", fontWeight: 700, letterSpacing: "0.1em",
          textTransform: "uppercase", color: "var(--text-mid)" }}>재료</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
          {recipe.required_ingredients.slice(0, 6).map((item) => (
            <span key={item} style={{
              background: "var(--cream-dk)", color: "var(--text)",
              borderRadius: 100, padding: "4px 11px", fontSize: 12, fontWeight: 600,
            }}>
              {item}
            </span>
          ))}
          {recipe.required_ingredients.length > 6 && (
            <span style={{
              background: "var(--cream-dk)", color: "var(--text-mid)",
              borderRadius: 100, padding: "4px 11px", fontSize: 12, fontWeight: 600,
            }}>
              +{recipe.required_ingredients.length - 6}
            </span>
          )}
        </div>

        {/* 알레르기 */}
        {recipe.allergens.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
            {recipe.allergens.map((a) => (
              <span key={a} style={{
                background: "var(--red-lt)", color: "var(--red)",
                borderRadius: 100, padding: "4px 11px", fontSize: 12, fontWeight: 700,
              }}>
                ⚠ {a}
              </span>
            ))}
          </div>
        )}

        {/* 구분선 */}
        <div style={{ margin: "14px 0 0", height: 1, background: "var(--cream-dk)" }} />

        {/* 조리 순서 토글 */}
        <button
          onClick={() => setExpanded(p => !p)}
          style={{
            marginTop: 12, width: "100%",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "11px 15px", borderRadius: 14,
            fontWeight: 800, fontSize: 13, letterSpacing: "-0.01em",
            background: "var(--cream-dk)", color: "var(--text)",
            border: "none", cursor: "pointer", transition: "background 150ms",
          }}
          onMouseOver={e => (e.currentTarget as HTMLButtonElement).style.background = "#E0D0A8"}
          onMouseOut={e => (e.currentTarget as HTMLButtonElement).style.background = "var(--cream-dk)"}
        >
          <span>조리 순서 <strong>{recipe.steps.length}단계</strong></span>
          <svg style={{ width: 16, height: 16, flexShrink: 0,
            transform: expanded ? "rotate(180deg)" : "none", transition: "transform 200ms" }}
            fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {expanded && (
          <ol style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}
            className="fade-up">
            {recipe.steps.map((step, i) => (
              <li key={i} style={{ display: "flex", gap: 12, fontSize: 13, color: "var(--text)" }}>
                <span style={{
                  width: 24, height: 24, flexShrink: 0, marginTop: 1,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  borderRadius: "50%", fontSize: 11, fontWeight: 900,
                  background: "var(--terra)", color: "white",
                  boxShadow: "0 2px 6px rgba(168,90,53,0.35)",
                }}>
                  {i + 1}
                </span>
                <span style={{ lineHeight: 1.65 }}>{step}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
