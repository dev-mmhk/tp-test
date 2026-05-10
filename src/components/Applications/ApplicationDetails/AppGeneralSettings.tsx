'use client'
import { useAppConfig } from '@/app/context/AppConfigContext';
import AppClientWrapper from '@/components/AppClientWrapper/AppClientWrapper';
import PermissionCheckWrapper from '@/components/PermissionCheckWrapper/PermissionCheckWrapper';
import icons from '@/constants/icons';
import { useGlobalStore } from '@/stores/useGlobalState';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';
import axios from 'axios';
import Image from 'next/image';
import React, { useEffect } from 'react';

const AppGeneralSettings: React.FC<any> = ({ application_data, handleUpdateAppDetails }: any) => {
    const { auth_user } = useAppConfig();
    const { setManualSuccessData, setAutomaticSuccessData, setAutomaticErrorData, validationErrors, setValidationErrors } = useGlobalStore();
    const [application_details, setApplicationDetails] = React.useState<any>(application_data);
    useEffect(() => {
        setApplicationDetails(application_data);
        return () => {
            handleValidationErrors(null);
        }
    }, [application_data]);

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

    const generateNewClientSecret = async () => {
        try {
            const { data, status } = await axios.post(`/api/backend/identity-application/${generalizeData(application_data, "id")}`);
            if (status === 200 || status === 204) {
                // console.log({ status, data });
                setManualSuccessData({
                    title: "Success!",
                    isManual: true,
                    message: "Client secret regenerated successfully. Please copy the client secret and store it safely.",
                    data: data?.clientSecret || ""
                });
            }
        } catch (error: any) {
            // console.log("Failed to generate client secret", { error });
            const { title, message, status } = error?.response?.data || {};
            if (status === 403) {
                setAutomaticErrorData({
                    title: "Access Denied!",
                    isClose: true,
                    message: message || "You don't have permission to access this item. Please contact your administrator.",
                });
            } else {
                setAutomaticErrorData({
                    title: title || "Error!",
                    isClose: true,
                    message: message || "Failed to generate client secret!",
                });
            }
        }
    };
    
    const handleUpdate = async (key: string, value: any) => {
        try {
            const { status } = await axios.put(`/api/backend/identity-application/${generalizeData(application_details, "id")}`, {
                key,
                value
            });
            if (status === 200 || status === 204) {
                // console.log({ status, data });
                handleUpdateAppDetails(key, value);
                handleStateUpdate(key, value);
                setAutomaticSuccessData({
                    title: "Success!",
                    isManual: true,
                    message: "Application details updated successfully.",
                });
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

            if (status === 403) {
                setAutomaticErrorData({
                    title: "Access Denied!",
                    isClose: true,
                    message: message || "You don't have permission to access this item. Please contact your administrator.",
                });
            } else {
                setAutomaticErrorData({
                    title: title || "Error!",
                    isClose: true,
                    message: message || "Failed to generate client secret!",
                });
            }
        }
    };

    const handleStateUpdate = (key: string, value: any) => {
        const updated_app_details = {
            ...application_details,
            [key]: value
        };
        setApplicationDetails(updated_app_details);

        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        
        setValidationErrors(filteredValidationErrors);
    };

    return (
        <div className="application-general-settings">
            <div className="application-form">
                <div className="input-title-description">
                    <div className="title">
                        Application Display Name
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
                            placeholder={""}
                            defaultValue={generalizeData(application_data, "displayName") || ""}
                            disabled
                        />
                    </AppClientWrapper>
                </div>
            </div>

            <PermissionCheckWrapper
                auth_user={auth_user}
                permissionName={"tenant"} // For host user
                from={"Application General Settings"}
            >
                <div className="application-form">
                    <div className="input-title-description">
                        <div className="title">
                            Enable or Disable Application
                        </div>
                        <div className="description">
                            Enable or disable this application. Disabling it prevents any connections and blocks access token requests.
                        </div>
                    </div>
                    <div className="input-container">
                        <div className="radio-buttons">
                            <div className="buttons-and-title"
                                onClick={() => handleUpdate("isEnabled", true)}
                            >
                                <Image
                                    src={application_details?.isEnabled ? icons?.radio_button_on : icons?.radio_button_off}
                                    width={18}
                                    height={18}
                                    alt='radio-button'
                                />
                                <div className="title">Enabled</div>
                            </div>
                            
                            <div className="buttons-and-title"
                                onClick={() => handleUpdate("isEnabled", false)}
                            >
                                <Image
                                    src={!application_details?.isEnabled ? icons?.radio_button_on : icons?.radio_button_off}
                                    width={18}
                                    height={18}
                                    alt='radio-button'
                                />
                                <div className="title">Disabled</div>
                            </div>
                        </div>
                    </div>
                </div>
            </PermissionCheckWrapper>

            <div className="application-form">
                <div className="input-title-description">
                    <div className="title">
                        Client Id
                    </div>
                    <div className="description">
                        This is a system generated unique application identifier. This cannot be edited or changed.
                    </div>
                </div>
                <div className="input-container">
                    <AppClientWrapper>
                        <input
                            suppressHydrationWarning
                            type="text"
                            defaultValue={generalizeData(application_data, "clientId") || ""}
                            disabled
                        />
                    </AppClientWrapper>
                </div>
            </div>

            <PermissionCheckWrapper
                auth_user={auth_user}
                permissionName={"tenant"} // For host user
                from={"Application General Settings"}
            >
                <div className="application-form">
                    <div className="input-title-description">
                        <div className="title">
                            License Region
                        </div>
                        <div className="description">
                            License region is where your license information is stored. this cannot be changed.
                        </div>
                    </div>
                    <div className="input-container">
                        <AppClientWrapper>
                            <input
                                suppressHydrationWarning
                                type="text"
                                defaultValue={generalizeData(application_data, "regionCode") || ""}
                                // defaultValue={generalizeData(application_data, "regionCode") || "eu-west-1"}
                                disabled
                            />
                        </AppClientWrapper>
                    </div>
                </div>
            </PermissionCheckWrapper>

            <PermissionCheckWrapper
                auth_user={auth_user}
                permissionName={"host"} // For host user
                from={"Application General Settings"}
            >
                <div className="application-form">
                    <div className="input-title-description">
                        <div className="title">
                            Application Type
                        </div>
                        <div className="description">
                            Indicates whether the application is Machine-to-Machine (M2M) or UI-based. UI applications are used for interactive user logins, while M2M applications are used for machine-to-machine authentication.
                        </div>
                    </div>
                    <div className="input-container">
                        <AppClientWrapper>
                            <input
                                suppressHydrationWarning
                                type="text"
                                defaultValue={generalizeData(application_data, "applicationType") || ""}
                                disabled
                            />
                        </AppClientWrapper>
                    </div>
                </div>
            </PermissionCheckWrapper>

            <div className="application-form">
                <div className="input-title-description">
                    <div className="title">
                        Client Secret
                    </div>
                    <div className="description">
                        Add this secret code to your app to obtain a bearer token from the auth server. It’s shown only once, if you lose it, regenerate it and store it safely.
                    </div>
                </div>
                <div className="input-container">
                    <AppClientWrapper>
                        <input
                            suppressHydrationWarning
                            type="text"
                            value={"XXXXXXXXXXXXXXXXXXX"}
                            readOnly
                        />
                    </AppClientWrapper>
                    <div
                        className='label'
                        onClick={generateNewClientSecret}
                    >
                        Regenerate Secret
                    </div>
                </div>
            </div>

            <PermissionCheckWrapper
                auth_user={auth_user}
                permissionName={"host"} // For host user
                from={"Application General Settings"}
            >
                {
                    application_details?.applicationType === "UI" && (
                        <>
                            <div className="application-form">
                                <div className="input-title-description">
                                    <div className="title">
                                        RedirectUri
                                    </div>
                                    <div className="description">
                                        The URI where users are redirected after successful authentication. This endpoint receives the authorization response from the OpenID Connect provider.
                                    </div>
                                </div>
                                <div className="input-container">
                                    <AppClientWrapper>
                                        <input
                                            suppressHydrationWarning
                                            type="text"
                                            className={getErrorMessagesByKey(validationErrors, "redirectUri")?.length ? "error-field" : ""}
                                            placeholder={"Enter redirect URI here..."}
                                            defaultValue={generalizeData(application_details, "redirectUri") || ""}
                                            onChange={(e: any) => handleStateUpdate("redirectUri", e.target.value)}
                                        />
                                        <Image
                                            className='tik-img'
                                            src={icons.circle_fill_success_tik}
                                            onClick={() => handleUpdate("redirectUri", application_details?.redirectUri)}
                                            width={18} height={18}
                                            alt='success-fill-tik'
                                        />
                                    </AppClientWrapper>
                                    {
                                        getErrorMessagesByKey(validationErrors, "redirectUri")?.length ? (
                                            <div  className="error-messages">
                                                {
                                                    getErrorMessagesByKey(validationErrors, "redirectUri")?.map((error: any, idx: number) => {
                                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                                    })
                                                }
                                            </div>
                                        ) : null
                                    }
                                </div>
                            </div>

                            <div className="application-form">
                                <div className="input-title-description">
                                    <div className="title">
                                        PostLogoutRedirectUri
                                    </div>
                                    <div className="description">
                                        The URI where users are redirected after completing the logout process. This allows the application to handle post-logout actions or display a confirmation page.
                                    </div>
                                </div>
                                <div className="input-container">
                                    <AppClientWrapper>
                                        <input
                                            suppressHydrationWarning
                                            type="text"
                                            className={getErrorMessagesByKey(validationErrors, "postLogoutRedirectUri")?.length ? "error-field" : ""}
                                            placeholder={"Enter post logout redirect URI here..."}
                                            defaultValue={generalizeData(application_details, "postLogoutRedirectUri") || ""}
                                            onChange={(e: any) => handleStateUpdate("postLogoutRedirectUri", e.target.value)}
                                        />
                                        <Image
                                            className='tik-img'
                                            src={icons.circle_fill_success_tik}
                                            onClick={() => handleUpdate("postLogoutRedirectUri", application_details?.postLogoutRedirectUri)}
                                            width={18} height={18}
                                            alt='success-fill-tik'
                                        />
                                    </AppClientWrapper>
                                    {
                                        getErrorMessagesByKey(validationErrors, "postLogoutRedirectUri")?.length ? (
                                            <div  className="error-messages">
                                                {
                                                    getErrorMessagesByKey(validationErrors, "postLogoutRedirectUri")?.map((error: any, idx: number) => {
                                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                                    })
                                                }
                                            </div>
                                        ) : null
                                    }
                                </div>
                            </div>
                        </>
                    )
                }
            </PermissionCheckWrapper>

            <PermissionCheckWrapper
                auth_user={auth_user}
                permissionName={"tenant"} // For tenant user
                from={"Application General Settings"}
            >
                <div className="application-form">
                    <div className="input-title-description">
                        <div className="title">
                            Allowed Domain 1
                        </div>
                        <div className="description">
                            Allowed domains are the client application domains permitted to use JWTs issued by this application to access the YJS server.
                        </div>
                    </div>
                    <div className="input-container">
                        <AppClientWrapper>
                            <input
                                suppressHydrationWarning
                                type="text"
                                placeholder={"Enter domain here..."}
                                className={getErrorMessagesByKey(validationErrors, "allowedDomain1")?.length ? "error-field" : ""}
                                defaultValue={generalizeData(application_details, "allowedDomain1") || ""}
                                onChange={(e: any) => handleStateUpdate("allowedDomain1", e.target.value)}
                            />
                            <Image
                                className='tik-img'
                                src={icons.circle_fill_success_tik}
                                onClick={() => handleUpdate("allowedDomain1", application_details?.allowedDomain1)}
                                width={18} height={18}
                                alt='success-fill-tik'
                            />
                        </AppClientWrapper>
                        {
                            getErrorMessagesByKey(validationErrors, "allowedDomain1")?.length ? (
                                <div  className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "allowedDomain1")?.map((error: any, idx: number) => {
                                            return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                        })
                                    }
                                </div>
                            ) : null
                        }
                    </div>
                </div>

                <div className="application-form">
                    <div className="input-title-description">
                        <div className="title">
                            Allowed Domain 2
                        </div>
                        <div className="description">
                            Allowed domains are the client application domains permitted to use JWTs issued by this application to access the YJS server.
                        </div>
                    </div>
                    <div className="input-container">
                        <AppClientWrapper>
                            <input
                                suppressHydrationWarning
                                type="text"
                                placeholder={"Enter domain here..."}
                                className={getErrorMessagesByKey(validationErrors, "allowedDomain2")?.length ? "error-field" : ""}
                                defaultValue={generalizeData(application_details, "allowedDomain2") || ""}
                                onChange={(e: any) => handleStateUpdate("allowedDomain2", e.target.value)}
                            />
                            <Image
                                className='tik-img'
                                src={icons.circle_fill_success_tik}
                                onClick={() => handleUpdate("allowedDomain2", application_details?.allowedDomain2)}
                                width={18} height={18}
                                alt='success-fill-tik'
                            />
                        </AppClientWrapper>
                        {
                            getErrorMessagesByKey(validationErrors, "allowedDomain2")?.length ? (
                                <div  className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "allowedDomain2")?.map((error: any, idx: number) => {
                                            return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                        })
                                    }
                                </div>
                            ) : null
                        }
                    </div>
                </div>

                <div className="application-form">
                    <div className="input-title-description">
                        <div className="title">
                            Allowed Domain 3
                        </div>
                        <div className="description">
                            Allowed domains are the client application domains permitted to use JWTs issued by this application to access the YJS server.
                        </div>
                    </div>
                    <div className="input-container">
                        <AppClientWrapper>
                            <input
                                suppressHydrationWarning
                                type="text"
                                placeholder={"Enter domain here..."}
                                className={getErrorMessagesByKey(validationErrors, "allowedDomain3")?.length ? "error-field" : ""}
                                defaultValue={generalizeData(application_details, "allowedDomain3") || ""}
                                onChange={(e: any) => handleStateUpdate("allowedDomain3", e.target.value)}
                            />
                            <Image
                                className='tik-img'
                                src={icons.circle_fill_success_tik}
                                onClick={() => handleUpdate("allowedDomain3", application_details?.allowedDomain3)}
                                width={18} height={18}
                                alt='success-fill-tik'
                            />
                        </AppClientWrapper>
                        {
                            getErrorMessagesByKey(validationErrors, "allowedDomain3")?.length ? (
                                <div  className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "allowedDomain3")?.map((error: any, idx: number) => {
                                            return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                        })
                                    }
                                </div>
                            ) : null
                            // <p className="p-transparent">N/A</p>
                        }
                    </div>
                </div>
            </PermissionCheckWrapper>
        </div>
    )
}

export default AppGeneralSettings
