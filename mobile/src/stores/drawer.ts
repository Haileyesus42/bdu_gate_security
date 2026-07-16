import { create } from 'zustand';

type DrawerState = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

/** Backs the side drawer opened from the hamburger menu icon in ScreenHeader. */
export const useDrawerStore = create<DrawerState>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}));
