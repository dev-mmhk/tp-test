'use client'
import React, { useEffect, useState } from 'react';
import './UserSettings.scss';
import AppClientWrapper from '@/components/AppClientWrapper/AppClientWrapper';
import { useUserSettingStore } from '@/stores/useSettingState';
import Image from 'next/image';
import icons from '@/constants/icons';
import Select from '@/components/Customs/Select/Select';
import { useGlobalStore } from '@/stores/useGlobalState';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';
const InviteUserForm: React.FC<any> = ({role_list}: any) => {
    const { invitation_object, setInvitationObject } = useUserSettingStore();
    const { validationErrors, setValidationErrors } = useGlobalStore();
    console.log({ validationErrors });
    
    useEffect(() => {
        return () => {
            setValidationErrors(null);
        }
    }, []);
    const handleUpdate = (key: any, value: any) => {
        const updated_user_invitation_object: any = {
            ...invitation_object,
            [key]: value
        };
        setInvitationObject(updated_user_invitation_object);

        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        setValidationErrors(filteredValidationErrors);
    };

    return (
        <React.Fragment>
            <div className={"invite-user-container"}>
                <div className="invite-user-form">
                    <div className="input-title-description">
                        <div className="description">
                            A user can have multiple roles assigned. Once the user is invited they have 72 hours to complete the invite registration.
                        </div>
                    </div>
                </div>
                
                <div className="invite-user-form">
                    <div className="input-title-description">
                        <div className="title">
                            Invite Email
                        </div>
                    </div>
                    <div className="input-container">
                        <AppClientWrapper>
                            <input
                                suppressHydrationWarning
                                type='text' autoFocus
                                className={`${getErrorMessagesByKey(validationErrors, "email")?.length ? "error-field" : ""}`}
                                value={invitation_object.email}
                                onChange={(e: any) => handleUpdate("email", e.target.value)}
                            />
                            {
                                getErrorMessagesByKey(validationErrors, "email")?.length ? (
                                    <div  className="error-messages">
                                        {
                                            getErrorMessagesByKey(validationErrors, "email")?.map((error: any, idx: number) => {
                                                return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                            })
                                        }
                                    </div>
                                ) : null
                            }
                        </AppClientWrapper>
                    </div>
                </div>
                
                <div className="invite-user-form">
                    <div className="input-title-description">
                        <div className="title">
                            Role name {"(Required)"}
                        </div>
                    </div>
                    <div className="input-container">
                        <Select
                            className={`select-input ${getErrorMessagesByKey(validationErrors, "roleName")?.length ? "error-field" : ""}`}
                            items={role_list?.map((role: any) => ({
                                key: role?.name,
                                value: role?.name,
                                label: role?.name,
                            }))}
                            value={invitation_object.roleName ?? null}
                            onChange={(value: any) => {
                                // console.log({ user_role: value });
                                handleUpdate("roleName", value);
                            }}
                            showSearch={false}
                            maxHeight={300}
                        >
                            <p style={{textTransform: 'capitalize'}}>{invitation_object?.roleName || "Select Role"}</p>
                            <Image
                                src={icons.drop_down_arrow}
                                width={16} height={12}
                                alt='dropdown-arrow'
                            />
                        </Select>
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

                <div className="invite-user-form">
                    <div className="input-title-description">
                        <div className="title">
                            Message
                        </div>
                    </div>
                    <div className="input-container">
                        <AppClientWrapper>
                            <textarea
                                suppressHydrationWarning
                                rows={4} role='textbox'
                                className={`${getErrorMessagesByKey(validationErrors, "message")?.length ? "error-field" : ""}`}
                                value={invitation_object.message}
                                onChange={(e: any) => handleUpdate("message", e.target.value)}
                            />
                            {
                                getErrorMessagesByKey(validationErrors, "message")?.length ? (
                                    <div  className="error-messages">
                                        {
                                            getErrorMessagesByKey(validationErrors, "message")?.map((error: any, idx: number) => {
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
        </React.Fragment>
    )
}

export default InviteUserForm;
