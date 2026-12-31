import { useState } from "react";
import type { CartonSize } from "../types";
import {
  type ChosenSizes,
  findShopCards,
  type ShopFilterValues,
} from "../utils/search";

const PAGE_SIZE = 8;
const defaultFilters: ShopFilterValues = {
  size: "12",
  query: "",
  sort: "featured",
  budget: "",
  color: "all",
  group: "all",
};

// Holds the shop filters and works out which cards are on the current page.
export function useProductFilters(favoriteIds: string[]) {
  const [filters, setFilters] = useState(defaultFilters);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [chosenSizes, setChosenSizes] = useState<ChosenSizes>({});
  const [requestedPage, setPage] = useState(0);

  const cards = findShopCards({
    filters,
    chosenSizes,
    favoriteIds,
    onlyFavorites,
  });
  const pageCount = Math.ceil(cards.length / PAGE_SIZE);
  // Removing a favorite can leave the last page empty, so stay in range.
  const page = Math.max(0, Math.min(requestedPage, pageCount - 1));
  const visibleCards = cards.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  function setFilter(name: keyof ShopFilterValues, value: string) {
    setFilters((current) => ({ ...current, [name]: value }));
    if (name === "size") setChosenSizes({});
    setPage(0);
  }
  function resetFilters() {
    setFilters(defaultFilters);
    setChosenSizes({});
    setOnlyFavorites(false);
    setPage(0);
  }
  function showGroup(group: string) {
    setOnlyFavorites(false);
    setFilter("group", group);
  }
  function toggleFavorites() {
    resetFilters();
    setOnlyFavorites(!onlyFavorites);
  }
  function chooseSize(varietyId: string, size: CartonSize) {
    setChosenSizes({ ...chosenSizes, [varietyId]: size });
  }

  return {
    filters,
    setFilter,
    resetFilters,
    onlyFavorites,
    toggleFavorites,
    showGroup,
    chooseSize,
    visibleCards,
    matchCount: cards.length,
    page,
    pageCount,
    setPage,
  };
}
