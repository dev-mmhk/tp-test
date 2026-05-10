import icons from "@/constants/icons";
import { settings_tabs } from "./setting-tabs";

type layout_left_side_menu_type = {
    id: number;
    key: any[];
    title: string;
    icon: string;
    permission_key?: string; // optional
    tabs: any[];
}[];

const layout_left_side_menu: layout_left_side_menu_type = [
    {
        id: 1,
        key: ["/", "/dashboard"],
        title: "Dashboard",
        icon: icons.dashboard,
        tabs: [],
    },
    {
        id: 2,
        key: ["/applications", "/applications/:id"],
        title: "Applications",
        // permission_key: "ControlPlane.ApplicationManagement.View", // only for tenant admin
        icon: icons.application,
        tabs: [],
    },
    {
        id: 3,
        key: ["/license-regions"],
        title: "License Regions",
        // permission_key: "ControlPlane.LicenseRegions", // only for tenant admin
        icon: icons.license_region,
        tabs: [],
    },
    {
        id: 4,
        key: ["/parsing-instances", "/parsing-instances/:id"],
        title: "Parsing Instance",
        permission_key: "tenant", // only for tenant
        icon: icons.parser,
        tabs: [],
    },
    {
        id: 5,
        key: [
            ...settings_tabs?.map((tab: any) => tab?.path),
            "/settings/roles-and-permissions/:role_id"
        ],
        title: "Settings",
        icon: icons.settings,
        tabs: settings_tabs,
    },
];

type overlay_auth_profile_menu_type = { title: string, icon: string, key: any[] }[];
const overlay_auth_profile_menu: overlay_auth_profile_menu_type = [
    {
        title: "Profile",
        icon: icons?.profile_avatar,
        key: ["/profile"]
    },
    {
        title: "Sign Out",
        icon: icons?.logout,
        key: ["/signout", "/logout"]
    },
];

export { layout_left_side_menu, overlay_auth_profile_menu };
