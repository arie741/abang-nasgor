"use client";

import { useState } from "react";
import { RECIPES, getItem } from "@/lib/game-data";

export default function RecipeBook() {
  const [open, setOpen] = useState(true);

  return (
    <div className="w-full max-w-[800px] rounded-lg border border-zinc-300 bg-white/90 p-3 text-sm dark:border-zinc-700 dark:bg-zinc-900/90">
      <button onClick={() => setOpen((o) => !o)} className="font-semibold">
        {open ? "▾" : "▸"} Recipes
      </button>
      {open && (
        <ul className="mt-2 flex flex-col gap-1">
          {RECIPES.map((recipe) => (
            <li key={recipe.id}>
              <span className="font-medium">{recipe.name}:</span>{" "}
              {recipe.steps.map((step, i) => (
                <span key={i}>
                  {getItem(step).glyph}
                  {i < recipe.steps.length - 1 && " > "}
                </span>
              ))}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
