import { getSearchData, getSearchSuggestions } from "@/actions/search";
import { Filters, SearchResults, Suggestions } from "@/types/searchTypes";
import { create } from "zustand";

type SearchStore = {
  searchResults: SearchResults;
  searchSuggestions: Suggestions[];
  searchLoading: boolean;
  searchSuggestionsLoading: boolean;

  fetchSearchData: (query: string, filters: Filters) => Promise<void>;
  fetchSearchSuggestions: (query: string) => Promise<void>;
};

export const useSearchStore = create<SearchStore>((set) => ({
  searchResults: {},
  searchSuggestions: [],
  searchLoading: false,
  searchSuggestionsLoading: false,

  fetchSearchData: async (query: string, filters: Filters) => {
    set({ searchLoading: true });
    const res = await getSearchData(query, filters);
    if (res.success) {
      set({ searchResults: res.results });
    }
    set({ searchLoading: false });
  },
  fetchSearchSuggestions: async (query) => {
    set({ searchSuggestionsLoading: true });
    const res = await getSearchSuggestions(query);
    if (res.success) {
      set({ searchSuggestions: res.results });
    }
    set({ searchSuggestionsLoading: false });
  },
}));
