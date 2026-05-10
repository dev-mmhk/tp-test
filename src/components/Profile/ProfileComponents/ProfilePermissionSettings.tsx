'use client'
import React, { useEffect, useState } from 'react';
// import { useGlobalStore } from '@/stores/useGlobalState';
import { useAppConfig } from '@/app/context/AppConfigContext';
import { getPermissionName } from '@/utils/services/generalization/generalizeData';
const ProfilePermissionSettings: React.FC<any> = ({ }: any) => {
    const { app_config_data } = useAppConfig();
    const grantedPolicies: any | undefined = app_config_data?.auth?.grantedPolicies;
    
    // const permissions = Object.keys(grantedPolicies);
    const permissions = Array.from(
        new Map(
            Object.entries(grantedPolicies || {}).map(([key, value]) => [
                key,
                { key, value }
            ])
        ).values()
    );
    
    return (
        <div className="profile-general-settings">
            {
                permissions?.map((permission: any) => (
                    <div className="profile-form" key={permission?.key}>
                        <div className="input-title-description">
                            <div className="title">
                                {getPermissionName(permission?.key)}
                            </div>
                        </div>
                        <div className="input-container">
                            <div className='status'
                                style={{
                                    background: permission?.value ? "#8BD0FF" : "#FFD194",
                                }}
                            >
                                {permission?.value ? "Enabled" : "Disabled"}
                            </div>
                            {/* For submitting proof through TrueParser API. This is critical permission that allow client to our proof submission API. */}
                        </div>
                    </div>
                ))
            }
        </div>
    )
}

export default ProfilePermissionSettings;
