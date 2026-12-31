import type { Breakfast, Unchecked } from "../types";
import { toggleItem } from "../utils/toggleItem";
import { parseList, useLocalStorage } from "./useLocalStorage";

export type RecipePlans = ReturnType<typeof useRecipePlans>;

function isBreakfast(entry: unknown): entry is Breakfast {
  const breakfast = entry as Unchecked<Breakfast> | null;
  return (
    typeof breakfast?.id === "string" && typeof breakfast.servings === "number"
  );
}

const parseFavorites = (data: unknown) =>
  parseList(data).filter((id) => typeof id === "string");

// One entry per day, or null for a day without a breakfast.
const parseWeek = (data: unknown) =>
  parseList(data).map((entry) => (isBreakfast(entry) ? entry : null));

// Favorite recipes and the breakfast week, both kept in localStorage.
export function useRecipePlans() {
  const [favorites, setFavorites] = useLocalStorage("yolkfolk.recipes.v1", {
    parse: parseFavorites,
  });
  const [week, setWeek] = useLocalStorage("yolkfolk.week.v1", {
    parse: parseWeek,
  });

  return {
    favorites,
    toggleFavorite: (id: string) => setFavorites(toggleItem(favorites, id)),
    week,
    // `day` is a position in `weekdays` (data/week.ts).
    setBreakfast(day: number, breakfast: Breakfast | null) {
      const nextWeek = [...week];
      nextWeek[day] = breakfast;
      setWeek(nextWeek);
    },
  };
}
