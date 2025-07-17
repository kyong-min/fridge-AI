"use client";

import type { CSSProperties } from "react";

type CharProps = { className?: string; style?: CSSProperties };

/* ── 음식 캐릭터 SVG 컴포넌트 ──────────────────────────────
   레퍼런스 클레이 스타일 : 그라디언트 + 굵은 아웃라인 + 표정
   각 캐릭터는 독립된 SVG, CSS float 애니메이션 적용
──────────────────────────────────────────────────────────── */

export function TomatoChar({ className = "", style }: CharProps) {
  return (
    <svg viewBox="0 0 100 120" className={className} style={style} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="tg" cx="38%" cy="35%" r="62%">
          <stop offset="0%" stopColor="#FF7055" />
          <stop offset="100%" stopColor="#C0251A" />
        </radialGradient>
        <radialGradient id="tg2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF8870" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#FF8870" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* 꼭지 */}
      <ellipse cx="38" cy="20" rx="10" ry="5" fill="#3A9E3A" transform="rotate(-30 38 20)" />
      <ellipse cx="62" cy="18" rx="9" ry="4" fill="#4DB84D" transform="rotate(20 62 18)" />
      <rect x="47" y="14" width="6" height="18" rx="3" fill="#2D7A2D" />
      {/* 몸통 */}
      <circle cx="50" cy="68" r="44" fill="url(#tg)" stroke="#A01A10" strokeWidth="2.5" />
      {/* 하이라이트 */}
      <ellipse cx="36" cy="50" rx="12" ry="10" fill="url(#tg2)" />
      {/* 눈 */}
      <ellipse cx="37" cy="63" rx="7" ry="8" fill="white" />
      <ellipse cx="63" cy="63" rx="7" ry="8" fill="white" />
      <circle cx="39" cy="65" r="4.5" fill="#1a1a1a" />
      <circle cx="65" cy="65" r="4.5" fill="#1a1a1a" />
      <circle cx="40.5" cy="63.5" r="1.5" fill="white" />
      <circle cx="66.5" cy="63.5" r="1.5" fill="white" />
      {/* 입 */}
      <path d="M 37 78 Q 50 88 63 78" stroke="#8B1A10" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* 볼터치 */}
      <circle cx="30" cy="74" r="6" fill="#FF4040" opacity="0.3" />
      <circle cx="70" cy="74" r="6" fill="#FF4040" opacity="0.3" />
    </svg>
  );
}

export function CarrotChar({ className = "", style }: CharProps) {
  return (
    <svg viewBox="0 0 100 130" className={className} style={style} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFAA44" />
          <stop offset="100%" stopColor="#E06010" />
        </linearGradient>
      </defs>
      {/* 잎사귀 */}
      <ellipse cx="30" cy="22" rx="14" ry="6" fill="#3DB84D" transform="rotate(-45 30 22)" />
      <ellipse cx="50" cy="12" rx="12" ry="5" fill="#4DC85D" transform="rotate(-10 50 12)" />
      <ellipse cx="68" cy="20" rx="13" ry="6" fill="#3DB84D" transform="rotate(40 68 20)" />
      <rect x="46" y="10" width="8" height="30" rx="4" fill="#2A8A2A" />
      {/* 몸통 */}
      <path d="M 25 42 Q 15 90 50 118 Q 85 90 75 42 Q 60 36 50 36 Q 38 36 25 42 Z" fill="url(#cg)" stroke="#C05000" strokeWidth="2" />
      {/* 질감 선 */}
      <path d="M 28 60 Q 50 56 72 60" stroke="#E07020" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M 26 76 Q 50 72 74 76" stroke="#E07020" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M 29 92 Q 50 89 71 92" stroke="#E07020" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* 눈 */}
      <ellipse cx="38" cy="52" rx="7" ry="8" fill="white" />
      <ellipse cx="62" cy="52" rx="7" ry="8" fill="white" />
      <circle cx="40" cy="54" r="4.5" fill="#1a1a1a" />
      <circle cx="64" cy="54" r="4.5" fill="#1a1a1a" />
      <circle cx="41.5" cy="52.5" r="1.5" fill="white" />
      <circle cx="65.5" cy="52.5" r="1.5" fill="white" />
      {/* 입 — 웃음 */}
      <path d="M 38 66 Q 50 76 62 66" stroke="#A04000" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function EggChar({ className = "", style }: CharProps) {
  return (
    <svg viewBox="0 0 100 120" className={className} style={style} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="eg" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFDE0" />
          <stop offset="100%" stopColor="#F0D870" />
        </radialGradient>
        <radialGradient id="eg2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="yolk" cx="40%" cy="35%" r="62%">
          <stop offset="0%" stopColor="#FFD040" />
          <stop offset="100%" stopColor="#E8A010" />
        </radialGradient>
      </defs>
      {/* 흰자 (계란 형태) */}
      <ellipse cx="50" cy="65" rx="38" ry="48" fill="url(#eg)" stroke="#D4B840" strokeWidth="2" />
      {/* 하이라이트 */}
      <ellipse cx="36" cy="46" rx="12" ry="9" fill="url(#eg2)" />
      {/* 노른자 */}
      <circle cx="50" cy="68" r="20" fill="url(#yolk)" stroke="#C89000" strokeWidth="1.5" />
      <ellipse cx="44" cy="62" rx="6" ry="5" fill="#FFE060" opacity="0.6" />
      {/* 눈 */}
      <ellipse cx="38" cy="60" rx="6" ry="7" fill="white" />
      <ellipse cx="62" cy="60" rx="6" ry="7" fill="white" />
      <circle cx="40" cy="62" r="4" fill="#1a1a1a" />
      <circle cx="64" cy="62" r="4" fill="#1a1a1a" />
      <circle cx="41.5" cy="60.5" r="1.5" fill="white" />
      <circle cx="65.5" cy="60.5" r="1.5" fill="white" />
      {/* 눈썹 — 행복한 표정 */}
      <path d="M 33 53 Q 38 50 43 53" stroke="#A08020" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M 57 53 Q 62 50 67 53" stroke="#A08020" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* 입 */}
      <path d="M 38 74 Q 50 83 62 74" stroke="#A08020" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function BroccoliChar({ className = "", style }: CharProps) {
  return (
    <svg viewBox="0 0 110 130" className={className} style={style} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bg1" cx="38%" cy="35%" r="62%">
          <stop offset="0%" stopColor="#78D458" />
          <stop offset="100%" stopColor="#2A7A1A" />
        </radialGradient>
        <radialGradient id="bg2" cx="38%" cy="35%" r="62%">
          <stop offset="0%" stopColor="#62C040" />
          <stop offset="100%" stopColor="#1E6010" />
        </radialGradient>
      </defs>
      {/* 줄기 */}
      <rect x="43" y="85" width="24" height="38" rx="12" fill="#5A9A3A" stroke="#3A7A1A" strokeWidth="2" />
      {/* 송이들 */}
      <circle cx="30" cy="62" r="26" fill="url(#bg2)" stroke="#1A5010" strokeWidth="2" />
      <circle cx="80" cy="60" r="24" fill="url(#bg2)" stroke="#1A5010" strokeWidth="2" />
      <circle cx="55" cy="48" r="30" fill="url(#bg1)" stroke="#1A5010" strokeWidth="2.5" />
      {/* 질감 점 */}
      <circle cx="48" cy="38" r="4" fill="#1A6010" opacity="0.5" />
      <circle cx="62" cy="34" r="3.5" fill="#1A6010" opacity="0.5" />
      <circle cx="40" cy="50" r="3" fill="#1A6010" opacity="0.4" />
      {/* 눈 (가운데 송이에) */}
      <ellipse cx="44" cy="54" rx="7" ry="8" fill="white" />
      <ellipse cx="66" cy="54" rx="7" ry="8" fill="white" />
      <circle cx="46" cy="56" r="4.5" fill="#1a1a1a" />
      <circle cx="68" cy="56" r="4.5" fill="#1a1a1a" />
      <circle cx="47.5" cy="54.5" r="1.5" fill="white" />
      <circle cx="69.5" cy="54.5" r="1.5" fill="white" />
      {/* 입 */}
      <path d="M 42 68 Q 55 78 68 68" stroke="#1A5010" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* 볼 */}
      <circle cx="36" cy="64" r="5" fill="#50C030" opacity="0.4" />
      <circle cx="74" cy="64" r="5" fill="#50C030" opacity="0.4" />
    </svg>
  );
}

export function WatermelonChar({ className = "", style }: CharProps) {
  return (
    <svg viewBox="0 0 130 90" className={className} style={style} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="wmr" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FF5566" />
          <stop offset="100%" stopColor="#CC2233" />
        </radialGradient>
      </defs>
      {/* 초록 껍질 */}
      <path d="M 8 82 Q 65 2 122 82 Z" fill="#2E8B2E" stroke="#1A6A1A" strokeWidth="2.5"/>
      {/* 흰 속껍질 */}
      <path d="M 15 78 Q 65 12 115 78 Z" fill="white"/>
      {/* 빨간 과육 */}
      <path d="M 22 74 Q 65 20 108 74 Z" fill="url(#wmr)"/>
      {/* 씨앗 */}
      {[[48,56],[65,50],[82,56],[56,65],[74,65]].map(([x,y],i) => (
        <ellipse key={i} cx={x} cy={y} rx="3.5" ry="2.5" fill="#111" transform={`rotate(-20 ${x} ${y})`}/>
      ))}
      {/* 눈 */}
      <ellipse cx="51" cy="52" rx="8" ry="9" fill="white"/>
      <ellipse cx="79" cy="52" rx="8" ry="9" fill="white"/>
      <circle cx="53" cy="54" r="5" fill="#1a1a1a"/>
      <circle cx="81" cy="54" r="5" fill="#1a1a1a"/>
      <circle cx="54.5" cy="52.5" r="1.8" fill="white"/>
      <circle cx="82.5" cy="52.5" r="1.8" fill="white"/>
      {/* 웃는 입 */}
      <path d="M 52 68 Q 65 78 78 68" stroke="#991122" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      {/* 볼 */}
      <circle cx="40" cy="65" r="6" fill="#FF3344" opacity="0.3"/>
      <circle cx="90" cy="65" r="6" fill="#FF3344" opacity="0.3"/>
    </svg>
  );
}

export function EggplantChar({ className = "", style }: CharProps) {
  return (
    <svg viewBox="0 0 90 130" className={className} style={style} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="epg" cx="38%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#9B59B6"/>
          <stop offset="100%" stopColor="#5B2D8E"/>
        </radialGradient>
        <radialGradient id="epg2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C077DD" stopOpacity="0.5"/>
          <stop offset="100%" stopColor="#C077DD" stopOpacity="0"/>
        </radialGradient>
      </defs>
      {/* 꼭지 */}
      <ellipse cx="38" cy="20" rx="12" ry="5" fill="#2D7A2D" transform="rotate(-30 38 20)"/>
      <ellipse cx="58" cy="18" rx="10" ry="4" fill="#3A9A3A" transform="rotate(25 58 18)"/>
      <rect x="42" y="12" width="7" height="22" rx="3.5" fill="#2A7A2A"/>
      {/* 몸통 */}
      <ellipse cx="45" cy="82" rx="34" ry="42" fill="url(#epg)" stroke="#4A1A7A" strokeWidth="2.5"/>
      {/* 하이라이트 */}
      <ellipse cx="32" cy="62" rx="12" ry="16" fill="url(#epg2)"/>
      {/* 눈 */}
      <ellipse cx="34" cy="76" rx="7" ry="8" fill="white"/>
      <ellipse cx="56" cy="76" rx="7" ry="8" fill="white"/>
      <circle cx="36" cy="78" r="4.5" fill="#1a1a1a"/>
      <circle cx="58" cy="78" r="4.5" fill="#1a1a1a"/>
      <circle cx="37.5" cy="76.5" r="1.5" fill="white"/>
      <circle cx="59.5" cy="76.5" r="1.5" fill="white"/>
      {/* 입 */}
      <path d="M 34 90 Q 45 100 56 90" stroke="#3A1A5A" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <circle cx="27" cy="84" r="5" fill="#B040D0" opacity="0.3"/>
      <circle cx="63" cy="84" r="5" fill="#B040D0" opacity="0.3"/>
    </svg>
  );
}

export function MushroomChar({ className = "", style }: CharProps) {
  return (
    <svg viewBox="0 0 110 120" className={className} style={style} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="mg" cx="40%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#E84040"/>
          <stop offset="100%" stopColor="#A01818"/>
        </radialGradient>
      </defs>
      {/* 갓 */}
      <path d="M 8 65 Q 10 15 55 10 Q 100 15 102 65 Z" fill="url(#mg)" stroke="#801010" strokeWidth="2.5"/>
      {/* 흰 점 */}
      {[[30,32],[60,25],[78,42],[42,52],[68,55],[25,52]].map(([x,y],i) => (
        <circle key={i} cx={x} cy={y} r={i===0||i===2?7:5} fill="white" opacity="0.9"/>
      ))}
      {/* 갓 하이라이트 */}
      <ellipse cx="38" cy="30" rx="14" ry="10" fill="rgba(255,255,255,0.2)"/>
      {/* 줄기 */}
      <path d="M 32 65 Q 28 110 55 112 Q 82 110 78 65 Z" fill="#FEFAEA" stroke="#D8C890" strokeWidth="2"/>
      {/* 눈 */}
      <ellipse cx="43" cy="80" rx="7" ry="8" fill="white"/>
      <ellipse cx="67" cy="80" rx="7" ry="8" fill="white"/>
      <circle cx="45" cy="82" r="4.5" fill="#1a1a1a"/>
      <circle cx="69" cy="82" r="4.5" fill="#1a1a1a"/>
      <circle cx="46.5" cy="80.5" r="1.5" fill="white"/>
      <circle cx="70.5" cy="80.5" r="1.5" fill="white"/>
      {/* 입 */}
      <path d="M 43 94 Q 55 103 67 94" stroke="#B08840" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    </svg>
  );
}

export function PepperChar({ className = "", style }: CharProps) {
  return (
    <svg viewBox="0 0 110 130" className={className} style={style} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="ppg" cx="38%" cy="28%" r="65%">
          <stop offset="0%" stopColor="#FF7020"/>
          <stop offset="100%" stopColor="#CC2800"/>
        </radialGradient>
      </defs>
      {/* 꼭지 */}
      <rect x="49" y="8" width="7" height="22" rx="3.5" fill="#2A7A2A"/>
      <ellipse cx="38" cy="18" rx="10" ry="4" fill="#3A9A3A" transform="rotate(-25 38 18)"/>
      <ellipse cx="68" cy="16" rx="9" ry="4" fill="#2D8A2D" transform="rotate(20 68 16)"/>
      {/* 메인 몸통 (3엽) */}
      <path d="M 25 48 Q 15 90 30 115 Q 55 125 55 125 Q 55 125 80 115 Q 95 90 85 48 Q 70 38 55 36 Q 38 36 25 48 Z"
        fill="url(#ppg)" stroke="#AA2000" strokeWidth="2.5"/>
      {/* 중간 선 (3엽 구분) */}
      <path d="M 55 36 Q 50 70 52 120" stroke="#CC3800" strokeWidth="1.5" fill="none" opacity="0.5"/>
      <path d="M 25 48 Q 38 55 36 115" stroke="#CC3800" strokeWidth="1" fill="none" opacity="0.4"/>
      <path d="M 85 48 Q 72 55 74 115" stroke="#CC3800" strokeWidth="1" fill="none" opacity="0.4"/>
      {/* 하이라이트 */}
      <ellipse cx="38" cy="60" rx="10" ry="18" fill="rgba(255,255,255,0.22)"/>
      {/* 눈 */}
      <ellipse cx="40" cy="68" rx="7" ry="8" fill="white"/>
      <ellipse cx="66" cy="68" rx="7" ry="8" fill="white"/>
      <circle cx="42" cy="70" r="4.5" fill="#1a1a1a"/>
      <circle cx="68" cy="70" r="4.5" fill="#1a1a1a"/>
      <circle cx="43.5" cy="68.5" r="1.5" fill="white"/>
      <circle cx="69.5" cy="68.5" r="1.5" fill="white"/>
      {/* 입 */}
      <path d="M 40 83 Q 53 93 66 83" stroke="#991800" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    </svg>
  );
}

export function LemonChar({ className = "", style }: CharProps) {
  return (
    <svg viewBox="0 0 120 100" className={className} style={style} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="lg" cx="40%" cy="35%" r="62%">
          <stop offset="0%" stopColor="#FFE840"/>
          <stop offset="100%" stopColor="#D4A010"/>
        </radialGradient>
        <radialGradient id="lg2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFF80" stopOpacity="0.6"/>
          <stop offset="100%" stopColor="#FFFF80" stopOpacity="0"/>
        </radialGradient>
      </defs>
      {/* 잎 */}
      <ellipse cx="56" cy="14" rx="12" ry="6" fill="#3A9A2A" transform="rotate(-20 56 14)"/>
      <path d="M 56 14 Q 50 20 60 28" stroke="#2A8A1A" strokeWidth="2" fill="none"/>
      {/* 몸통 — 레몬 형태 (좌우 뾰족) */}
      <path d="M 12 50 Q 18 20 60 18 Q 108 20 112 50 Q 108 80 60 82 Q 18 80 12 50 Z"
        fill="url(#lg)" stroke="#C09000" strokeWidth="2.5"/>
      {/* 왼쪽 뾰족한 끝 */}
      <path d="M 12 50 Q 4 46 2 50 Q 4 54 12 50 Z" fill="#D4A010"/>
      {/* 오른쪽 뾰족한 끝 */}
      <path d="M 112 50 Q 120 46 118 50 Q 120 54 112 50 Z" fill="#C09000"/>
      {/* 하이라이트 */}
      <ellipse cx="40" cy="36" rx="14" ry="10" fill="url(#lg2)"/>
      {/* 눈 */}
      <ellipse cx="44" cy="46" rx="7" ry="8" fill="white"/>
      <ellipse cx="72" cy="46" rx="7" ry="8" fill="white"/>
      <circle cx="46" cy="48" r="4.5" fill="#1a1a1a"/>
      <circle cx="74" cy="48" r="4.5" fill="#1a1a1a"/>
      <circle cx="47.5" cy="46.5" r="1.5" fill="white"/>
      <circle cx="75.5" cy="46.5" r="1.5" fill="white"/>
      {/* 입 */}
      <path d="M 44 61 Q 58 71 72 61" stroke="#A07800" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    </svg>
  );
}

export function CucumberChar({ className = "", style }: CharProps) {
  return (
    <svg viewBox="0 0 80 150" className={className} style={style} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cug" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2D8A20"/>
          <stop offset="50%" stopColor="#4AAA30"/>
          <stop offset="100%" stopColor="#2D8A20"/>
        </linearGradient>
      </defs>
      {/* 꽃 꼭지 */}
      {[-30,-10,10,30].map((rot,i) => (
        <ellipse key={i} cx="40" cy="16" rx="8" ry="4" fill="#FFEE40" transform={`rotate(${rot} 40 16)`}/>
      ))}
      <circle cx="40" cy="16" r="5" fill="#FFA020"/>
      {/* 몸통 */}
      <path d="M 15 24 Q 10 90 14 138 Q 40 148 66 138 Q 70 90 65 24 Q 55 18 40 16 Q 25 18 15 24 Z"
        fill="url(#cug)" stroke="#1A6A10" strokeWidth="2.5"/>
      {/* 세로 줄무늬 */}
      {[22,32,48,58].map(x => (
        <path key={x} d={`M ${x} 28 Q ${x+2} 90 ${x} 136`} stroke="#3A9A28" strokeWidth="2.5" fill="none" opacity="0.5"/>
      ))}
      {/* 작은 돌기들 */}
      {[[18,45],[62,52],[16,70],[64,78],[18,96],[62,100]].map(([x,y],i) => (
        <circle key={i} cx={x} cy={y} r="3.5" fill="#1A6A10"/>
      ))}
      {/* 눈 */}
      <ellipse cx="31" cy="72" rx="7" ry="8" fill="white"/>
      <ellipse cx="51" cy="72" rx="7" ry="8" fill="white"/>
      <circle cx="33" cy="74" r="4.5" fill="#1a1a1a"/>
      <circle cx="53" cy="74" r="4.5" fill="#1a1a1a"/>
      <circle cx="34.5" cy="72.5" r="1.5" fill="white"/>
      <circle cx="54.5" cy="72.5" r="1.5" fill="white"/>
      {/* 웃음 */}
      <path d="M 31 86 Q 41 95 51 86" stroke="#155010" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    </svg>
  );
}

export function GarlicChar({ className = "", style }: CharProps) {
  return (
    <svg viewBox="0 0 100 120" className={className} style={style} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="gg" cx="38%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#FFFFF0" />
          <stop offset="100%" stopColor="#D8C8A0" />
        </radialGradient>
      </defs>
      {/* 줄기/잎 */}
      <path d="M 50 20 Q 42 10 36 5" stroke="#6AAA3A" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M 50 20 Q 58 10 64 5" stroke="#6AAA3A" strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="46" y="10" width="8" height="30" rx="4" fill="#5A9A2A" />
      {/* 몸통 — 마늘 형태 */}
      <ellipse cx="50" cy="75" rx="38" ry="40" fill="url(#gg)" stroke="#B8A870" strokeWidth="2.5" />
      {/* 마늘 세로 선 */}
      <path d="M 50 36 Q 46 55 48 110" stroke="#C8B880" strokeWidth="1.5" fill="none" />
      <path d="M 50 36 Q 54 55 52 110" stroke="#C8B880" strokeWidth="1.5" fill="none" />
      <path d="M 36 44 Q 28 65 32 100" stroke="#C8B880" strokeWidth="1" fill="none" />
      <path d="M 64 44 Q 72 65 68 100" stroke="#C8B880" strokeWidth="1" fill="none" />
      {/* 눈 */}
      <ellipse cx="38" cy="68" rx="7" ry="8" fill="white" />
      <ellipse cx="62" cy="68" rx="7" ry="8" fill="white" />
      <circle cx="40" cy="70" r="4.5" fill="#1a1a1a" />
      <circle cx="64" cy="70" r="4.5" fill="#1a1a1a" />
      <circle cx="41.5" cy="68.5" r="1.5" fill="white" />
      <circle cx="65.5" cy="68.5" r="1.5" fill="white" />
      {/* 눈썹 — 의심스러운 표정 */}
      <path d="M 32 59 Q 38 56 44 59" stroke="#A09050" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M 56 59 Q 62 56 68 59" stroke="#A09050" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* 입 */}
      <path d="M 40 83 Q 50 79 60 83" stroke="#A09050" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}
