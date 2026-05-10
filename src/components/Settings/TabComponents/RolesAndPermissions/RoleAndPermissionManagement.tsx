'use client'
import AppClientWrapper from '@/components/AppClientWrapper/AppClientWrapper';
import Switch from '@/components/Customs/Switch/Switch';
import { useGlobalStore } from '@/stores/useGlobalState';
import { useRoleSettingStore } from '@/stores/useSettingState';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';
import React, { useEffect } from 'react';

const RoleAndPermissionManagement: React.FC<any> = ({}: any) => {
    const { validationErrors, setValidationErrors } = useGlobalStore();
    const { create_role_object, setCreateRoleObject } = useRoleSettingStore();
    useEffect(() => { 
        setCreateRoleObject({
            name: "",
            isPublic: true,
            isDefault: true,
        });
        return () => {
            setValidationErrors(null);
        }
    }, []);
    const handleUpdateRoleObject = (key: string, value: any) => {
        setCreateRoleObject({
            ...create_role_object,
            [key]: value
        });
        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        
        setValidationErrors(filteredValidationErrors);
    };
    
    return (
        <div className={"role-management-container"}>
            <div className="role-management-form">
                <div className="input-title-description">
                    <div className="description">
                        Roles allow administrators to define custom roles and define permissions for each roles. allowing to define granular control. You can add necessary permissions after the role is created.
                    </div>
                </div>
            </div>
            
            <div className="role-management-form">
                <div className="input-title-description">
                    <div className="title">
                        Is Public
                    </div>
                    <div className="description">
                        Enabling this option will allow users to view this role on other users profile.
                    </div>
                </div>
                <div className="input-container">
                    <Switch
                        // className="switch"
                        value={create_role_object?.isPublic ? true : false}
                        onChange={(value: any) => handleUpdateRoleObject("isPublic", value)}
                        height={14} width={24}
                    />
                </div>
            </div>
            
            <div className="role-management-form">
                <div className="input-title-description">
                    <div className="title">
                        Is Default
                    </div>
                    <div className="description">
                        Enabling this will make this role as default role when a new user is invited.
                    </div>
                </div>
                <div className="input-container">
                    <Switch
                        // className="switch"
                        value={create_role_object?.isDefault ? true : false}
                        onChange={(value: any) => handleUpdateRoleObject("isDefault", value)}
                        height={14} width={24}
                    />
                </div>
            </div>

            <div className="role-management-form">
                <div className="input-title-description">
                    <div className="title">
                        Role name{"(Required)"}
                    </div>
                </div>
                <div className="input-container">
                    <AppClientWrapper>
                        <input
                            suppressHydrationWarning
                            type='text' autoFocus
                            value={create_role_object?.name || ""}
                            onChange={(e: any) => handleUpdateRoleObject("name", e.target.value)}
                            className={getErrorMessagesByKey(validationErrors, "name")?.length ? "error-field" : ""}
                        />
                        {
                            getErrorMessagesByKey(validationErrors, "name")?.length ? (
                                <div  className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "name")?.map((error: any, idx: number) => {
                                            return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                        })
                                    }
                                </div>
                            ) : null
                        }
                    </AppClientWrapper>
                </div>
            </div>
        </div>
    )
}

export default RoleAndPermissionManagement;
