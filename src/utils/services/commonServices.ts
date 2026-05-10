import { layout_left_side_menu } from "@/constants/menu";
import { getGrantedPolicies } from "./auth/accountService";
import { generalizeData } from "./generalization/generalizeData";

const decreaseTitleByLength = (title: string, maxLength = 5) => {
    if (title.length <= maxLength) {
        return title;
    }
    return title.substring(0, maxLength - 3) + '...';
};

// First length & last length of the title to be shown when the title is too long using ....
const getShortenedTitle = (title: string, firstLength = 15, lastLength = 5) => {
    if (title?.length <= (firstLength + lastLength) + 3) {
        return title;
    }
    return title.substring(0, firstLength) + '..' + title.substring(title?.length - lastLength);
};

const getPermittedMenu = (app_config_data: any, auth_user?: any) => {
    return layout_left_side_menu.filter((tab: any) => {
        const permissionName = tab.permission_key;

        if (!permissionName) return true;

        // General Settings always allowed
        if (permissionName === "General Settings") {
            return true;
        }

        // Tenant admin only
        if (permissionName === "tenant" && generalizeData(auth_user, "tenant_id")) {
            return true;
        }

        // // Host admin only
        // if (permissionName === "host" && !generalizeData(auth_user, "tenant_id")) {
        //     return true;
        // }

        // Normal permission check
        return getGrantedPolicies(app_config_data, permissionName);
    });
};

const downloadJSON = (data: any, filename = "result.json") => {
    try {
        // Convert JSON to string
        const jsonString = JSON.stringify(data, null, 2);
        // Create blob
        const blob = new Blob([jsonString], { type: "application/json" });

        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = filename;

        // Trigger download
        document.body.appendChild(link);
        link.click();

        // Cleanup
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error("Failed to download JSON:", error);
    }
};

export { downloadJSON, decreaseTitleByLength, getShortenedTitle, getPermittedMenu };