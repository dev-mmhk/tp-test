const generalizeData = (item: any, key: string) => {
    // console.log({ user, key });

    if (!item) return null;
    switch (key) {
        case "message":
            return item?.message || item?.Message || null;
        case 'applicationId':
            return item?.application_id || item?.applicationId || item?.applicationid || item?.ApplicationId || null;
        case 'tenant_id':
            return item?.tenant_id || item?.tenantid || item?.tenantId || item?.TenantId || null;
        case 'invitationId':
            return item?.invitationId || item?.invitation_id || item?.InvitationId || item?.invitationID || "null";
        case 'id':
            return item?.id || item?.user_id || item?.userId || null;
        case 'phoneNumber':
            return item?.phoneNumber || item?.phone_number || item?.phone_number || null;
        case 'userName':
            return item?.userName || item?.username || item?.user_name || item?.preferred_username || item?.preferredUsername || item?.name || null;
        case 'name':
            return item?.name || item?.preferred_username || item?.preferredUsername || item?.user_name || item?.userName || null;
        case 'email':
            return item?.email || item?.user_email || item?.userEmail || null;
        case 'createdAt':
            return item?.createdAt || item?.created_at || item?.creationTime || item?.creation_time || null;
        case 'creationTime':
            return item?.creationTime || item?.creation_time || item?.created_at || item?.createdAt || null;
        case 'updatedAt':
            return item?.updated_at || item?.updatedAt || item?.updatedTime || item?.updated_time || null;
        case 'updatedTime':
            return item?.updatedTime || item?.updated_time || item?.updated_at || item?.updatedAt || null;
        case 'role':
            return item?.role || item?.user_role || item?.userRole || null;
        case 'isGranted':
            return item?.isGranted || item?.is_granted || item?.IsGranted || false;
        default:
            return item?.[key] || null;
    }
};

const getExtension = (fileName: string) => {
    if (!fileName) return null;
    const parts = fileName.split(".");
    return parts.length > 1 ? parts.pop() : null;
};

const getFileNameWithoutExtension = (fileName: string) => {
    if (!fileName) return null;
    const parts = fileName.split(".");
    if (parts.length === 1) return fileName;
    parts.pop(); // remove extension
    return parts.join(".");
};

// "Abp" || "ControlPlane" will be converted to TrueParser from a sting
const getPermissionName = (permission: any) => {
    if (!permission) return "";
    const value = permission.replace(/Abp|ControlPlane/g, "TrueParser");
    return value;
};

export { getPermissionName, generalizeData, getExtension, getFileNameWithoutExtension };