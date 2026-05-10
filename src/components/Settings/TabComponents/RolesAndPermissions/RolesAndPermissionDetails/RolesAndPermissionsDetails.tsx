"use client"
import React, { useEffect, useState } from 'react';
import "./RolesAndPermissionDetails.scss";
import RpGeneralSettings from './RpGeneralSettings';
import RpPermissions from './RpPermissions';
import { useRoleSettingStore } from '@/stores/useSettingState';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import PermissionCheckWrapper from '@/components/PermissionCheckWrapper/PermissionCheckWrapper';
import { role_permission_tabs } from '@/constants/setting-tabs';
const RoleAndPermissionDetails: React.FC<any> = ({ role_data, role_wise_permissions }: any) => {
    const { update_role_object, setUpdateRoleObject, setRoleWisePermissions } = useRoleSettingStore();
    const tabs = role_permission_tabs;
    const [activeTab, setActiveTab] = useState<any>({ title: "General Settings", key: "AbpIdentity.Roles.Update" });
    useEffect(() => { 
        const { id, name, isDefault, isPublic } = role_data || {};
        setUpdateRoleObject({
            id: id,
            name: name,
            isDefault: isDefault,
            isPublic: isPublic
        });
        if (role_wise_permissions?.groups?.length) {
            const allPermissions = role_wise_permissions?.groups?.flatMap((group: any) => group?.permissions);
            // console.log({ role_wise_permissions, allPermissions });
            setRoleWisePermissions(allPermissions);
        }
        return  () => {
            setUpdateRoleObject(null);
            setRoleWisePermissions([]);
        }
    }, [role_data?.id]);

    return (
        <React.Fragment>
            <div className="role-and-permission-details-container">
                <div className="role-and-permission-details">
                    <div className="role-and-permission-title">
                        <p style={{textTransform: 'capitalize'}}>{generalizeData(update_role_object, "name") || "Role Name"}</p>
                    </div>
                    <PermissionCheckWrapper key_values={tabs?.map((tab: any) => tab?.key)} from={"Settings > RoleAndPermissions > RolesAndPermissionDetails"}>
                        <div className="role-and-permission-tabs">
                            {
                                tabs?.map((tab: any) => (
                                    <PermissionCheckWrapper key={tab?.key} key_values={[tab?.key]}>
                                        <div
                                            className={`tab ${activeTab?.title === tab?.title ? "active" : ""}`}
                                            onClick={() => setActiveTab(tab)}
                                        >
                                            {tab?.title}
                                        </div>
                                    </PermissionCheckWrapper>
                                ))
                            }
                        </div>
                        {
                            activeTab?.title == "General Settings"
                            ?   <PermissionCheckWrapper key_values={[activeTab?.key]} from={"Settings > RoleAndPermissions > RolesAndPermissionDetails"}>
                                    <RpGeneralSettings />
                                </PermissionCheckWrapper>
                            : activeTab?.title  ==  "Permissions"
                            ?   <PermissionCheckWrapper key_values={[activeTab?.key]} from={"Settings > RoleAndPermissions > RolesAndPermissionDetails"}>
                                    <RpPermissions />
                                </PermissionCheckWrapper>
                            : null
                            // : <RpPermissionManager />
                        }
                    </PermissionCheckWrapper>
                </div>
            </div>
        </React.Fragment>
    )
}

export default RoleAndPermissionDetails;
