// store/useAuthStore.ts
import { create } from 'zustand';

type ApplicationState = {
    all_applications?: any;
    setAllApplications: (data: any) => void;
    pageNumber: number;
    setPageNumber: (data: number) => void;
    hasMore: boolean;
    setHasMore: (data: boolean) => void;
};

export const useApplicationStore = create<ApplicationState>((set) => ({
    // function_name: (payload?: any) => set((state) => ({ state_variable: state.state_variable <=> payload})),
    all_applications: [],
    setAllApplications: (payload: any) => set(() => ({ all_applications: payload })),
    pageNumber: 2,
    setPageNumber: (payload: number) => set(() => ({ pageNumber: payload })),
    hasMore: false,
    setHasMore: (payload: boolean) => set(() => ({ hasMore: payload })),
}));
