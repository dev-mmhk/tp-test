"use client"
import React from 'react';
import { settings_tabs } from '@/constants/setting-tabs';
import { usePathname, useRouter } from 'next/navigation';
// import { getGrantedPolicies } from '@/utils/services/auth/accountService';
// import { generalizeData } from '@/utils/services/generalization/generalizeData';
import PermissionCheckWrapper from '../PermissionCheckWrapper/PermissionCheckWrapper';
import "./SettingsLayout.scss";
import { getGrantedPolicies } from '@/utils/services/auth/accountService';
import { generalizeData } from '@/utils/services/generalization/generalizeData';

const SettingsLayout: React.FC<any> = ({auth_user, app_config_data, children }: any) => {
    const router = useRouter();
    const pathname = usePathname();
    const filterTabs = settings_tabs?.filter((tab) => {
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

        // Host admin only
        if (permissionName === "host" && !generalizeData(auth_user, "tenant_id")) {
            return true;
        }

        // Normal permission check
        return getGrantedPolicies(app_config_data, permissionName);
    });

    const pageChange = (page: string | undefined) => {
        router.push(page || "/");
    };

    return (
        <React.Fragment>
            <div className="settings">
                <div className="settings-container">
                    <div className="settings-tabs"
                        style={{
                            justifyContent: filterTabs?.length < 4 ? "flex-start" : "space-between"
                        }}
                    >
                        {
                            filterTabs?.map((tab: any, idx: number) => {
                                return (
                                    <div
                                        key={idx}
                                        className={`tab ${pathname === tab?.path && "active"}`}
                                        onClick={() => pageChange(tab?.path)}
                                    >
                                        {tab?.title}
                                    </div>
                                )
                            })
                        }

                        {/* {
                            settings_tabs?.map((tab: any) => {
                                return (
                                    <PermissionCheckWrapper
                                        key={tab?.path}
                                        auth_user={auth_user}
                                        permissionName={tab?.permission_key}
                                        from={"SettingsLayout"}
                                    >
                                        <div
                                            className={`tab ${pathname === tab?.path && "active"}`}
                                            onClick={() => pageChange(tab?.path)}
                                        >
                                            {tab?.title}
                                        </div>
                                    </PermissionCheckWrapper>
                                )
                            })
                        } */}
                    </div>

                    <div className="settings-inner-layout">
                        {children}
                    </div>
                </div>
            </div>
        </React.Fragment>
    )
}

export default SettingsLayout;
