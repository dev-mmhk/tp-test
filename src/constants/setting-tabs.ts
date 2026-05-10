// import icons from "@/constants/icons";

const settings_tabs: any[] = [
    {
        title: "General Settings",
        permission_key: "General Settings", // no need
        path: "/settings",
        component: null
    },
    {
        title: "User Management",
        // title: "Users",
        permission_key: "AbpIdentity.Users",
        path: "/settings/users",
        component: null
    },
    {
        title: "Roles & Permissions",
        permission_key: "AbpIdentity.Roles",
        path: "/settings/roles-and-permissions",
        component: null
    },
    {
        title: "Plans",
        permission_key: "host", // only for host admin
        path: "/settings/plans",
        component: null
    },
    {
        title: "Billing Address", // pending
        // permission_key: "ControlPlane.Billing", // only for tenant admin
        permission_key: "tenant", // only for tenant admin
        path: "/settings/billing-address",
        component: null
    },
    {
        title: "Tenants",
        permission_key: "host", // only for host admin
        path: "/settings/tenants",
        component: null
    },
];

const role_permission_tabs: any[] = [
    {
        title: "General Settings",
        key: "AbpIdentity.Roles.Update",
    },
    {
        title: "Permissions",
        key: "AbpIdentity.Roles.ManagePermissions",
    }
];

const plan_tabs: any[] = [
    {
        title: "General Settings",
        key: "AbpIdentity.Roles.Update",
    },
    {
        title: "Features",
        key: "AbpIdentity.Roles.ManagePermissions",
    }
];

const profile_tabs: any[] = [
    { title: "Profile" },
    { title: "Permissions" },
];

export { role_permission_tabs, plan_tabs, profile_tabs, settings_tabs };
