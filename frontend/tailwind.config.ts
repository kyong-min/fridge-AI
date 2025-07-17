import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  safelist: [
    // RecipeCard 헤더 — 동적 클래스 purge 방지
    "recipe-header-0", "recipe-header-1", "recipe-header-2",
    // IngredientTags 색상 순환
    "tag-0", "tag-1", "tag-2", "tag-3",
  ],
  theme: { extend: {} },
  plugins: [],
};

export default config;
