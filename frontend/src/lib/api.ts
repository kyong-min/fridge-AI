import type { Recipe, SurveyData } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function analyzeFridge(file: File): Promise<{ ingredients: string[] }> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}/analyze-fridge`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? "냉장고 분석에 실패했습니다.");
  }

  return res.json();
}

export async function getRecipes(
  ingredients: string[],
  survey: SurveyData,
): Promise<{ recipes: Recipe[] }> {
  const res = await fetch(`${API_URL}/get-recipes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ingredients,
      equipment: survey.equipment,
      allergies: survey.allergies,
      dietary: survey.dietary,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? "레시피 생성에 실패했습니다.");
  }

  return res.json();
}

export async function getRecipeImage(name: string): Promise<string> {
  try {
    const res = await fetch(`${API_URL}/recipe-image?name=${encodeURIComponent(name)}`);
    if (!res.ok) throw new Error("image fetch failed");
    const data = await res.json();
    return data.url as string;
  } catch {
    return `https://source.unsplash.com/600x400/?${encodeURIComponent(name)},food`;
  }
}
