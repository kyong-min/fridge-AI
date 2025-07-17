"use client";

import { useState } from "react";

interface Props {
  ingredients: string[];
  onChange: (v: string[]) => void;
  onConfirm: () => void;
  onBack: () => void;
}

const TAG_COLORS = ["tag-0", "tag-1", "tag-2", "tag-3"];

export default function IngredientTags({ ingredients, onChange, onConfirm, onBack }: Props) {
  const [input, setInput] = useState("");

  function add() {
    const t = input.trim();
    if (t && !ingredients.includes(t)) onChange([...ingredients, t]);
    setInput("");
  }

  function remove(item: string) {
    onChange(ingredients.filter((i) => i !== item));
  }

  return (
    <div className="w-full max-w-lg flex flex-col gap-4">

      {/* 재료 카드 */}
      <div className="card card-shadow p-5">

        <div className="flex items-center justify-between mb-4">
          <span className="label-sm" style={{ color: "var(--text-mid)" }}>인식된 재료</span>
          <span className="text-xs font-bold px-3 py-1 rounded-full"
            style={{ background: "var(--terra)", color: "var(--white)" }}>
            {ingredients.length}개
          </span>
        </div>

        {ingredients.length === 0 ? (
          <p className="text-sm py-5 text-center" style={{ color: "var(--text-mid)" }}>
            재료를 직접 추가해주세요
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {ingredients.map((item, i) => (
              <span key={item}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold ${TAG_COLORS[i % TAG_COLORS.length]}`}>
                {item}
                <button onClick={() => remove(item)}
                  className="opacity-60 hover:opacity-100 transition-opacity ml-0.5" aria-label={`${item} 제거`}>
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            ))}
          </div>
        )}

        {/* 추가 입력 */}
        <div className="flex gap-2 mt-4 pt-4" style={{ borderTop: "1.5px solid var(--cream-dk)" }}>
          <input type="text" value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
            placeholder="재료 직접 추가"
            className="flex-1 px-4 py-2.5 text-sm rounded-xl focus:outline-none focus:ring-2 transition-all"
            style={{
              background: "var(--cream-dk)",
              color: "var(--text)",
              border: "none",
            }} />
          <button onClick={add} disabled={!input.trim()}
            className="px-4 py-2.5 text-sm font-bold rounded-xl transition-colors disabled:opacity-40"
            style={{ background: "var(--teal)", color: "var(--white)" }}>
            추가
          </button>
        </div>
      </div>

      {/* 버튼 */}
      <div className="flex gap-3">
        <button onClick={onBack} className="btn-outline flex-1 text-sm">
          다시 찍기
        </button>
        <button onClick={onConfirm} disabled={ingredients.length === 0}
          className="btn-teal flex-[2] text-sm disabled:opacity-40">
          레시피 추천받기
        </button>
      </div>
    </div>
  );
}
