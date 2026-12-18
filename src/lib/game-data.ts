export type ItemId =
  | "wok"
  | "spatula"
  | "egg"
  | "rice"
  | "soySauce"
  | "salt";

export interface GameItem {
  id: ItemId;
  name: string;
  // shortcut: emoji glyphs stand in for downloaded art, upgrade by swapping to real sprite keys/paths in MainScene's texture loader
  glyph: string;
}

export const EQUIPMENT: GameItem[] = [
  { id: "wok", name: "Wok", glyph: "🥘" },
  { id: "spatula", name: "Spatula", glyph: "🥄" },
];

export const INGREDIENTS: GameItem[] = [
  { id: "egg", name: "Egg", glyph: "🥚" },
  { id: "rice", name: "Rice", glyph: "🍚" },
  { id: "soySauce", name: "Soy Sauce", glyph: "🍶" },
  { id: "salt", name: "Salt", glyph: "🧂" },
];

export const ALL_ITEMS: GameItem[] = [...EQUIPMENT, ...INGREDIENTS];

export interface Recipe {
  id: string;
  name: string;
  steps: ItemId[];
}

export const RECIPES: Recipe[] = [
  {
    id: "nasi-goreng",
    name: "Nasi Goreng",
    steps: ["egg", "spatula", "rice", "salt", "wok", "soySauce", "wok"],
  },
  {
    id: "nasi-gila",
    name: "Nasi Gila",
    steps: ["egg", "spatula", "rice", "salt", "wok"],
  },
];

export interface OrderConfig {
  recipeId: string;
  startAtSeconds: number;
}

export const LEVEL_1_ORDERS: OrderConfig[] = [
  { recipeId: "nasi-gila", startAtSeconds: 5 },
  { recipeId: "nasi-goreng", startAtSeconds: 10 },
  { recipeId: "nasi-gila", startAtSeconds: 15 },
  { recipeId: "nasi-goreng", startAtSeconds: 20 },
  { recipeId: "nasi-goreng", startAtSeconds: 25 },
  { recipeId: "nasi-gila", startAtSeconds: 30 },
  { recipeId: "nasi-gila", startAtSeconds: 35 },
  { recipeId: "nasi-goreng", startAtSeconds: 40 },
  { recipeId: "nasi-goreng", startAtSeconds: 45 },
  { recipeId: "nasi-gila", startAtSeconds: 50 },
];

export function getRecipe(recipeId: string): Recipe {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe) throw new Error(`Unknown recipe: ${recipeId}`);
  return recipe;
}

export function getItem(id: ItemId): GameItem {
  const item = ALL_ITEMS.find((i) => i.id === id);
  if (!item) throw new Error(`Unknown item: ${id}`);
  return item;
}

// self-check: catch typos in recipe steps / order recipeIds at load time
for (const recipe of RECIPES) {
  for (const step of recipe.steps) getItem(step);
}
for (const order of LEVEL_1_ORDERS) getRecipe(order.recipeId);
