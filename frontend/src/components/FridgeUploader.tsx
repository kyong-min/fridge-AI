"use client";

import { useRef, useState } from "react";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/heic"];

/* ── SMEG 스타일 냉장고 (좌우 양문) ──────────────────────── */
export default function FridgeUploader({ onUpload }: { onUpload: (file: File) => void }) {
  const inputRef   = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen]     = useState(false);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview]   = useState<string | null>(null);

  function handleFile(file: File) {
    if (!ACCEPTED.includes(file.type)) { alert("JPG · PNG · WEBP · HEIC 형식만 지원합니다."); return; }
    setPreview(URL.createObjectURL(file));
    onUpload(file);
  }

  function openFridge() {
    setIsOpen(true);
    setTimeout(() => inputRef.current?.click(), 650);
  }

  /* 치수 */
  const W = 300, H = 460, R = 48;
  const HW = W / 2;   // 각 문 너비

  const bodyGrad = "radial-gradient(ellipse at 38% 28%, #9CB040 0%, #7A8C2C 45%, #526018 100%)";
  const doorGrad = "radial-gradient(ellipse at 38% 30%, #A0B840 0%, #80961E 55%, #4E5A14 100%)";
  const chromeFg = "linear-gradient(to bottom, #DDE8F0 0%, #96A8B8 20%, #CCD8E0 45%, #607888 68%, #A8B8C4 85%, #C8D8E4 100%)";

  const doorBase: React.CSSProperties = {
    position: "absolute", top: 0, height: H,
    overflow: "hidden", zIndex: 2,
    cursor: isOpen ? "default" : "pointer",
  };

  /* 세로 핸들 */
  function Handle({ side }: { side: "left" | "right" }) {
    return (
      <div style={{
        position: "absolute", top: "30%",
        [side === "right" ? "right" : "left"]: 10,
        width: 12, height: "40%", borderRadius: 6,
        background: chromeFg,
        boxShadow: "0 5px 14px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.6)",
      }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 10,
          borderRadius: "6px 6px 0 0",
          background: "linear-gradient(to bottom, #808898, #A0B0B8)" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 10,
          borderRadius: "0 0 6px 6px",
          background: "linear-gradient(to top, #808898, #A0B0B8)" }} />
      </div>
    );
  }

  return (
    <div
      style={{ width: W, margin: "0 auto", position: "relative" }}
      onDragOver={e => { e.preventDefault(); setDragging(true); if (!isOpen) setIsOpen(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
    >
      {/* ── 냉장고 외장 ── */}
      <div style={{
        width: W, height: H, position: "relative",
        filter: "drop-shadow(0 24px 48px rgba(0,0,0,0.5))",
      }}>

        {/* 본체 (뒤쪽) — 올리브 그린 */}
        <div style={{
          position: "absolute", inset: 0,
          borderRadius: R,
          background: bodyGrad,
          boxShadow: "inset 0 2px 0 rgba(255,255,255,0.25), inset 2px 0 8px rgba(255,255,255,0.1)",
        }} />

        {/* 내부 (문이 열리면 보임) */}
        <div style={{
          position: "absolute", inset: 6,
          borderRadius: R - 6,
          background: dragging
            ? "linear-gradient(180deg, #1A3818 0%, #122810 100%)"
            : "linear-gradient(180deg, #1E3E1A 0%, #142C10 100%)",
          boxShadow: "inset 0 4px 20px rgba(0,0,0,0.6)",
          overflow: "hidden", transition: "background 300ms",
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", gap: 12,
          cursor: isOpen && !preview ? "pointer" : "default",
        }}
        onClick={() => isOpen && !preview && inputRef.current?.click()}>
          {/* 선반 */}
          <div style={{ position: "absolute", top: "35%", left: 12, right: 12,
            height: 4, background: "rgba(255,255,255,0.12)", borderRadius: 2 }} />
          <div style={{ position: "absolute", top: "60%", left: 12, right: 12,
            height: 4, background: "rgba(255,255,255,0.12)", borderRadius: 2 }} />
          {/* 가운데 세로 분리선 (안쪽) */}
          <div style={{ position: "absolute", top: 12, bottom: 12, left: "50%",
            width: 1, background: "rgba(255,255,255,0.08)" }} />

          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="냉장고 사진" style={{
              width: "72%", height: "60%", objectFit: "cover",
              borderRadius: 16, boxShadow: "0 4px 20px rgba(0,0,0,0.6)",
            }} />
          ) : (
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: 10,
              pointerEvents: "none",
            }}>
              <div style={{
                width: 52, height: 52, borderRadius: 16,
                background: "rgba(120,200,100,0.15)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="26" height="26" fill="none" stroke="#6DBD50" strokeWidth={1.75} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M2.25 18h19.5"/>
                </svg>
              </div>
              <p style={{ color: "#7DC860", fontWeight: 800, fontSize: 14, margin: 0 }}>사진 넣기</p>
              <p style={{ color: "rgba(100,180,80,0.5)", fontSize: 11, margin: 0 }}>클릭 또는 드래그</p>
            </div>
          )}
        </div>

        {/* ════════════════════════════════
            왼쪽 문 — 왼쪽으로 열림
        ════════════════════════════════ */}
        <div
          onClick={!isOpen ? openFridge : undefined}
          style={{
            ...doorBase,
            left: 0, width: HW,
            transformOrigin: "0% 50%",
            transform: isOpen
              ? "perspective(700px) rotateY(-86deg)"
              : "perspective(700px) rotateY(0deg)",
            transition: "transform 0.7s cubic-bezier(0.34, 1.26, 0.64, 1)",
            pointerEvents: isOpen ? "none" : "auto",
          }}
        >
          <div style={{
            width: "100%", height: "100%",
            borderRadius: `${R}px 0 0 ${R}px`,
            background: doorGrad,
            boxShadow: "inset 0 3px 0 rgba(255,255,255,0.3), inset -1px 0 6px rgba(0,0,0,0.25)",
            position: "relative",
          }}>
            {/* 환기 슬롯 */}
            <div style={{ position: "absolute", top: 22, left: "16%", display: "flex", gap: 7 }}>
              {[1,2].map(i => (
                <div key={i} style={{ width: 20, height: 7, borderRadius: 3.5,
                  background: "rgba(0,0,0,0.35)", boxShadow: "inset 0 1px 2px rgba(0,0,0,0.5)" }} />
              ))}
            </div>

            {/* 세로 핸들 — 오른쪽 edge */}
            <Handle side="right" />

            {/* 광택 하이라이트 */}
            <div style={{
              position: "absolute", top: "12%", left: "14%",
              width: "36%", height: "55%",
              background: "radial-gradient(ellipse at 35% 30%, rgba(255,255,255,0.32) 0%, transparent 65%)",
              pointerEvents: "none",
            }} />

            {/* 오른쪽 edge 그림자 (문 중앙 경계) */}
            <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: 6,
              background: "linear-gradient(90deg, transparent, rgba(0,0,0,0.3))" }} />
          </div>
        </div>

        {/* ════════════════════════════════
            오른쪽 문 — 오른쪽으로 열림
        ════════════════════════════════ */}
        <div
          onClick={!isOpen ? openFridge : undefined}
          style={{
            ...doorBase,
            left: HW, width: HW,
            transformOrigin: "100% 50%",
            transform: isOpen
              ? "perspective(700px) rotateY(86deg)"
              : "perspective(700px) rotateY(0deg)",
            transition: "transform 0.7s cubic-bezier(0.34, 1.26, 0.64, 1) 0.07s",
            pointerEvents: isOpen ? "none" : "auto",
          }}
        >
          <div style={{
            width: "100%", height: "100%",
            borderRadius: `0 ${R}px ${R}px 0`,
            background: doorGrad,
            boxShadow: "inset 0 3px 0 rgba(255,255,255,0.1), inset 1px 0 6px rgba(0,0,0,0.25)",
            position: "relative",
          }}>
            {/* 세로 핸들 — 왼쪽 edge */}
            <Handle side="left" />

            {/* 큰 광택 하이라이트 */}
            <div style={{
              position: "absolute", top: "15%", right: "14%",
              width: "42%", height: "55%",
              background: "radial-gradient(ellipse at 65% 25%, rgba(255,255,255,0.28) 0%, transparent 60%)",
              pointerEvents: "none",
            }} />
            {/* 작은 하이라이트 */}
            <div style={{
              position: "absolute", top: "55%", right: "14%",
              width: "18%", height: "25%",
              background: "radial-gradient(ellipse, rgba(255,255,255,0.15) 0%, transparent 70%)",
              pointerEvents: "none",
            }} />

            {/* 왼쪽 edge 그림자 (문 중앙 경계) */}
            <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: 6,
              background: "linear-gradient(90deg, rgba(0,0,0,0.3), transparent)" }} />
          </div>
        </div>

        {/* 냉장고 발 */}
        {[20, W - 44].map(x => (
          <div key={x} style={{
            position: "absolute", bottom: -10, left: x, width: 24, height: 14,
            borderRadius: "0 0 6px 6px",
            background: "linear-gradient(180deg, #3A3A3A, #1A1A1A)",
            boxShadow: "0 4px 8px rgba(0,0,0,0.4)",
          }} />
        ))}
      </div>

      {/* 힌트 텍스트 */}
      <p style={{
        textAlign: "center", fontSize: 12, fontWeight: 600,
        color: "rgba(255,255,255,0.5)", marginTop: 20, letterSpacing: "0.03em",
      }}>
        {isOpen
          ? (preview ? "사진이 냉장고에 들어갔어요" : "안쪽을 클릭하거나 사진을 드래그하세요")
          : "냉장고를 클릭해서 열어보세요"}
      </p>

      <input ref={inputRef} type="file" accept={ACCEPTED.join(",")}
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
        style={{ display: "none" }} />
    </div>
  );
}
