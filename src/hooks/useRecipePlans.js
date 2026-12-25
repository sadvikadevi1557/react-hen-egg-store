import { toggleItem } from "../utils/toggleItem";
import { parseList, useLocalStorage } from "./useLocalStorage";

// Favorite recipes and the breakfast week, both kept in localStorage.
// `week` has one entry per day: { id, servings }, or nothing.
export function useRecipePlans() {
  const [favorites, setFavorites] = useLocalStorage("yolkfolk.recipes.v1", {
    parse: parseList,
  });
  const [week, setWeek] = useLocalStorage("yolkfolk.week.v1", {
    parse: parseList,
  });

  return {
    favorites,
    toggleFavorite: (id) => setFavorites(toggleItem(favorites, id)),
    week,
    setBreakfast(day, breakfast) {
      const nextWeek = [...week];
      nextWeek[day] = breakfast;
      setWeek(nextWeek);
    },
  };
}
