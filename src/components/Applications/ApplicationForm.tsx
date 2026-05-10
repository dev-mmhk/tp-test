import React, { useEffect } from 'react';
import "./Applications.scss";
import Select from '@/components/Customs/Select/Select';
import Image from 'next/image';
import icons from '@/constants/icons';
import PermissionCheckWrapper from '../PermissionCheckWrapper/PermissionCheckWrapper';
import { useAppConfig } from '@/app/context/AppConfigContext';
import { useGlobalStore } from '@/stores/useGlobalState';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';
// import { generalizeData } from '@/utils/services/generalization/generalizeData';

type Props = {
    select_tag_list?: any;
    application_data?: any;
    handleUpdateNewApplicationData: (key: string, value: any) => void;
}

const ApplicationForm: React.FC<Props> = ({select_tag_list, application_data, handleUpdateNewApplicationData }: Props) => {
    const { auth_user } = useAppConfig();
    const { validationErrors, setValidationErrors } = useGlobalStore();
    useEffect(() => { 
        return () => {
            setValidationErrors(null);
        }
    }, []);
    return (
        <div className='application-create-form'>
            <div className="field-container">
                <div className="description-container">
                    <div className="description">
                        <div className="header">Application Name</div>
                        <div className="content">
                            This should represent your actual business or organization, not a nickname or placeholder.
                        </div>
                    </div>
                    <div className="description">
                        <div className="header">Client Secret</div>
                        <div className="content">
                            <p>Client secret used for WebSocket Authentication. This secret will only be displayed once. Please copy it immediately and store it in a secure location.</p>
                            <p>If you lose it, you will need to generate a new secret, it cannot be retrieved later.</p>
                        </div>
                    </div>
                </div>

                <div className="input-container">
                    <div className="header">Name</div>
                    <input
                        suppressHydrationWarning
                        type="text"
                        defaultValue={application_data?.name || ""}
                        className={getErrorMessagesByKey(validationErrors, "displayName")?.length ? "error-field" : ""}
                        onChange={(e: any) => handleUpdateNewApplicationData("displayName", e.target.value)}
                        autoFocus={getErrorMessagesByKey(validationErrors, "displayName")?.length ? true : true}
                    />
                    {
                        getErrorMessagesByKey(validationErrors, "displayName")?.length ? (
                            <div  className="error-messages">
                                {
                                    getErrorMessagesByKey(validationErrors, "displayName")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>

                <PermissionCheckWrapper
                    auth_user={auth_user}
                    permissionName={"tenant"} // For tenant user
                    from={"ApplicationForm"}
                >
                    <div className="input-container">
                        <div className="header">License Region</div>
                        <Select
                            className={`select-input ${getErrorMessagesByKey(validationErrors, "regionCode")?.length ? "error-field" : ""}`}
                            items={select_tag_list?.map((item: any) => ({
                                key: item?.code,
                                value: item?.code,
                                label: item?.name,
                            }))}
                            value={application_data?.regionCode || null}
                            onChange={(value: any) => {
                                handleUpdateNewApplicationData("regionCode", value);
                                // setLicenseRegion(value);
                                // if (user?.roleNames?.[0] === value) return;
                                // handleParentCallback({ user, key: 'roleNames', value: value });
                                // handleUpdate("roleNames", [value]);
                            }}
                            showSearch={false}
                            maxHeight={200}
                        >
                            <p style={{textTransform: 'capitalize'}}>{ select_tag_list?.find((item: any) => item?.code === application_data?.regionCode)?.name || "Select License Region"}</p>
                            <Image
                                src={icons.drop_down_arrow}
                                width={16} height={12}
                                alt='dropdown-arrow'
                            />
                        </Select>
                        {
                            getErrorMessagesByKey(validationErrors, "regionCode")?.length ? (
                                <div  className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "regionCode")?.map((error: any, idx: number) => {
                                            return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                        })
                                    }
                                </div>
                            ) : null
                        }
                    </div>

                    <div className="input-container">
                        <div className="radio-buttons">
                            <div className="buttons-and-title"
                                onClick={() => handleUpdateNewApplicationData("isEnabled", true)}
                            >
                                <Image
                                    src={application_data?.isEnabled ? icons?.radio_button_on : icons?.radio_button_off}
                                    width={18}
                                    height={18}
                                    alt='radio-button'
                                />
                                <div className="title">Enabled</div>
                            </div>
                            
                            <div className="buttons-and-title"
                                onClick={() => handleUpdateNewApplicationData("isEnabled", false)}
                            >
                                    <Image
                                        src={!application_data?.isEnabled ? icons?.radio_button_on : icons?.radio_button_off}
                                        width={18}
                                        height={18}
                                        alt='radio-button'
                                    />
                                    <div className="title">Disabled</div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="input-container">
                            <div className="header">Allowed Domain 1</div>
                            <input
                                suppressHydrationWarning
                                type="text"
                                defaultValue={application_data?.allowedDomain1 || ""}
                                onChange={(e: any) => handleUpdateNewApplicationData("allowedDomain1", e.target.value)}
                            />
                        </div>

                        <div className="input-container">
                            <div className="header">Allowed Domain 2</div>
                            <input
                                suppressHydrationWarning
                                type="text"
                                defaultValue={application_data?.allowedDomain2 || ""}
                                onChange={(e: any) => handleUpdateNewApplicationData("allowedDomain2", e.target.value)}
                            />
                        </div>

                        <div className="input-container">
                            <div className="header">Allowed Domain 3</div>
                            <input
                                suppressHydrationWarning
                                type="text"
                                defaultValue={application_data?.allowedDomain3 || ""}
                                onChange={(e: any) => handleUpdateNewApplicationData("allowedDomain3", e.target.value)}
                            />
                        </div>
                </PermissionCheckWrapper>
                
                <PermissionCheckWrapper
                    auth_user={auth_user}
                    permissionName={"host"} // For host user
                    from={"ApplicationForm"}
                >
                    <div className="input-container">
                        <div className="header">Application Type</div>
                        <Select
                            className={`select-input ${ getErrorMessagesByKey(validationErrors, "applicationType")?.length ? "error-field" : ""}`}
                            items={[
                                {key: "UI", value: 0, label: "UI"},
                                {key: "M2M", value: 1, label: "M2M"},
                            ]}
                            value={application_data?.applicationType || null}
                            onChange={(value: any) => {
                                handleUpdateNewApplicationData("redirectUri", "");
                                handleUpdateNewApplicationData("postLogoutRedirectUri", "");
                                handleUpdateNewApplicationData("applicationType", value);
                            }}
                            showSearch={false}
                            maxHeight={300}
                        >
                            <p style={{ textTransform: 'capitalize' }}>
                                {
                                    application_data?.applicationType === 1 ? "M2M"
                                    : application_data?.applicationType === 0 ? "UI" 
                                    : "Select Application Type"
                                }
                            </p>
                            <Image
                                src={icons.drop_down_arrow}
                                width={16} height={12}
                                alt='dropdown-arrow'
                            />
                        </Select>
                        {
                            getErrorMessagesByKey(validationErrors, "applicationType")?.length ? (
                                <div  className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "applicationType")?.map((error: any, idx: number) => {
                                            return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                        })
                                    }
                                </div>
                            ) : null
                        }
                    </div>

                    {
                        application_data?.applicationType === 0 && (
                            <>
                                <div className="input-container">
                                    <div className="header">Redirect URI</div>
                                    <input
                                        suppressHydrationWarning
                                        type="text"
                                        className={getErrorMessagesByKey(validationErrors, "redirectUri")?.length ? "error-field" : ""}
                                        defaultValue={application_data?.redirectUri || ""}
                                        onChange={(e: any) => handleUpdateNewApplicationData("redirectUri", e.target.value)}
                                    />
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

                                <div className="input-container">
                                    <div className="header">Post Logout Redirect URI</div>
                                    <input
                                        suppressHydrationWarning
                                        type="text"
                                        className={getErrorMessagesByKey(validationErrors, "postLogoutRedirectUri")?.length ? "error-field" : ""}
                                        defaultValue={application_data?.postLogoutRedirectUri || ""}
                                        onChange={(e: any) => handleUpdateNewApplicationData("postLogoutRedirectUri", e.target.value)}
                                    />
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
                            </>
                        )
                    }
                </PermissionCheckWrapper>
            </div>
        </div>
    )
}

export default ApplicationForm;




    