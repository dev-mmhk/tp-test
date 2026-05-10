// store/useAuthStore.ts
import { create } from 'zustand';

// user management
type UserSettingState = {
    user_list: any;
    setUserList: (data: any) => void;
    invitation_object: any;
    setInvitationObject: (data: any) => void;
};

export const useUserSettingStore = create<UserSettingState>((set) => ({
    // function_name: (payload?: any) => set((state) => ({ state_variable: state.state_variable <=> payload})),
    user_list: [],
    setUserList: (payload: any) => set(() => ({ user_list: payload })),
    invitation_object: { email: "", message: "", roleName: "" },
    setInvitationObject: (payload: any) => set(() => ({ invitation_object: payload })),
}));

// tenant management
type TenantSettingState = {
    tenant_list: any;
    setTenantList: (data: any) => void;
};

export const useTenantSettingStore = create<TenantSettingState>((set) => ({
    // function_name: (payload?: any) => set((state) => ({ state_variable: state.state_variable <=> payload})),
    tenant_list: [],
    setTenantList: (payload: any) => set(() => ({ tenant_list: payload })),
}));

// role management
type RoleSettingState = {
    // role list
    role_list: any;
    setRoleList: (data: any) => void;
    create_role_object: any;
    setCreateRoleObject: (data: any) => void;
    update_role_object: any;
    setUpdateRoleObject: (data: any) => void;
    roleWisePermissions: any;
    setRoleWisePermissions: (data: any) => void;
};

export const useRoleSettingStore = create<RoleSettingState>((set) => ({
    // function_name: (payload?: any) => set((state) => ({ state_variable: state.state_variable <=> payload})),
    // role list
    role_list: [],
    setRoleList: (payload?: any) => set(() => ({ role_list: payload })),
    create_role_object: null,
    setCreateRoleObject: (payload: any) => set(() => ({ create_role_object: payload })),
    update_role_object: null,
    setUpdateRoleObject: (payload: any) => set(() => ({ update_role_object: payload })),
    roleWisePermissions: [],
    setRoleWisePermissions: (payload: any) => set(() => ({ roleWisePermissions: payload })),

}));

// plan management
type PlanSettingState = {
    // a plan details
    update_plan_object: any;
    setUpdatePlanObject: (data: any) => void;
    planWiseFeatures: any;
    setPlanWiseFeatures: (data: any) => void;
    // plan list
    pageNumber: number;
    setPageNumber: (data: number) => void;
    hasMore: boolean;
    setHasMore: (data: boolean) => void;
    plan_list: any;
    setPlanList: (data: any) => void;
    generate_plan_object: any;
    setGeneratePlanObject: (data: any) => void;
};

export const usePlanSettingStore = create<PlanSettingState>((set) => ({
    // function_name: (payload?: any) => set((state) => ({ state_variable: state.state_variable <=> payload})),
    planWiseFeatures: [],
    setPlanWiseFeatures: (payload: any) => set(() => ({ planWiseFeatures: payload })),
    // plan list
    pageNumber: 2,
    setPageNumber: (payload: number) => set(() => ({ pageNumber: payload })),
    hasMore: true,
    setHasMore: (payload: boolean) => set(() => ({ hasMore: payload })),
    plan_list: [],
    setPlanList: (payload?: any) => set(() => ({ plan_list: payload })),
    generate_plan_object: null,
    setGeneratePlanObject: (payload: any) => set(() => ({ generate_plan_object: payload })),
    update_plan_object: null,
    setUpdatePlanObject: (payload: any) => set(() => ({ update_plan_object: payload })),
}));

// billing address management
type BillingAddressSettingState = {
    // a plan details
    billing_address_details: any;
    setBillingAddressDetails: (data: any) => void;
    local_billing_address_details: any;
    setLocalBillingAddressDetails: (data: any) => void;
};

export const useBillingAddressSettingStore = create<BillingAddressSettingState>((set) => ({
    // function_name: (payload?: any) => set((state) => ({ state_variable: state.state_variable <=> payload})),
    billing_address_details: null,
    setBillingAddressDetails: (payload: any) => set(() => ({ billing_address_details: payload })),
    local_billing_address_details: null,
    setLocalBillingAddressDetails: (payload: any) => set(() => ({ local_billing_address_details: payload })),
}));
