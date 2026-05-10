// store/useAuthStore.ts
import { create } from 'zustand';

type LicenseRegionState = {
    managing_license_region?: any;
    setManagingLicenseRegion: (data: any) => void;
    all_license_regions?: any;
    setAllLicenseRegions: (data: any) => void;
    pageNumber: number;
    setPageNumber: (data: number) => void;
    hasMore: boolean;
    setHasMore: (data: boolean) => void;
};

export const useLicenseRegionStore = create<LicenseRegionState>((set) => ({
    // function_name: (payload?: any) => set((state) => ({ state_variable: state.state_variable <=> payload})),
    managing_license_region: null,
    setManagingLicenseRegion: (payload: any) => set(() => ({ managing_license_region: payload })),
    all_license_regions: [],
    setAllLicenseRegions: (payload: any) => set(() => ({ all_license_regions: payload })),
    pageNumber: 2,
    setPageNumber: (payload: number) => set(() => ({ pageNumber: payload })),
    hasMore: false,
    setHasMore: (payload: boolean) => set(() => ({ hasMore: payload })),
}));
