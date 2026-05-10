"use client"
import React, { useEffect, useState } from 'react';
import { useGlobalStore } from '@/stores/useGlobalState';
import Image from 'next/image';
import icons from '@/constants/icons';
import Select from '@/components/Customs/Select/Select';
import { useAppConfig } from '@/app/context/AppConfigContext';
import { buildTimezones } from '@/utils/services/time-date/time-date-service';
import axios from 'axios';
import "./GeneralSettings.scss";
import PermissionCheckWrapper from '@/components/PermissionCheckWrapper/PermissionCheckWrapper';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import Switch from '@/components/Customs/Switch/Switch';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';
// import ApplicationForm from '@/components/Applications/ApplicationForm';
// import Modal from '@/components/Customs/Modal/Modal';
// import { useRouter } from 'next/navigation';
// import { TIMEZONES } from '@/constants/time-date';
// import AppClientWrapper from '@/components/AppClientWrapper/AppClientWrapper';

const GeneralSettings: React.FC<any> = ({ all_time_zones, incoming_time_zone, emailing_settings }: any) => {
    const { app_config_data, auth_user } = useAppConfig();
    const [TIMEZONES, __] = useState<any[]>(buildTimezones(all_time_zones || []));
    const {
        current_timezone, setCurrentTimezone,
        // showModal, setShowModal,
        setManualSuccessData, setAutomaticErrorData, setAutomaticSuccessData,
        validationErrors, setValidationErrors,
    } = useGlobalStore();
    const [isTimeZoneApiCalling, setIsTimeZoneApiCalling] = useState<any>(false);
    // const router = useRouter();
    useEffect(() => { 
        if (!current_timezone) {
            setCurrentTimezone(incoming_time_zone)
        }
    }, [incoming_time_zone]);
    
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

    const handleChangeCurrentTimezone = async (new_timezone: any) => {
        try { 
            const payload: any = {
                timezone: new_timezone
            };
            // setIsTimeZoneApiCalling(true);
            setCurrentTimezone(new_timezone);
            const { status } = await axios.post(`/api/backend/settings/timezone-management`, payload);
            // console.log({ status, data });
            if (status === 200 || status === 204) {
                const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== "timezone"?.toLowerCase());
                // console.log({filteredValidationErrors, key});
                
                handleValidationErrors(filteredValidationErrors);
                setCurrentTimezone(new_timezone);
                setIsTimeZoneApiCalling(false);
                
                setManualSuccessData({
                    title: "Success!",
                    isManual: true,
                    message: "Your time zone has been updated successfully.",
                });
            }
        } catch (err: any) {
            const { data, title, message, status } = err?.response?.data || {};
            setCurrentTimezone(null);
            setIsTimeZoneApiCalling(false);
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
                message: message || "Updating failed!",
            });
            // if (status === 403) {
            //     setAutomaticErrorData({
            //         title: "Access Denied!",
            //         isClose: true,
            //         message: message || "You don't have permission to access this item. Please contact your administrator.",
            //     });
            // } else {
            //      setAutomaticErrorData({
            //         title: title || "Error!",
            //         isClose: true,
            //         message: message || "Update timezone failed!",
            //     });
            // }
        }
    };

    const [smtpSettings, setSmtpSettings] = useState<any>({
        smtpHost: "",
        smtpPort: "",
        smtpUserName: "",
        smtpPassword: "",
        smtpDomain: "",
        smtpEnableSsl: false,
        smtpUseDefaultCredentials: false,
        defaultFromAddress: "",
        defaultFromDisplayName: "",
    });

    const [smtpHost, setSmtpHost] = useState<string>("");
    const [smtpPort, setSmtpPort] = useState<string>("");
    const [smtpUserName, setSmtpUserName] = useState<string>("");
    const [smtpPassword, setSmtpPassword] = useState<string>("");
    const [smtpDomain, setSmtpDomain] = useState<string>("");
    const [defaultFromAddress, setDefaultFromAddress] = useState<string>("");
    const [defaultFromDisplayName, setDefaultFromDisplayName] = useState<string>("");

    useEffect(() => { 
        // console.log({ emailing_settings });
        try {
            setSmtpSettings(emailing_settings);
            const {
                smtpHost, smtpPort, smtpUserName,
                smtpPassword, smtpDomain,
                // smtpEnableSsl, smtpUseDefaultCredentials,
                defaultFromAddress, defaultFromDisplayName
            } = emailing_settings;
            setSmtpHost(smtpHost || "");
            setSmtpPort(smtpPort || "");
            setSmtpUserName(smtpUserName || "");
            setSmtpPassword(smtpPassword || "");
            setSmtpDomain(smtpDomain || "");
            setDefaultFromAddress(defaultFromAddress || "");
            setDefaultFromDisplayName(defaultFromDisplayName || "");
        } catch (error: any) {
            console.log("Failed to set general settings.");
        }
    }, [emailing_settings]);

    const handleUpdate = async (key: string, value?: any, setState?: any) => {
        try {
            const payload: any = {
                key: key,
            };
            payload["value"] = value;
            if(key === "smtpPort"){
                payload["value"] = Number(value);
            }
            const { status } = await axios.put(`/api/backend/settings`, {current_smtp_settings: smtpSettings, data_payload: payload});
            if (status === 200 || status === 204) {
                const updated_smtp_settings = {
                    ...smtpSettings,
                    [key]: value
                };
                setSmtpSettings(updated_smtp_settings);
                if (setState) {
                    setState(value);
                }
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: `Settings updated successfully.`,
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

            setTimeout(() => {
                setAutomaticErrorData({
                    title: title || "Error!",
                    isClose: true,
                    message: message || "Updating failed!",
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
                //         message: message || "Updating failed!",
                //     });
                // }
            }, 500);
        }
    };

    const handleStateUpdate = (key: string, value: any, setState: any) => {
        setState(value);

        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        
        setValidationErrors(filteredValidationErrors);
    };
    return (
        <React.Fragment>
            <div className="general-settings-container">

                <div className="general-settings-form">
                    <div className="input-title-description">
                        <div className="title">
                            Default Language
                        </div>
                        <div className="description">
                            To select the default UI language. Currently we support only English language.
                        </div>
                    </div>
                    <div className="input-container">
                        <input
                            suppressHydrationWarning
                            type="text"
                            placeholder={"English (en)"}
                            value={app_config_data?.setting?.values?.["Abp.Localization.DefaultLanguage"] || ""} // "English (en)"
                            onChange={(e: any) => console.log(e.target.value)}
                            disabled
                        />
                    </div>
                </div>
                
                <PermissionCheckWrapper permissionName={"SettingManagement.TimeZone"} from={"Settings > GeneralSettings"}>
                    <div className="general-settings-form">
                        <div className="input-title-description">
                            <div className="title">
                                TimeZone
                            </div>
                            <div className="description">
                                All proof timestamps are permanently stored in UTC in the database. This setting only controls how dates and times are displayed in the user interface.
                            </div>
                        </div>
                        <div className="input-container">
                            <Select
                                className={`select-input ${getErrorMessagesByKey(validationErrors, "smtpHost")?.length ? "error-field" : ""}`}
                                items={TIMEZONES} // [{key, value, label}]
                                value={current_timezone}
                                onChange={(data: any) => handleChangeCurrentTimezone(data)}
                                showSearch={true}
                                maxHeight={270}
                            >
                                <p>
                                    {
                                        isTimeZoneApiCalling ? ""
                                        : TIMEZONES?.find((ctz: any) => ctz?.key === current_timezone)?.label || current_timezone || "Select Timezone"
                                    }
                                </p>
                                <Image
                                    src={icons.drop_down_arrow}
                                    // onClick={(e: any) => {
                                    //     e.stopPropagation();
                                    //     setCurrentTimezone(null);
                                    // }}
                                    // src={current_timezone ? icons.circle_cross : icons.drop_down_arrow}
                                    width={16} height={12}
                                    alt='dropdown-arrow'
                                />
                            </Select>
                            {
                                getErrorMessagesByKey(validationErrors, "timezone")?.length ? (
                                    <div className="error-messages">
                                        {
                                            getErrorMessagesByKey(validationErrors, "timezone")?.map((error: any, idx: number) => {
                                                return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                            })
                                        }
                                    </div>
                                ) : null
                            }
                        </div>
                    </div>
                </PermissionCheckWrapper>

                <PermissionCheckWrapper
                    from={"Settings > GeneralSettings"}
                    permission_key={"host-user-permission"}
                    isPermissible={!generalizeData(auth_user, "tenant_id")} // host user = no tenant_id; logic: !generalizeData(auth_user, "tenant_id")
                >

                    <div className="general-settings-form">
                        <div className="input-title-description">
                            <div className="title">
                                SMTP Host
                            </div>
                            <div className="description">
                                Add your SMTP host server details for settings the email provider.
                            </div>
                        </div>
                        <div className="input-container">
                            <input
                                suppressHydrationWarning
                                type="text"
                                placeholder={"your smtp server"}
                                className={`${getErrorMessagesByKey(validationErrors, "smtpHost")?.length ? "error-field" : ""}`}
                                value={smtpHost || ""}
                                onChange={(e: any) => {
                                    // setSmtpHost(value);
                                    const value = e.target.value;
                                    handleStateUpdate("smtpHost",value, setSmtpHost)
                                }}
                                onKeyDown={(e: any) => {
                                    if (e.key === "Enter") {
                                        handleUpdate("smtpHost", smtpHost, setSmtpHost);
                                    }
                                }}
                            />
                            <Image
                                className='tik-img'
                                src={icons.circle_fill_success_tik}
                                onClick={() => handleUpdate("smtpHost", smtpHost, setSmtpHost)}
                                width={18} height={18}
                                alt='success-fill-tik'
                            />
                            {
                                getErrorMessagesByKey(validationErrors, "smtpHost")?.length ? (
                                    <div className="error-messages">
                                        {
                                            getErrorMessagesByKey(validationErrors, "smtpHost")?.map((error: any, idx: number) => {
                                                return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                            })
                                        }
                                    </div>
                                ) : null
                            }
                        </div>
                    </div>
                    
                    <div className="general-settings-form">
                        <div className="input-title-description">
                            <div className="title">
                                SMTP Port
                            </div>
                            <div className="description">
                                Add your SMTP port server details of the SMTP provider.
                            </div>
                        </div>
                        <div className="input-container">
                            <input
                                suppressHydrationWarning
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                placeholder={"your smtp port"}
                                className={`${getErrorMessagesByKey(validationErrors, "smtpPort")?.length ? "error-field" : ""}`}
                                value={smtpPort || ""} 
                                onChange={(e: any) => {
                                    const value = e.target.value.replace(/[^0-9]/g, "");
                                    // setSmtpPort(value);
                                    handleStateUpdate("smtpPort", value, setSmtpPort);
                                }}
                                onKeyDown={(e: any) => {
                                    if (e.key === "Enter") {
                                        handleUpdate("smtpPort", smtpPort, setSmtpPort);
                                    }
                                }}
                            />
                            <Image
                                className='tik-img'
                                src={icons.circle_fill_success_tik}
                                onClick={() => handleUpdate("smtpPort", smtpPort, setSmtpPort)}
                                width={18} height={18}
                                alt='success-fill-tik'
                            />
                            {
                                getErrorMessagesByKey(validationErrors, "smtpPort")?.length ? (
                                    <div className="error-messages">
                                        {
                                            getErrorMessagesByKey(validationErrors, "smtpPort")?.map((error: any, idx: number) => {
                                                return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                            })
                                        }
                                    </div>
                                ) : null
                            }
                        </div>
                    </div>

                    <div className="general-settings-form">
                        <div className="input-title-description">
                            <div className="title">
                                SMTP Username
                            </div>
                            <div className="description">
                                Add your SMTP username for settings the email provider and sending emails.
                            </div>
                        </div>
                        <div className="input-container">
                            <input
                                suppressHydrationWarning
                                type="text"
                                placeholder={"emailapikey"}
                                value={smtpUserName || ""}
                                className={`${getErrorMessagesByKey(validationErrors, "smtpUserName")?.length ? "error-field" : ""}`}
                                onChange={(e: any) => {
                                    // setSmtpUserName(e.target.value);
                                    const value = e.target.value;
                                    handleStateUpdate("smtpUserName", value, setSmtpUserName);
                                }}
                                onKeyDown={(e: any) => {
                                    if (e.key === "Enter") {
                                        handleUpdate("smtpUserName", smtpUserName, setSmtpUserName);
                                    }
                                }}
                            />
                            <Image
                                className='tik-img'
                                src={icons.circle_fill_success_tik}
                                onClick={() => handleUpdate("smtpUserName", smtpUserName, setSmtpUserName)}
                                width={18} height={18}
                                alt='success-fill-tik'
                            />
                            {
                                getErrorMessagesByKey(validationErrors, "smtpUserName")?.length ? (
                                    <div className="error-messages">
                                        {
                                            getErrorMessagesByKey(validationErrors, "smtpUserName")?.map((error: any, idx: number) => {
                                                return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                            })
                                        }
                                    </div>
                                ) : null
                            }
                        </div>
                    </div>

                    <div className="general-settings-form">
                        <div className="input-title-description">
                            <div className="title">
                                SMTP Password
                            </div>
                            <div className="description">
                                Add your SMTP password for settings the email provider and sending emails.
                            </div>
                        </div>
                        <div className="input-container">
                            <input
                                suppressHydrationWarning
                                type="text"
                                placeholder={"emailapikey"}
                                className={`${getErrorMessagesByKey(validationErrors, "smtpPassword")?.length ? "error-field" : ""}`}
                                value={smtpPassword || ""}
                                onChange={(e: any) => {
                                    setSmtpPassword(e.target.value);
                                    const value = e.target.value;
                                    handleStateUpdate("smtpPassword", value, setSmtpPassword);
                                }}
                                onKeyDown={(e: any) => {
                                    if (e.key === "Enter") {
                                        handleUpdate("smtpPassword", smtpPassword, setSmtpPassword);
                                    }
                                }}
                            />
                            <Image
                                className='tik-img'
                                src={icons.circle_fill_success_tik}
                                onClick={() => handleUpdate("smtpPassword", smtpPassword, setSmtpPassword)}
                                width={18} height={18}
                                alt='success-fill-tik'
                            />
                            {
                                getErrorMessagesByKey(validationErrors, "smtpPassword")?.length ? (
                                    <div className="error-messages">
                                        {
                                            getErrorMessagesByKey(validationErrors, "smtpPassword")?.map((error: any, idx: number) => {
                                                return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                            })
                                        }
                                    </div>
                                ) : null
                            }
                        </div>
                    </div>

                    <div className="general-settings-form">
                        <div className="input-title-description">
                            <div className="title">
                                SMTP Domain
                            </div>
                            <div className="description">
                                Add your sending domain for configuring the email domain.
                            </div>
                        </div>
                        <div className="input-container">
                            <input
                                suppressHydrationWarning
                                type="text"
                                placeholder={"emailapikey"}
                                className={`${getErrorMessagesByKey(validationErrors, "smtpDomain")?.length ? "error-field" : ""}`}
                                value={smtpDomain || ""}
                                onChange={(e: any) => {
                                    // setSmtpDomain(e.target.value);
                                    const value = e.target.value;
                                    handleStateUpdate("smtpDomain", value, setSmtpDomain);
                                }}
                                onKeyDown={(e: any) => {
                                    if (e.key === "Enter") {
                                        handleUpdate("smtpDomain", smtpDomain, setSmtpDomain);
                                    }
                                }}
                            />
                            <Image
                                className='tik-img'
                                src={icons.circle_fill_success_tik}
                                onClick={() => handleUpdate("smtpDomain", smtpDomain, setSmtpDomain)}
                                width={18} height={18}
                                alt='success-fill-tik'
                            />
                            {
                                getErrorMessagesByKey(validationErrors, "smtpDomain")?.length ? (
                                    <div  className="error-messages">
                                        {
                                            getErrorMessagesByKey(validationErrors, "smtpDomain")?.map((error: any, idx: number) => {
                                                return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                            })
                                        }
                                    </div>
                                ) : null
                            }
                        </div>
                    </div>

                    {/* Switches */}
                    <div className="general-settings-form">
                        <div className="input-title-description">
                            <div className="title">
                                Enable SSL
                            </div>
                            <div className="description">
                                Enable or disable ssl based on how your SMTP provider handle the SSL.
                            </div>
                        </div>
                        <div className="input-container">
                            <Switch
                                // className="switch"
                                // value={isEnableSSL}
                                value={smtpSettings?.smtpEnableSsl || false}
                                onChange={(value: any) => {
                                    handleUpdate("smtpEnableSsl", value);
                                }}
                                height={14} width={24}
                            />
                        </div>
                    </div>

                    <div className="general-settings-form">
                        <div className="input-title-description">
                            <div className="title">
                                Use Default Credentials
                            </div>
                            <div className="description">
                                Enable this to use the credentials of your logged in user of your operating system. (Usually set to false)
                            </div>
                        </div>
                        <div className="input-container">
                            <Switch
                                // className="switch"
                                // value={isEnableDefaultCredentials}
                                value={smtpSettings?.smtpUseDefaultCredentials || false}
                                onChange={(value: any) => {
                                    handleUpdate("smtpUseDefaultCredentials", value);
                                }}
                                height={14} width={24}
                            />
                        </div>
                    </div>
                    
                    <div className="general-settings-form">
                        <div className="input-title-description">
                            <div className="title">
                                Default From Address
                            </div>
                            <div className="description">
                                Set from address for displaying the from address in sending emails.
                            </div>
                        </div>
                        <div className="input-container">
                            <input
                                suppressHydrationWarning
                                type="text"
                                placeholder={"noreply@mydomain.com"}
                                className={`${getErrorMessagesByKey(validationErrors, "defaultFromAddress")?.length ? "error-field" : ""}`}
                                value={defaultFromAddress || ""}
                                onChange={(e: any) => {
                                    // setDefaultFromAddress(e.target.value)
                                    const value = e.target.value;
                                    handleStateUpdate("defaultFromAddress", value, setDefaultFromAddress);
                                }}
                                onKeyDown={(e: any) => {
                                    if (e.key === "Enter") {
                                        handleUpdate("defaultFromAddress", defaultFromAddress, setDefaultFromAddress);
                                    }
                                }}
                            />
                            <Image
                                className='tik-img'
                                src={icons.circle_fill_success_tik}
                                onClick={() => handleUpdate("defaultFromAddress", defaultFromAddress, setDefaultFromAddress)}
                                width={18} height={18}
                                alt='success-fill-tik'
                            />
                            {
                                getErrorMessagesByKey(validationErrors, "defaultFromAddress")?.length ? (
                                    <div  className="error-messages">
                                        {
                                            getErrorMessagesByKey(validationErrors, "defaultFromAddress")?.map((error: any, idx: number) => {
                                                return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                            })
                                        }
                                    </div>
                                ) : null
                            }
                        </div>
                    </div>

                    <div className="general-settings-form">
                        <div className="input-title-description">
                            <div className="title">
                                Default From DisplayName
                            </div>
                            <div className="description">
                                To set display name in emails that your recipient will see while they receive your email.
                            </div>
                        </div>
                        <div className="input-container">
                            <input
                                suppressHydrationWarning
                                type="text"
                                className={`${getErrorMessagesByKey(validationErrors, "defaultFromDisplayName")?.length ? "error-field" : ""}`}
                                placeholder={"Your Company Name"}
                                value={defaultFromDisplayName || ""}
                                onChange={(e: any) => {
                                    // setDefaultFromDisplayName(e.target.value)
                                    const value = e.target.value;
                                    handleStateUpdate("defaultFromDisplayName", value, setDefaultFromDisplayName);
                                }}
                                onKeyDown={(e: any) => {
                                    if (e.key === "Enter") {
                                        handleUpdate("defaultFromDisplayName", defaultFromDisplayName, setDefaultFromDisplayName);
                                    }
                                }}
                            />
                            <Image
                                className='tik-img'
                                src={icons.circle_fill_success_tik}
                                onClick={() => handleUpdate("defaultFromDisplayName", defaultFromDisplayName, setDefaultFromDisplayName)}
                                width={18} height={18}
                                alt='success-fill-tik'
                            />
                            {
                                getErrorMessagesByKey(validationErrors, "defaultFromDisplayName")?.length ? (
                                    <div  className="error-messages">
                                        {
                                            getErrorMessagesByKey(validationErrors, "defaultFromDisplayName")?.map((error: any, idx: number) => {
                                                return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                            })
                                        }
                                    </div>
                                ) : null
                            }
                        </div>
                    </div>
                </PermissionCheckWrapper>
            </div>
        </React.Fragment>
    )
}

export default GeneralSettings;
