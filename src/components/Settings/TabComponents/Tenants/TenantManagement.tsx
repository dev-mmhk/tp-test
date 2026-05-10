'use client'
import React, { useEffect, useState } from 'react';
import Switch from '@/components/Customs/Switch/Switch';
import './TenantSettings.scss';

const TenantManagement: React.FC<any> = ({ handleParentCallback, tenant_user, isUpdated, setIsUpdated }) => {
    const [tenant_user_data, setTenantUserData] = useState<any>(tenant_user);
    useEffect(() => { 
        if (isUpdated) {
            handleUpdate(isUpdated?.key, isUpdated?.value);
            setIsUpdated(null);
        }
    }, [isUpdated]);

    const handleUpdate = (key: any, value: any) => {
        const updated_user: any = {
            ...tenant_user_data,
            [key]: value
        };
        setTenantUserData(updated_user);
    };

    return (
        <div className={"tenant-management-container"}>
            <div className="tenant-management-form">
                <div className="input-title-description">
                    <div className="title">
                        Disable
                    </div>
                    <div className="description">
                        Enabling this option will disable the Tenant. Tenant and Tenant’s users will not be able to access the system.
                    </div>
                </div>
                <div className="input-container">
                    <Switch
                        className="switch"
                        value={tenant_user_data?.isActive ? true : false}
                        onChange={(value: any) => {
                            handleParentCallback({ tenant_user: tenant_user, key: 'isActive', value: value });
                            // handleUpdate("isActive", value);
                        }}
                        height={14} width={24}
                    /> 
                </div>
            </div>

            <div className="tenant-management-form">
                <div className="input-title-description">
                    <div className="title">
                        Delete
                    </div>
                    <div className="description">
                        To permanently delete the Tenant form the system. Tenant and Tenant’s users will not able able to access the application afterwards.
                    </div>
                </div>
                <div className="input-container">
                    <button
                        onClick={() => handleParentCallback({ tenant_user: tenant_user, key: 'On deleting' })}
                        className="button"
                        type='button'
                    >
                        Delete Tenant
                    </button>
                </div>
            </div>
        </div>
    )
}

export default TenantManagement
