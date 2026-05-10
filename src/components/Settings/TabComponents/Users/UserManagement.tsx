'use client'
import React, { useEffect, useState } from 'react';
import Select from '@/components/Customs/Select/Select';
import Switch from '@/components/Customs/Switch/Switch';
import icons from '@/constants/icons';
import Image from 'next/image';
import { getGrantedPolicies } from '@/utils/services/auth/accountService';
import { useGlobalStore } from '@/stores/useGlobalState';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';

const UserManagement: React.FC<any> = ({ handleParentCallback, role_list, user, isUpdated, setIsUpdated, auth_user, app_config_data }: any) => {
    const [user_data, setUserData] = useState<any>(user);
    const { validationErrors, setValidationErrors } = useGlobalStore();
    useEffect(() => {
        return () => {
            setValidationErrors(null);
        }
    }, []);
    useEffect(() => { 
        if (isUpdated) {
            handleUpdate(isUpdated?.key, isUpdated?.value);
            setIsUpdated(null);
        }
    }, [isUpdated]);

    const handleUpdate = (key: any, value: any) => {
        const updated_user: any = {
            ...user_data,
            [key]: value
        };
        setUserData(updated_user);
        
        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        setValidationErrors(filteredValidationErrors);
    };

    return (
        <div className={"user-management-container"}>
            <div className="user-management-form">
                <div className="input-title-description">
                    <div className="title">
                        Role
                    </div>
                    <div className="description">
                        Select the role for the user. The permission will be based on the permission define fro the specific role.
                    </div>
                </div>
                <div className="input-container">
                    {
                        auth_user?.sub === user?.id || !getGrantedPolicies(app_config_data, "AbpIdentity.Users.Update.ManageRoles") ? (
                            <Select
                                className={`select-input`}
                                items={[]}
                                maxHeight={300}
                                readOnly={true}
                            >
                                <p style={{width: '100%', textAlign: 'left', textTransform: 'capitalize'}}>{user?.roleNames[0] || "Role"}</p>
                            </Select>
                        ) : (
                            <Select
                                className={`select-input ${getErrorMessagesByKey(validationErrors, "roleName")?.length ? "error-field" : ""}`}
                                // items={[
                                //     {key: "SuperAdmin", value: "Super Admin", label: "Super Admin"},
                                //     {key: "Admin", value: "Admin", label: "Admin"},
                                //     {key: "Editor", value: "Editor", label: "Editor"},
                                //     {key: "Member", value: "Member", label: "Member"},
                                // ]}
                                items={role_list?.map((role: any) => ({
                                    key: role?.name,
                                    value: role?.name,
                                    label: role?.name,
                                }))}
                                value={user?.roleNames?.[0] ?? null}
                                onChange={(value: any) => {
                                    // console.log({ user_role: value });
                                    if (user?.roleNames?.[0] === value) return;
                                    handleParentCallback({ user, key: 'roleNames', value: value });
                                    handleUpdate("roleNames", [value]);
                                }}
                                showSearch={false}
                                maxHeight={300}
                            >
                                <p style={{textTransform: 'capitalize'}}>{user_data?.roleNames?.length ? user_data?.roleNames[0] : "Select Role"}</p>
                                <Image
                                    src={icons.drop_down_arrow}
                                    width={16} height={12}
                                    alt='dropdown-arrow'
                                />
                            </Select>
                        )
                    }
                    {
                        getErrorMessagesByKey(validationErrors, "roleName")?.length ? (
                            <div  className="error-messages">
                                {
                                    getErrorMessagesByKey(validationErrors, "roleName")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>
            </div>
            
            <div className="user-management-form">
                <div className="input-title-description">
                    <div className="title">
                        Disable
                    </div>
                    <div className="description">
                        Enabling this option will disable the user. User will not be able to access sth system.
                    </div>
                </div>
                <div className="input-container">
                    <Switch
                        className="switch"
                        value={user_data?.isActive ? true : false}
                        onChange={(value: any) => {
                            handleParentCallback({ user, key: 'isActive', value: value });
                        }}
                        height={14} width={24}
                    /> 
                </div>
            </div>

            {
                user?.invitationStatusText
                && user?.invitationStatusText?.toLowerCase() !== "accepted"
                && user?.invitationStatusText?.toLowerCase() !== "confirmed" ? (
                    <div className="user-management-form">
                        <div className="input-title-description">
                            <div className="title">
                                Status
                            </div>
                            <div className="description">
                               You can track the status of invitation and resend by clicking on icon belOW if required.
                            </div>
                        </div>
                        <div className="input-container">
                            <div className={`switch-action`}>
                                {/* Pending = 0, Accepted = 1, Expired = 2, Cancelled = 3, Failed = 4 */}
                                <p>{ user_data?.invitationStatusText || "Unknown" }</p>
                                {
                                    user_data?.invitationStatusText?.toLowerCase() === "accepted" ? null : (
                                        <Image
                                            onClick={(e: any) => {
                                                e.stopPropagation();
                                                handleParentCallback({ user, key: "Resend Invitation" });
                                            }}
                                            src={icons.arrow_rotate_right}
                                            height={16}
                                            width={16}
                                            alt='arrow-rotate'
                                        />
                                    )
                                }
                            </div>
                        </div>
                    </div>
                ): null
            }

            <div className="user-management-form">
                <div className="input-title-description">
                    <div className="title">
                        Delete
                    </div>
                    <div className="description">
                        To permanently delete the user form the system. User will not bale able to access the application afterwards.
                    </div>
                </div>
                <div className="input-container">
                    <button
                        onClick={() => handleParentCallback({user, key: 'On deleting'})}
                        className="button" type='button'
                    >
                        Delete User
                    </button>
                </div>
            </div>
        </div>
    )
}

export default UserManagement
