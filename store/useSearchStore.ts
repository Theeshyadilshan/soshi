import { getSearchData } from "@/actions/search";
import { Filters, SearchResults } from "@/types/searchTypes";
import { create } from "zustand";


type SearchStore = {
  searchResults: SearchResults;
  searchLoading: boolean;
  fetchSearchData: (query: string, filters: Filters) => Promise<void>;
};

export const useSearchStore = create<SearchStore>((set) => ({
  searchResults: {},
  searchLoading: false,

  fetchSearchData: async (query: string, filters: Filters) => {
    set({ searchLoading: true });
    const res = await getSearchData(query, filters);
    if (res.success) {
      set({ searchResults: res.results });
    }
    set({ searchLoading: false });
  },
}));
