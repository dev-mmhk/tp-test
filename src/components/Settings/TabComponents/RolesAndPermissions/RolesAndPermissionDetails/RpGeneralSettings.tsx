'use client'
import AppClientWrapper from '@/components/AppClientWrapper/AppClientWrapper';
import Switch from '@/components/Customs/Switch/Switch';
import icons from '@/constants/icons';
import { useGlobalStore } from '@/stores/useGlobalState';
import { useRoleSettingStore } from '@/stores/useSettingState';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';
import axios from 'axios';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';

const RpGeneralSettings: React.FC<any> = ({ }: any) => {
    const { role_list, setRoleList, update_role_object, setUpdateRoleObject } = useRoleSettingStore();
    const [roleName, setRoleName] = useState<string>("");
    const {
        // showModal, setShowModal,
        setAutomaticSuccessData, setAutomaticErrorData,
        validationErrors, setValidationErrors,
    } = useGlobalStore();
    
    useEffect(() => { 
        setRoleName(update_role_object?.name);
        return () => {
            handleValidationErrors(null);
        }
    }, [update_role_object?.id]);

    const handleValidationErrors = (validationErrors: any) => {
        const errors = validationErrors?.length ? 
            validationErrors.reduce((acc: any, current: any) => {
            const key = `${current.message}-${JSON.stringify(current.members)}`;

            if (!acc.seen.has(key)) {
                acc.seen.add(key);
                acc.result.push(current);
            }

            return acc;
            }, { seen: new Set<string>(), result: [] as typeof validationErrors }).result
        : validationErrors;
        // console.log({errors});
        setValidationErrors(errors);
    };

    const handleUpdate = (key: string, value: any) => {
        setUpdateRoleObject({
            ...update_role_object,
            [key]: value
        });
        const updated_role_list = role_list?.map((role: any) => {
            if (role?.id === update_role_object?.id) {
                return {
                    ...role,
                    [key]: value
                }
            }
            return role;
        });
        setRoleList(updated_role_list);
        setTimeout(() => { 
            setAutomaticSuccessData({
                title: "Success!",
                isClose: true,
                message: "Role updated successfully.",
            });
        }, 1000);
    };

    const handleUpdateSwitch = async (key: string, value: any) => { 
        try { 
            const payload: any = {
                key: key,
                value: value,
                roleName: update_role_object?.name
            };
            const { status } = await axios.put(`/api/backend/settings/identity-roles/${update_role_object?.id}`, payload);
            // console.log({ status, data });
            if (status === 200) {
                handleUpdate(key, value);
            }
        } catch (err: any) {
            const { data, title, message, status } = err?.response?.data || {};
            const { validationErrors: incoming_errors } = data?.error || {};
            // console.log({response: incoming_errors});
            if (incoming_errors?.length) {
                if (validationErrors?.length) {
                    handleValidationErrors([...validationErrors, ...incoming_errors]);
                } else {
                    handleValidationErrors([...incoming_errors]);
                }
                return;
            }
            setAutomaticErrorData({
                title: title || "Error!",
                isClose: true,
                message: message || "Something went wrong!",
            });

            // if (status === 403) {
            //     setAutomaticErrorData({
            //         title: "Access Denied!",
            //         isClose: true,
            //         message: message || "You don't have permission to access this item. Please contact your administrator.",
            //     });
            // } else {
            //     setAutomaticErrorData({
            //         title: title || "Error!",
            //         isClose: true,
            //         message: message || "Update role failed!",
            //     });
            // }
        }
    };
    
    const handleUpdateRoleName = async () => { 
        try {
            const payload: any = {
                key: "name",
                value: roleName,
            };
            const { status } = await axios.put(`/api/backend/settings/identity-roles/${update_role_object?.id}`, payload);
            // console.log({ status });
            if (status === 200) {
                handleUpdate("name", roleName);
            }
        } catch (err: any) {
            const { data, title, message, status } = err?.response?.data || {};
            const { validationErrors: incoming_errors } = data?.error || {};
            // console.log({response: incoming_errors});
            if (incoming_errors?.length) {
                if (validationErrors?.length) {
                    handleValidationErrors([...validationErrors, ...incoming_errors]);
                } else {
                    handleValidationErrors([...incoming_errors]);
                }
                return;
            }

            setAutomaticErrorData({
                title: title || "Error!",
                isClose: true,
                message: message || "Something went wrong!",
            });

            // if (status === 403) {
            //     setAutomaticErrorData({
            //         title: "Access Denied!",
            //         isClose: true,
            //         message: message || "You don't have permission to access this item. Please contact your administrator.",
            //     });
            // } else {
            //     setAutomaticErrorData({
            //         title: title || "Error!",
            //         isClose: true,
            //         message: message || "Update role failed!",
            //     });
            // }
        }
    };

    const handleStateUpdate = (key: string, value: any, setState: any) => {
        setState(value);

        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        
        setValidationErrors(filteredValidationErrors);
    };
    return (
        <div className="role-and-permission-general-settings">
            <div className="role-and-permission-form">
                <div className="input-title-description">
                    <div className="title">
                        Role Name
                    </div>
                    <div className="description">
                        Display name represents your business and appear in the proof verification report. It is fixed and only be set during app creation.
                    </div>
                </div>
                <div className="input-container">
                    <AppClientWrapper>
                        <input
                            suppressHydrationWarning
                            type="text"
                            placeholder={"Role Name"}
                            defaultValue={roleName}
                            onChange={(e: any) => {
                                // setRoleName(value);
                                const value = e.target.value;
                                handleStateUpdate("name", value, setRoleName);
                            }}
                        />
                        <Image
                            className='tik-img'
                            src={icons.circle_fill_success_tik}
                            onClick={() => handleUpdateRoleName()}
                            width={18} height={18}
                            alt='success-fill-tik'
                        />
                        {
                            getErrorMessagesByKey(validationErrors, "name")?.length ? (
                                <div className="error-messages">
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

            <div className="role-and-permission-form">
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
                        value={update_role_object?.isPublic ? true : false}
                        onChange={(value: any) => handleUpdateSwitch("isPublic", value)}
                        height={14} width={24}
                    />
                </div>
            </div>

            <div className="role-and-permission-form">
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
                        value={update_role_object?.isDefault ? true : false}
                        onChange={(value: any) => handleUpdateSwitch("isDefault", value)}
                        height={14} width={24}
                    />
                </div>
            </div>
        </div>
    )
}

export default RpGeneralSettings;
