// store/useAuthStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
    auth_user: any | null;
    setAuthUser: (user: any | null) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            auth_user: null,
            setAuthUser: (user) => set({ auth_user: user }),
        }),
        {
            name: 'auth', // unique key for storage
        }
    )
);

// type CounterState = {
//     count: number;
//     increase: () => void;
//     decrease: () => void;
//     reset: () => void;
// };

// export const useCounterStore = create<CounterState>((set) => ({
//     count: 0,
//     increase: () => set((state) => ({ count: state.count + 1 })),
//     decrease: () => set((state) => ({ count: state.count - 1 })),
//     reset: () => set({ count: 0 }),
// }));
