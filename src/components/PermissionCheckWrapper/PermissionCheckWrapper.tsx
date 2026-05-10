import { useAppConfig } from '@/app/context/AppConfigContext';
import { getGrantedPolicies } from '@/utils/services/auth/accountService';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import React from 'react';

type PermissionChecker = {
    children?: any;
    key_values?: any;
    permissionName?: string;
    isPermissible?: any;
    permission_key?: any;
    auth_user?: any;
    from?: any;
}
 
// const PermissionCheckWrapper: React.FC<PermissionChecker> = ({ children, key_values, auth_user, permissionName, permission_key, isPermissible, from }: any) => {
const PermissionCheckWrapper: React.FC<PermissionChecker> = ({ children, key_values,  permissionName, permission_key, isPermissible, from }: any) => {
    const { app_config_data, auth_user } = useAppConfig();
    // console.log("==== PermissionCheckWrapper ====");
    if (permission_key) {
        // console.log({ permission_key, from });
        return isPermissible ? children : null;
    }
    
    if (permissionName) {
        // console.log({ permissionName, from });
        if(permissionName === "General Settings"){
            // by default <General Settings>
            return children;
        } else if (permissionName === "tenant" && generalizeData(auth_user, "tenant_id")) {
            // special only for admin
            return children;
        }
        else if (permissionName === "host" && !generalizeData(auth_user, "tenant_id")) {
            // special only for admin
            return children;
        }
        const hasPermission = getGrantedPolicies(app_config_data, permissionName);
        return hasPermission ? children : null;
    }
    
    // if (key_values?.length) {
    //     console.log({key_values, from});
    // }
    // console.log("==== PermissionCheckWrapper ====");

    const grantedPolicies: any | undefined = app_config_data?.auth?.grantedPolicies;
    const hasPermission: boolean = key_values.some(
        (key: string) => grantedPolicies?.[key] === true
    );

    // return hasPermission ? null : children;
    return hasPermission ? children : null;
}

export default PermissionCheckWrapper;
