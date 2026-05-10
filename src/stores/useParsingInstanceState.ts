// store/useAuthStore.ts
import { create } from 'zustand';

type ParsingInstanceState = {
    all_parsing_instances?: any;
    setAllParsingInstances: (data: any) => void;
    all_parsing_instance_documents?: any;
    setAllParsingInstanceDocuments: (data: any) => void;
    pending_metadata?: any;
    setPendingMetadata: (data: any) => void;

    pageNumber: number;
    setPageNumber: (data: number) => void;
    hasMore: boolean;
    setHasMore: (data: boolean) => void;
};

export const useParsingInstanceStore = create<ParsingInstanceState>((set) => ({
    // function_name: (payload?: any) => set((state) => ({ state_variable: state.state_variable <=> payload})),
    all_parsing_instances: [],
    setAllParsingInstances: (payload: any) => set(() => ({ all_parsing_instances: payload })),
    all_parsing_instance_documents: [],
    setAllParsingInstanceDocuments: (payload: any) => set(() => ({ all_parsing_instance_documents: payload })),
    pending_metadata: null,
    setPendingMetadata: (payload: any) => set(() => ({ pending_metadata: payload })),
    pageNumber: 2,
    setPageNumber: (payload: number) => set(() => ({ pageNumber: payload })),
    hasMore: false,
    setHasMore: (payload: boolean) => set(() => ({ hasMore: payload })),
}));
