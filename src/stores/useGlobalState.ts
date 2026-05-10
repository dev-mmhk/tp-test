// store/useAuthStore.ts
import { create } from 'zustand';

type GlobalState = {
    availableTenantAppList?: any;
    setAvailableTenantAppList: (data: any) => void;
    currentApp?: any;
    setCurrentApp: (data: any) => void;
    isNotFoundJob?: any;
    setIsNotFoundJob: (data: any) => void;
    isUpdatedRecentJobs?: any;
    setIsUpdatedRecentJobs: (data: any) => void;
    dashboardRecentJobs?: any;
    setDashboardRecentJobs: (data: any) => void;
    current_timezone?: any;
    setCurrentTimezone?: any;
    showModal: any;
    setShowModal: (data: any) => void;
    manualSuccessData: any;
    setManualSuccessData: (data: any) => void; // have to set null to close
    automaticSuccessData: any;
    setAutomaticSuccessData: (data: any) => void; // auto close
    // setManualErrorData: (data: any) => void;
    automaticErrorData: any;
    setAutomaticErrorData: (data: any) => void; // auto close
    validationErrors?: any;
    setValidationErrors: (data: any) => void;
    validationPopupErrors?: any;
    setValidationPopupErrors: (data: any) => void;
};

export const useGlobalStore = create<GlobalState>((set) => ({
    // function_name: (payload?: any) => set((state) => ({ state_variable: state.state_variable <=> payload})),
    availableTenantAppList: null,
    setAvailableTenantAppList: (payload: any) => set(() => ({ availableTenantAppList: payload })),
    isNotFoundJob: false,
    setIsNotFoundJob: (payload: any) => set(() => ({ isNotFoundJob: payload })),
    currentApp: null,
    setCurrentApp: (payload: any) => set(() => ({ currentApp: payload })),
    isUpdatedRecentJobs: null,
    setIsUpdatedRecentJobs: (payload: any) => set(() => ({ isUpdatedRecentJobs: payload })),
    dashboardRecentJobs: null,
    setDashboardRecentJobs: (payload: any) => set(() => ({ dashboardRecentJobs: payload, isUpdatedRecentJobs: true, isNotFoundJob: false })),
    current_timezone: null,
    setCurrentTimezone: (payload: any) => set(() => ({ current_timezone: payload })),
    showModal: false,
    setShowModal: (payload: any) => set(() => ({ showModal: payload })),
    // manual notification
    manualSuccessData: null,
    // manualSuccessData: { title, message, data }
    setManualSuccessData: (payload: any) => set(() => ({ manualSuccessData: payload })),
    automaticSuccessData: null,
    // automaticSuccessData: { title, message }
    setAutomaticSuccessData: (payload: any) => set(() => ({ automaticSuccessData: payload })),
    automaticErrorData: null,
    // automaticErrorData: { title, message }
    setAutomaticErrorData: (payload: any) => set(() => ({ automaticErrorData: payload })),

    // Validations
    validationPopupErrors: [],
    setValidationPopupErrors: (payload: any) => set(() => {
        if (!payload) {
            return { validationPopupErrors: null };
        }

        const formattedErrors = payload.map((item: any) => ({
            ...item,
            // members: item.members.map((m: string) => m.replace(/^\$\./, "")),
            members: item?.members?.map((m: string) => m.replace(/[^a-zA-Z0-9_]/g, "")), // // remove all special characters
        }));

        const errors = formattedErrors.reduce((acc: any, current: any) => {
            const key = `${current.message}-${JSON.stringify(current.members)}`;

            if (!acc.seen.has(key)) {
                acc.seen.add(key);
                acc.result.push(current);
            }

            return acc;
        }, { seen: new Set<string>(), result: [] as typeof formattedErrors }).result;
        return { validationPopupErrors: errors };
    }),

    // Validations
    validationErrors: [],
    setValidationErrors: (payload: any) => set(() => {
        if (!payload) {
            return { validationErrors: null };
        }

        const formattedErrors = payload.map((item: any) => ({
            ...item,
            // members: item.members.map((m: string) => m.replace(/^\$\./, "")),
            members: item?.members?.map((m: string) => m.replace(/[^a-zA-Z0-9_]/g, "")), // // remove all special characters
        }));

        const errors = formattedErrors.reduce((acc: any, current: any) => {
            const key = `${current.message}-${JSON.stringify(current.members)}`;

            if (!acc.seen.has(key)) {
                acc.seen.add(key);
                acc.result.push(current);
            }

            return acc;
        }, { seen: new Set<string>(), result: [] as typeof formattedErrors }).result;
        return { validationErrors: errors };
    }),
}));

type ApplicationManagerState = {
    appWisePermissions?: any;
    setAppWisePermissions?: any;
    appWisePlans?: any;
    setAppWisePlans?: any;
    appStorageProvider?: any;
    setAppStorageProvider?: any;
    // payment gateway method of application plan
    isCompletedPlanChange?: any;
    setIsCompletedPlanChange: (data: any) => void;
    isTakingLong?: any;
    setIsTakingLong: (data: any) => void;
};

export const useApplicationManagerStore = create<ApplicationManagerState>((set) => ({
    appWisePermissions: [],
    setAppWisePermissions: (payload: any) => set(() => ({ appWisePermissions: payload })),
    appStorageProvider: null,
    setAppStorageProvider: (payload: any) => set(() => ({ appStorageProvider: payload })),
    appWisePlans: [],
    setAppWisePlans: (payload: any) => set(() => ({ appWisePlans: payload })),
    isCompletedPlanChange: false,
    setIsCompletedPlanChange: (payload: any) => set(() => ({ isCompletedPlanChange: payload })),
    isTakingLong: false,
    setIsTakingLong: (payload: any) => set(() => ({ isTakingLong: payload })),
}));