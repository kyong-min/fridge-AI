export interface Recipe {
  name: string;
  description: string;
  required_ingredients: string[];
  steps: string[];
  calories: number | null;
  cooking_time: string;
  allergens: string[];
}

export interface SurveyData {
  equipment: string[];
  allergies: string[];
  dietary: string[];
}

export type Step =
  | "upload"
  | "analyzing"
  | "ingredients"
  | "survey"
  | "loading-recipes"
  | "recipes";
