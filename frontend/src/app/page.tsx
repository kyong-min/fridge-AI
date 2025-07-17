"use client";

import { useState, useEffect, useRef } from "react";
import FridgeUploader from "@/components/FridgeUploader";
import IngredientTags from "@/components/IngredientTags";
import RecipeCard from "@/components/RecipeCard";
import SurveyStep from "@/components/SurveyStep";
import {
  TomatoChar, CarrotChar, EggChar, BroccoliChar, GarlicChar,
  WatermelonChar, EggplantChar, MushroomChar, PepperChar, LemonChar, CucumberChar,
} from "@/components/FoodCharacters";
import { analyzeFridge, getRecipes } from "@/lib/api";
import type { Recipe, Step, SurveyData } from "@/lib/types";

/* ════════════════════════════════════════════════════════
   훅
════════════════════════════════════════════════════════ */

/** 마우스 위치를 부드럽게 lerp (0–1 정규화) */
function useSmoothMouse() {
  const target = useRef({ x: 0.5, y: 0.5 });
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 });
  useEffect(() => {
    let raf: number;
    const onMove = (e: MouseEvent) => {
      target.current = { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight };
    };
    const tick = () => {
      setPos(p => ({
        x: p.x + (target.current.x - p.x) * 0.07,
        y: p.y + (target.current.y - p.y) * 0.07,
      }));
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { window.removeEventListener("mousemove", onMove); cancelAnimationFrame(raf); };
  }, []);
  return pos;
}

/** 커서 실제 위치 (지연 없음) */
function useRawMouse() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  useEffect(() => {
    const h = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", h, { passive: true });
    return () => window.removeEventListener("mousemove", h);
  }, []);
  return pos;
}

/* ════════════════════════════════════════════════════════
   커스텀 커서
════════════════════════════════════════════════════════ */
function CustomCursor() {
  const pos   = useRawMouse();
  const [hov, setHov] = useState(false);

  useEffect(() => {
    const over = (e: MouseEvent) => setHov(!!(e.target as Element).closest("button,a,[data-hover]"));
    const out  = () => setHov(false);
    window.addEventListener("mouseover", over);
    window.addEventListener("mouseout", out);
    return () => { window.removeEventListener("mouseover", over); window.removeEventListener("mouseout", out); };
  }, []);

  return (
    <>
      <div style={{
        position: "fixed", left: pos.x, top: pos.y, zIndex: 9999, pointerEvents: "none",
        width: hov ? 48 : 22, height: hov ? 48 : 22, borderRadius: "50%",
        border: "2px solid white", transform: "translate(-50%,-50%)",
        transition: "width 180ms, height 180ms",
        mixBlendMode: "difference",
      }} />
      <div style={{
        position: "fixed", left: pos.x, top: pos.y, zIndex: 9999, pointerEvents: "none",
        width: 6, height: 6, borderRadius: "50%", background: "white",
        transform: "translate(-50%,-50%)", mixBlendMode: "difference",
      }} />
    </>
  );
}

/* ════════════════════════════════════════════════════════
   주방 배경
════════════════════════════════════════════════════════ */
function KitchenScene({ mx, my }: { mx: number; my: number }) {
  const px = (mx - 0.5) * -20;
  const py = (my - 0.5) * -10;
  return (
    <div style={{
      position: "fixed", inset: "-6%", zIndex: 0, overflow: "hidden",
      transform: `translate(${px}px,${py}px)`,
      transition: "transform 700ms cubic-bezier(0.25,0.1,0.25,1)",
      willChange: "transform",
    }}>
      {/* 천장 */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "16%",
        background: "linear-gradient(180deg, #1E0C04 0%, #2E1408 100%)" }} />

      {/* 벽 — 테라코타 타일 */}
      <div style={{
        position: "absolute", top: "16%", left: 0, right: 0, bottom: "34%",
        backgroundColor: "#B85830",
        backgroundImage: `
          linear-gradient(rgba(230,195,165,0.4) 2px, transparent 2px),
          linear-gradient(90deg, rgba(230,195,165,0.4) 2px, transparent 2px)
        `,
        backgroundSize: "88px 88px",
      }}>
        {/* 천장에서 오는 따뜻한 빛 */}
        <div style={{ position: "absolute", inset: 0,
          background: "radial-gradient(ellipse at 50% -5%, rgba(255,170,60,0.55) 0%, transparent 55%)",
          pointerEvents: "none" }} />
        {/* 창문 빛 (왼쪽) */}
        <div style={{ position: "absolute", inset: 0,
          background: "radial-gradient(ellipse at -10% 30%, rgba(255,220,120,0.25) 0%, transparent 45%)",
          pointerEvents: "none" }} />

        {/* 하부 싱크대 캐비닛 */}
        <div style={{
          position: "absolute", bottom: 0, left: "2%", right: "2%", height: "42%",
          background: "linear-gradient(180deg, #5A3010 0%, #3E1E08 100%)",
          borderRadius: "6px 6px 0 0",
          boxShadow: "inset 0 6px 20px rgba(0,0,0,0.5)",
        }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              position: "absolute", top: "14%", bottom: "14%",
              left: `${9 + i * 32}%`, width: "25%",
              border: "2px solid rgba(0,0,0,0.35)", borderRadius: 5,
            }}>
              <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)",
                width: 10, height: 10, borderRadius: "50%",
                background: "linear-gradient(135deg, #C8A860, #806830)",
                boxShadow: "0 1px 4px rgba(0,0,0,0.5)" }} />
            </div>
          ))}
        </div>
      </div>

      {/* 카운터탑 */}
      <div style={{
        position: "absolute", bottom: "34%", left: 0, right: 0, height: "5.5%",
        background: "linear-gradient(180deg, #1A0C06 0%, #100806 100%)",
        boxShadow: "0 6px 28px rgba(0,0,0,0.7)",
        zIndex: 2,
      }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2,
          background: "linear-gradient(90deg, transparent, rgba(255,180,80,0.5), transparent)" }} />
      </div>

      {/* 바닥 */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, height: "34%",
        backgroundColor: "#4A2810",
        backgroundImage: `
          linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px),
          linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px)
        `,
        backgroundSize: "110px 55px",
      }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "30%",
          background: "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, transparent 100%)" }} />
      </div>

      {/* 가장자리 비네트 */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background: "radial-gradient(ellipse at 50% 48%, transparent 35%, rgba(0,0,0,0.72) 100%)",
      }} />
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   떠다니는 캐릭터들 (배경)
════════════════════════════════════════════════════════ */
/* 각 캐릭터: 위치·크기·3D 기울기·무중력 애니메이션 번호·패럴랙스 계수 */
const FLOATERS = [
  { C: TomatoChar,     vx:  7, vy: 11, size: 140, an:  1, dur: "8.4s",  del: "0s",   pf: 30, rx:  12, ry: -18 },
  { C: CarrotChar,     vx: 83, vy: 15, size: 118, an:  2, dur: "11.2s", del: "0.7s", pf: 44, rx:  -8, ry:  22 },
  { C: EggChar,        vx: 46, vy: 73, size: 130, an:  3, dur: "9.6s",  del: "1.4s", pf: 24, rx:  20, ry:  10 },
  { C: BroccoliChar,   vx:  9, vy: 58, size: 158, an:  4, dur: "13.0s", del: "0.4s", pf: 38, rx: -15, ry: -12 },
  { C: GarlicChar,     vx: 88, vy: 63, size: 106, an:  5, dur: "10.4s", del: "1.1s", pf: 28, rx:   8, ry: -25 },
  { C: TomatoChar,     vx: 28, vy: 85, size:  94, an:  6, dur: "13.8s", del: "0.2s", pf: 20, rx: -20, ry:  15 },
  { C: CarrotChar,     vx: 72, vy: 40, size: 100, an:  7, dur: "9.2s",  del: "1.9s", pf: 40, rx:  15, ry:  -8 },
  { C: EggChar,        vx: 61, vy:  6, size: 110, an:  8, dur: "11.8s", del: "0.6s", pf: 26, rx: -10, ry:  20 },
  { C: BroccoliChar,   vx: 93, vy: 84, size:  84, an:  9, dur: "14.6s", del: "1.6s", pf: 18, rx:  18, ry: -15 },
  { C: GarlicChar,     vx:  2, vy: 87, size:  88, an: 10, dur: "10.8s", del: "1.0s", pf: 34, rx: -12, ry:   8 },
  { C: WatermelonChar, vx: 50, vy:  5, size: 160, an: 11, dur: "12.4s", del: "0.3s", pf: 36, rx: -10, ry:  20 },
  { C: EggplantChar,   vx: 18, vy: 35, size: 120, an: 12, dur: "9.8s",  del: "1.2s", pf: 42, rx:  15, ry: -15 },
  { C: MushroomChar,   vx: 76, vy: 25, size: 128, an: 13, dur: "11.6s", del: "0.9s", pf: 32, rx: -18, ry:  10 },
  { C: PepperChar,     vx: 35, vy: 50, size: 110, an: 14, dur: "10.2s", del: "1.7s", pf: 28, rx:  12, ry: -22 },
  { C: LemonChar,      vx: 65, vy: 90, size: 130, an: 15, dur: "13.4s", del: "0.5s", pf: 22, rx: -16, ry:  18 },
  { C: CucumberChar,   vx: 90, vy: 42, size: 100, an: 16, dur: "8.8s",  del: "1.3s", pf: 38, rx:  20, ry: -10 },
  { C: WatermelonChar, vx:  3, vy: 72, size:  90, an: 17, dur: "14.0s", del: "0.8s", pf: 24, rx: -14, ry:  12 },
  { C: MushroomChar,   vx: 55, vy: 30, size:  96, an: 18, dur: "9.4s",  del: "1.5s", pf: 30, rx:   8, ry: -20 },
  { C: LemonChar,      vx: 24, vy: 10, size: 142, an: 19, dur: "12.0s", del: "0.1s", pf: 46, rx: -22, ry:  14 },
  { C: PepperChar,     vx: 78, vy: 75, size:  86, an: 20, dur: "11.4s", del: "1.8s", pf: 20, rx:  18, ry: -16 },
];

function FloatingChars({ mx, my }: { mx: number; my: number }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none" }}>
      {FLOATERS.map(({ C, vx, vy, size, an, dur, del, pf, rx, ry }, i) => (
        /* 레이어 1: 패럴랙스 위치 */
        <div key={i} style={{
          position: "absolute",
          left: `${vx}%`, top: `${vy}%`,
          transform: `translate(${(mx - 0.5) * -pf}px, ${(my - 0.5) * -pf}px)`,
          transition: "transform 700ms cubic-bezier(0.25,0.1,0.25,1)",
        }}>
          {/* 레이어 2: 무중력 드리프트 애니메이션 */}
          <div style={{ animation: `drift-${an} ${dur} ease-in-out ${del} infinite` }}>
            {/* 레이어 3: 3D 기울기 + 반투명 */}
            <div style={{
              transform: `perspective(500px) rotateX(${rx}deg) rotateY(${ry}deg)`,
              opacity: 0.26,
              filter: "drop-shadow(0 20px 48px rgba(0,0,0,0.6))",
            }}>
              <C style={{ width: size, height: size }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   마그네틱 버튼
════════════════════════════════════════════════════════ */
function MagneticBtn({ children, onClick, disabled, style: s }: {
  children: React.ReactNode; onClick?: () => void;
  disabled?: boolean; style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [off, setOff] = useState({ x: 0, y: 0 });
  function onMove(e: React.MouseEvent) {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setOff({ x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.3 });
  }
  return (
    <button ref={ref} onClick={onClick} disabled={disabled}
      onMouseMove={onMove} onMouseLeave={() => setOff({ x: 0, y: 0 })}
      style={{
        ...s,
        transform: `translate(${off.x}px,${off.y}px)`,
        transition: off.x === 0
          ? "transform 500ms cubic-bezier(0.34,1.56,0.64,1), opacity 150ms"
          : "transform 80ms, opacity 150ms",
      }}>
      {children}
    </button>
  );
}

/* ════════════════════════════════════════════════════════
   분석 중 애니메이션 (귀여운 캐릭터 바운스)
════════════════════════════════════════════════════════ */
const ANALYZE_CHARS = [TomatoChar, WatermelonChar, LemonChar, EggChar, MushroomChar, PepperChar];

function AnalyzingChar({ label }: { label: string }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx(p => (p + 1) % ANALYZE_CHARS.length), 700);
    return () => clearInterval(t);
  }, []);
  const C = ANALYZE_CHARS[idx];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center",
      gap: 24, padding: "72px 0" }}>
      <div style={{ position: "relative" }}>
        {/* 그림자 타원 */}
        <div style={{
          position: "absolute", bottom: -8, left: "50%",
          transform: "translateX(-50%)",
          width: 70, height: 14, borderRadius: "50%",
          background: "rgba(0,0,0,0.3)",
          animation: "shadowPulse 0.6s ease-in-out infinite",
        }} />
        <div style={{ animation: "analyzeBounce 0.6s ease-in-out infinite" }}>
          <C style={{ width: 100, height: 100 }} />
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <p style={{ fontWeight: 900, fontSize: 22, color: "white",
          letterSpacing: "-0.02em", margin: 0 }}>{label}</p>
        <div style={{ display: "flex", gap: 7 }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: 9, height: 9, borderRadius: "50%",
              background: "rgba(255,255,255,0.75)",
              animation: `dotBounce 1.2s ease-in-out ${i * 0.2}s infinite`,
            }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   스켈레톤 & 스피너
════════════════════════════════════════════════════════ */
function SkeletonCard() {
  return (
    <div style={{ background: "var(--cream)", borderRadius: 24,
      boxShadow: "5px 5px 0 var(--terra-dk)", overflow: "hidden" }}>
      <div className="skeleton" style={{ height: 110 }} />
      <div style={{ padding: "16px 20px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-1/2" />
        <div style={{ display: "flex", gap: 7, marginTop: 4 }}>
          {[1,2,3].map(i => <div key={i} className="skeleton h-6 w-16 rounded-full" />)}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   글래스 패널 (콘텐츠 가독성)
════════════════════════════════════════════════════════ */
function GlassPanel({ children, style: s }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      background: "rgba(30,10,0,0.45)", backdropFilter: "blur(16px)",
      borderRadius: 28, border: "1px solid rgba(255,255,255,0.1)",
      boxShadow: "0 8px 48px rgba(0,0,0,0.5)",
      ...s,
    }}>
      {children}
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   메인
════════════════════════════════════════════════════════ */
export default function Home() {
  const mouse = useSmoothMouse();
  const [step, setStep]               = useState<Step>("upload");
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [recipes, setRecipes]         = useState<Recipe[]>([]);
  const [error, setError]             = useState<string | null>(null);
  const [survey, setSurvey]           = useState<SurveyData>({ equipment: [], allergies: [], dietary: [] });

  async function handleUpload(file: File) {
    setError(null); setStep("analyzing");
    try {
      const { ingredients: found } = await analyzeFridge(file);
      setIngredients(found); setStep("ingredients");
    } catch (e) { setError(e instanceof Error ? e.message : "분석 실패"); setStep("upload"); }
  }

  async function handleGetRecipes(surveyData: SurveyData) {
    setSurvey(surveyData);
    setError(null); setStep("loading-recipes");
    try {
      const { recipes: found } = await getRecipes(ingredients, surveyData);
      setRecipes(found); setStep("recipes");
    } catch (e) { setError(e instanceof Error ? e.message : "레시피 생성 실패"); setStep("survey"); }
  }

  function reset() { setStep("upload"); setIngredients([]); setRecipes([]); setError(null); setSurvey({ equipment: [], allergies: [], dietary: [] }); }

  return (
    <div style={{ minHeight: "100dvh", position: "relative" }}>

      {/* ── 레이어 0: 주방 배경 ── */}
      <KitchenScene mx={mouse.x} my={mouse.y} />

      {/* ── 레이어 1: 떠다니는 캐릭터들 ── */}
      <FloatingChars mx={mouse.x} my={mouse.y} />

      {/* ── 커스텀 커서 ── */}
      <CustomCursor />

      {/* ── 레이어 2: 헤더 ── */}
      <header style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        background: "rgba(20,8,0,0.6)", backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
      }}>
        <div style={{ maxWidth: 740, margin: "0 auto", padding: "0 24px", height: 56,
          display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button onClick={reset} style={{
            fontWeight: 900, color: "white", fontSize: 18, letterSpacing: "-0.02em",
            background: "none", border: "none", cursor: "none",
          }}>
            냉장고 파먹기
          </button>
          {step !== "upload" && (
            <button onClick={reset} style={{
              fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.1em",
              textTransform: "uppercase", color: "rgba(255,255,255,0.6)",
              background: "transparent", border: "1.5px solid rgba(255,255,255,0.25)",
              borderRadius: 100, padding: "6px 14px", cursor: "none",
            }}>
              처음부터
            </button>
          )}
        </div>
      </header>

      {/* ── 레이어 3: 메인 콘텐츠 ── */}
      <main style={{ maxWidth: 740, margin: "0 auto", padding: "72px 24px 100px", position: "relative", zIndex: 10 }}>

        {/* 에러 */}
        {error && (
          <GlassPanel style={{ marginBottom: 16, padding: "12px 16px",
            background: "rgba(180,40,20,0.35)", border: "1.5px solid rgba(224,75,58,0.4)",
            color: "white", fontSize: 14, fontWeight: 600 }}>
            {error}
          </GlassPanel>
        )}

        {/* ══════ UPLOAD ══════ */}
        {step === "upload" && (
          <div style={{ paddingTop: 20, animation: "fadeUp 400ms ease" }}>

            {/* 타이포 */}
            <GlassPanel style={{ padding: "28px 32px 24px", marginBottom: 32 }}>
              <span style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.14em",
                textTransform: "uppercase", color: "rgba(255,255,255,0.4)" }}>
                AI RECIPE
              </span>
              <h1 style={{
                fontSize: "clamp(2.6rem, 9.5vw, 5.2rem)", fontWeight: 900,
                lineHeight: 1, letterSpacing: "-0.04em", color: "white",
                margin: "10px 0 14px", whiteSpace: "nowrap",
                fontFamily: '"Noto Serif KR", serif',
              }}>
                냉장고 파먹기
              </h1>
              <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 14, lineHeight: 1.65 }}>
                냉장고 사진 한 장이면 충분해요.<br />AI가 재료를 읽고 오늘 메뉴를 정해드려요.
              </p>
            </GlassPanel>

            {/* SMEG 냉장고 */}
            <FridgeUploader onUpload={handleUpload} />

            {/* 단계 pills */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 28,
              justifyContent: "center" }}>
              {[{ n: "01", label: "사진 업로드" }, { n: "02", label: "재료 확인" }, { n: "03", label: "선호 설정" }, { n: "04", label: "레시피 추천" }]
                .map(({ n, label }) => (
                  <div key={n} style={{
                    display: "flex", alignItems: "center", gap: 7,
                    padding: "8px 14px", borderRadius: 100,
                    background: "rgba(0,0,0,0.3)", backdropFilter: "blur(8px)",
                    border: "1px solid rgba(255,255,255,0.12)",
                  }}>
                    <span style={{ fontSize: "0.55rem", fontWeight: 700, letterSpacing: "0.1em",
                      textTransform: "uppercase", color: "rgba(255,255,255,0.35)" }}>{n}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.75)" }}>{label}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ══════ ANALYZING ══════ */}
        {step === "analyzing" && (
          <GlassPanel style={{ marginTop: 20 }}>
            <AnalyzingChar label="재료 인식 중" />
          </GlassPanel>
        )}

        {/* ══════ INGREDIENTS ══════ */}
        {step === "ingredients" && (
          <div style={{ paddingTop: 20, display: "flex", flexDirection: "column",
            alignItems: "center", gap: 16, animation: "fadeUp 350ms ease" }}>
            <GlassPanel style={{ width: "100%", maxWidth: 540, padding: "24px 28px" }}>
              <span style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.12em",
                textTransform: "uppercase", color: "rgba(255,255,255,0.4)" }}>STEP 02</span>
              <h2 style={{ fontSize: "clamp(1.75rem,5vw,2.5rem)", fontWeight: 900,
                letterSpacing: "-0.02em", color: "white", margin: "6px 0 4px" }}>재료 확인</h2>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)" }}>
                빠진 재료 추가, 잘못된 건 삭제하세요
              </p>
            </GlassPanel>
            <IngredientTags
              ingredients={ingredients}
              onChange={setIngredients}
              onConfirm={() => setStep("survey")}
              onBack={reset}
            />
          </div>
        )}

        {/* ══════ SURVEY ══════ */}
        {step === "survey" && (
          <div style={{ paddingTop: 20, animation: "fadeUp 350ms ease" }}>
            <GlassPanel style={{ padding: "24px 28px", marginBottom: 24 }}>
              <span style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.12em",
                textTransform: "uppercase", color: "rgba(255,255,255,0.4)" }}>STEP 03</span>
              <h2 style={{ fontSize: "clamp(1.75rem,5vw,2.5rem)", fontWeight: 900,
                letterSpacing: "-0.02em", color: "white", margin: "6px 0 4px" }}>
                선호 &amp; 제한 설정
              </h2>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)" }}>
                조리 환경과 식이 조건을 알려주세요
              </p>
            </GlassPanel>
            <SurveyStep
              onConfirm={handleGetRecipes}
              onSkip={() => handleGetRecipes({ equipment: [], allergies: [], dietary: [] })}
            />
          </div>
        )}

        {/* ══════ LOADING RECIPES ══════ */}
        {step === "loading-recipes" && (
          <div style={{ paddingTop: 20, animation: "fadeUp 350ms ease" }}>
            <GlassPanel style={{ marginBottom: 20 }}>
              <AnalyzingChar label="레시피 생성 중" />
            </GlassPanel>
            {/* 가로 스켈레톤 */}
            <div style={{ display: "flex", gap: 16, overflowX: "hidden", margin: "0 -24px", padding: "4px 24px" }}>
              {[1,2,3].map(i => (
                <div key={i} style={{ flexShrink: 0, width: 300 }}><SkeletonCard /></div>
              ))}
            </div>
          </div>
        )}

        {/* ══════ RECIPES ══════ */}
        {step === "recipes" && (
          <div style={{ paddingTop: 20, animation: "fadeUp 350ms ease" }}>
            <GlassPanel style={{ padding: "24px 28px", marginBottom: 20 }}>
              <span style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.12em",
                textTransform: "uppercase", color: "rgba(255,255,255,0.4)" }}>
                TODAY&apos;S MENU
              </span>
              <h2 style={{ fontSize: "clamp(1.75rem,5vw,2.5rem)", fontWeight: 900,
                letterSpacing: "-0.02em", color: "white", margin: "6px 0 4px" }}>
                추천 레시피 {recipes.length}가지
              </h2>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)" }}>
                {ingredients.slice(0, 4).join(", ")}
                {ingredients.length > 4 ? ` 외 ${ingredients.length - 4}가지` : ""} 재료 기반
              </p>
            </GlassPanel>

            {/* ── 뷰포트 전체 너비 가로 카드 행 ── */}
            <div className="recipe-row" style={{
              display: "flex", gap: 12, alignItems: "stretch",
              overflowX: "auto",
              /* 컨테이너 max-width 탈출 → 뷰포트 꽉 채움 */
              width: "100vw",
              position: "relative",
              left: "50%",
              transform: "translateX(-50%)",
              padding: "4px 20px 20px",
              scrollSnapType: "x mandatory",
              WebkitOverflowScrolling: "touch",
              boxSizing: "border-box",
            }}>
              {recipes.map((recipe, i) => (
                <div key={`${recipe.name}-${i}`} style={{
                  flex: "1 1 0",
                  minWidth: 220,
                  maxWidth: 340,
                  scrollSnapAlign: "start",
                  display: "flex",
                }}>
                  <div style={{ width: "100%", display: "flex", flexDirection: "column" }}>
                    <RecipeCard recipe={recipe} index={i} />
                  </div>
                </div>
              ))}
            </div>

            <MagneticBtn onClick={reset} style={{
              marginTop: 24, width: "100%", padding: "16px",
              borderRadius: 20, fontWeight: 700, fontSize: 14, cursor: "none",
              border: "2px dashed rgba(255,255,255,0.3)",
              color: "rgba(255,255,255,0.6)", background: "transparent",
            }}>
              다른 냉장고 분석하기
            </MagneticBtn>
          </div>
        )}
      </main>

      <style>{`
        * { cursor: none !important; }
        /* ── 무중력 드리프트 (각 캐릭터 고유 경로) ── */
        @keyframes drift-1 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          22%  { transform: translate( 20px, -26px) rotate(  5deg); }
          48%  { transform: translate(  6px, -42px) rotate( -3deg); }
          74%  { transform: translate(-18px, -20px) rotate(  7deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-2 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          30%  { transform: translate(-26px,  18px) rotate( -6deg); }
          60%  { transform: translate( 14px, -34px) rotate(  4deg); }
          82%  { transform: translate( 24px,  10px) rotate( -3deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-3 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          18%  { transform: translate( 18px,  22px) rotate(  3deg); }
          52%  { transform: translate(-22px, -32px) rotate( -5deg); }
          76%  { transform: translate(  8px, -14px) rotate(  6deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-4 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          28%  { transform: translate(-30px, -20px) rotate( -4deg); }
          55%  { transform: translate( 20px, -38px) rotate(  7deg); }
          80%  { transform: translate( 26px,   8px) rotate( -2deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-5 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          38%  { transform: translate( 24px,  26px) rotate(  5deg); }
          65%  { transform: translate(-18px, -30px) rotate( -6deg); }
          88%  { transform: translate(-10px,  16px) rotate(  3deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-6 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          25%  { transform: translate(-20px,  30px) rotate( -7deg); }
          55%  { transform: translate( 28px,  12px) rotate(  4deg); }
          78%  { transform: translate( 10px, -24px) rotate( -3deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-7 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          42%  { transform: translate( 16px, -36px) rotate(  6deg); }
          68%  { transform: translate(-24px, -22px) rotate( -4deg); }
          85%  { transform: translate(  8px,  18px) rotate(  2deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-8 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          20%  { transform: translate(-28px, -14px) rotate( -5deg); }
          58%  { transform: translate( 20px, -40px) rotate(  7deg); }
          80%  { transform: translate( 28px,  -6px) rotate( -2deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-9 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          35%  { transform: translate( 22px,  20px) rotate(  4deg); }
          62%  { transform: translate(-16px, -28px) rotate( -6deg); }
          88%  { transform: translate(-22px,  12px) rotate(  5deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-10 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          30%  { transform: translate( 28px, -22px) rotate( -3deg); }
          55%  { transform: translate(  8px, -40px) rotate(  6deg); }
          82%  { transform: translate(-26px, -16px) rotate( -5deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-11 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          25%  { transform: translate( 22px,  28px) rotate(  4deg); }
          58%  { transform: translate(-30px, -18px) rotate( -7deg); }
          80%  { transform: translate( 10px, -32px) rotate(  3deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-12 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          32%  { transform: translate(-24px,  22px) rotate( -5deg); }
          60%  { transform: translate( 18px, -36px) rotate(  6deg); }
          85%  { transform: translate( 26px,  14px) rotate( -2deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-13 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          20%  { transform: translate( 30px, -16px) rotate(  5deg); }
          50%  { transform: translate( 12px, -42px) rotate( -4deg); }
          78%  { transform: translate(-22px, -24px) rotate(  7deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-14 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          40%  { transform: translate(-18px, -34px) rotate( -6deg); }
          65%  { transform: translate( 24px, -20px) rotate(  4deg); }
          88%  { transform: translate( 16px,  18px) rotate( -3deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-15 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          28%  { transform: translate( 20px,  32px) rotate(  3deg); }
          55%  { transform: translate(-28px,  10px) rotate( -5deg); }
          82%  { transform: translate( -8px, -38px) rotate(  6deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-16 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          35%  { transform: translate(-32px, -12px) rotate( -4deg); }
          62%  { transform: translate( 14px, -44px) rotate(  7deg); }
          84%  { transform: translate( 24px,   4px) rotate( -3deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-17 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          22%  { transform: translate( 26px, -20px) rotate(  5deg); }
          48%  { transform: translate(  4px, -38px) rotate( -6deg); }
          76%  { transform: translate(-20px, -10px) rotate(  4deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-18 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          30%  { transform: translate(-22px,  26px) rotate( -3deg); }
          56%  { transform: translate( 20px,  16px) rotate(  5deg); }
          80%  { transform: translate(  8px, -30px) rotate( -6deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-19 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          42%  { transform: translate( 18px, -40px) rotate(  4deg); }
          68%  { transform: translate(-26px, -26px) rotate( -5deg); }
          87%  { transform: translate(  6px,  12px) rotate(  3deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes drift-20 {
          0%   { transform: translate(  0px,   0px) rotate(  0deg); }
          25%  { transform: translate( 30px,  20px) rotate( -4deg); }
          52%  { transform: translate( -6px, -36px) rotate(  6deg); }
          78%  { transform: translate(-28px,  -8px) rotate( -3deg); }
          100% { transform: translate(  0px,   0px) rotate(  0deg); }
        }
        @keyframes analyzeBounce {
          0%, 100% { transform: translateY(0) scale(1); }
          50%       { transform: translateY(-22px) scale(1.08); }
        }
        @keyframes shadowPulse {
          0%, 100% { transform: translateX(-50%) scaleX(1); opacity: 0.4; }
          50%       { transform: translateX(-50%) scaleX(0.6); opacity: 0.15; }
        }
        @keyframes dotBounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40%           { transform: translateY(-9px); opacity: 1; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        /* 가로 스크롤 스크롤바 */
        .recipe-row { scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.3) transparent; }
        .recipe-row::-webkit-scrollbar { height: 4px; }
        .recipe-row::-webkit-scrollbar-track { background: transparent; }
        .recipe-row::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.3); border-radius: 2px; }
      `}</style>
    </div>
  );
}
