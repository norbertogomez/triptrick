import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type SavedDealsStore = {
  savedIds: string[];
  toggleSaved: (dealId: string) => void;
  isSaved: (dealId: string) => boolean;
};

export const useSavedDealsStore = create<SavedDealsStore>()(
  persist(
    (set, get) => ({
      savedIds: [],
      toggleSaved: (dealId) => {
        const current = get().savedIds;
        const exists = current.includes(dealId);

        set({
          savedIds: exists
            ? current.filter((id) => id !== dealId)
            : [...current, dealId]
        });
      },
      isSaved: (dealId) => get().savedIds.includes(dealId)
    }),
    {
      name: "triptrick-saved-deals-store",
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);
