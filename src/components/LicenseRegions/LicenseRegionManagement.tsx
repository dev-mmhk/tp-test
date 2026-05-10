'use client'
import AppClientWrapper from '@/components/AppClientWrapper/AppClientWrapper';
import icons from '@/constants/icons';
import { useGlobalStore } from '@/stores/useGlobalState';
import { useLicenseRegionStore } from '@/stores/useLicenseRegionState';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';
import Image from 'next/image';
// import Switch from '@/components/Customs/Switch/Switch';
// import { useRoleSettingStore } from '@/stores/useSettingState';
import React, { useEffect } from 'react';

const LicenseRegionManagement: React.FC<any> = ({ isUpdating }: any) => {
    const { managing_license_region, setManagingLicenseRegion } = useLicenseRegionStore();
    const { validationErrors, setValidationErrors } = useGlobalStore();
    useEffect(() => {
        if (!isUpdating) {
            const new_license_region: any = {
                code: "", //"CmAGmFPa6U5Cf38XWiORhpFA7Vv6EvzpvaxJA6ueWLQAplQqg-",
                name: "", // "string",
                description: "", // "string", required
                isActive: true, // boolean
                // licenseServerUrl: "", // "string",
            }
            setManagingLicenseRegion(new_license_region);
        }
        
        return () => {
            setValidationErrors(null);
        }
    }, [isUpdating]);

    const handleUpdateLicenseState = (key: any, value: any) => {
        const updating_license_region = {
            ...managing_license_region,
            [key]: value,
        }
        setManagingLicenseRegion(updating_license_region);
        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        
        setValidationErrors(filteredValidationErrors);
    }

    return (
        <div className={"license-region-management-container"}>
            <div className="license-management-description">
                <div className="description">
                    License region represent actual license server deployment and should use standard code for each regions.
                </div>
            </div>

            <div className='field-container'
                style={isUpdating ? {
                    marginRight: 23,
                }: {}}
            >
                <div className="license-region-management-form">
                    <div className="input-title-description">
                        <div className="title">
                            License Region Name
                        </div>
                    </div>
                    <div className="input-container">
                        <AppClientWrapper>
                            <input
                                suppressHydrationWarning
                                type='text' autoFocus
                                className={getErrorMessagesByKey(validationErrors, "name")?.length ? "error-field" : ""}
                                value={managing_license_region?.name || ""}
                                onChange={(e: any) => handleUpdateLicenseState("name", e.target.value)}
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

                {
                    isUpdating ? null : (
                        <div className="license-region-management-form">
                            <div className="input-title-description">
                                <div className="title">
                                    License Region Code
                                </div>
                            </div>
                            <div className="input-container">
                                <AppClientWrapper>
                                    <input
                                        suppressHydrationWarning
                                        type='text'
                                        className={getErrorMessagesByKey(validationErrors, "code")?.length ? "error-field" : ""}
                                        value={managing_license_region?.code || ""}
                                        onChange={(e: any) => handleUpdateLicenseState("code", e.target.value)}
                                    />
                                    {
                                        getErrorMessagesByKey(validationErrors, "code")?.length ? (
                                            <div  className="error-messages">
                                                {
                                                    getErrorMessagesByKey(validationErrors, "code")?.map((error: any, idx: number) => {
                                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                                    })
                                                }
                                            </div>
                                        ) : null
                                    }
                                </AppClientWrapper>
                            </div>
                        </div>
                    )
                }
                
                {/* <div className="license-region-management-form">
                    <div className="input-title-description">
                        <div className="title">
                            License Server Url
                        </div>
                    </div>
                    <div className="input-container">
                        <AppClientWrapper>
                            <input
                                suppressHydrationWarning
                                type='text'
                                value={managing_license_region?.licenseServerUrl || ""}
                                onChange={(e: any) => handleUpdateLicenseState("licenseServerUrl", e.target.value)}
                            />
                        </AppClientWrapper>
                    </div>
                </div> */}

                <div className="radio-buttons">
                    <div className="buttons-and-title"
                        onClick={() => handleUpdateLicenseState("isActive", true)}
                    >
                        <Image
                            src={managing_license_region?.isActive ? icons?.radio_button_on : icons?.radio_button_off}
                            width={18}
                            height={18}
                            alt='radio-button'
                        />
                        <div className="title">Enabled</div>
                    </div>
                    
                    <div className="buttons-and-title"
                        onClick={() => handleUpdateLicenseState("isActive", false)}
                    >
                        <Image
                            src={!managing_license_region?.isActive ? icons?.radio_button_on : icons?.radio_button_off}
                            width={18}
                            height={18}
                            alt='radio-button'
                        />
                        <div className="title">Disabled</div>
                    </div>
                </div>

                <div className="license-region-management-form">
                    <div className="input-title-description">
                        <div className="title">
                            Description
                        </div>
                    </div>
                    <div className="input-container">
                        <AppClientWrapper>
                            <textarea
                                suppressHydrationWarning
                                role='textbox'
                                className={getErrorMessagesByKey(validationErrors, "description")?.length ? "error-field" : ""}
                                value={managing_license_region?.description || ""}
                                onChange={(e: any) => handleUpdateLicenseState("description", e.target.value)}
                            />
                            {
                                getErrorMessagesByKey(validationErrors, "description")?.length ? (
                                    <div  className="error-messages">
                                        {
                                            getErrorMessagesByKey(validationErrors, "description")?.map((error: any, idx: number) => {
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
        </div>
    )
}

export default LicenseRegionManagement;
