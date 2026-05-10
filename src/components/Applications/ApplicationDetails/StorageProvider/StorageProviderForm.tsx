import React, { useEffect } from 'react';
import Select from '@/components/Customs/Select/Select';
import Image from 'next/image';
import icons from '@/constants/icons';
import { useGlobalStore } from '@/stores/useGlobalState';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import "./StorageProviderForm.scss";
// import { useAppConfig } from '@/app/context/AppConfigContext';
// import { generalizeData } from '@/utils/services/generalization/generalizeData';

type Props = {
    all_storage_providers?: any;
    application_data?: any;
    storage_provider_data?: any;
    handleUpdateLocalStorageProviderData: (key: string, value: any) => void;
}

const StorageProviderForm: React.FC<Props> = ({ all_storage_providers, storage_provider_data, handleUpdateLocalStorageProviderData }: Props) => {
    // const { auth_user } = useAppConfig();
    const { validationPopupErrors, setValidationPopupErrors } = useGlobalStore();
    useEffect(() => { 
        return () => {
            setValidationPopupErrors(null);
        }
    }, []);
    // console.log({validationPopupErrors});
    
    return (
        <div className='storage-provider-form'>
            <div className="field-container">
                <div className="description-container">
                    <div className="description">
                        <div className="header">Important Note</div>
                        <div className="content">
                            <p>Files are stored for 24 hours and automatically deleted. This is used for</p>
                            <p>managing the parsing job asynchronous and distributed.</p>
                        </div>
                    </div>
                </div>

                {/* Storage Provider */}
                <div className="input-container">
                    <div className="header">Storage Provider</div>
                    <Select
                        className={`select-input ${getErrorMessagesByKey(validationPopupErrors, "storageProvider")?.length ? "error-field" : ""}`}
                        items={all_storage_providers?.map((provider: any) => ({ key: provider.key, value: provider.value, label: provider.key }))}
                        value={storage_provider_data?.storageProvider}
                        onChange={(value: any) => handleUpdateLocalStorageProviderData("storageProvider", value)}
                        showSearch={false}
                        maxHeight={200}
                    >
                        <p style={{textTransform: 'capitalize'}}>{ all_storage_providers?.find((provider: any) => provider.value === storage_provider_data?.storageProvider)?.key || "Select Storage Provider" }</p>
                        <Image
                            src={icons.drop_down_arrow}
                            width={16} height={12}
                            alt='dropdown-arrow'
                        />
                    </Select>
                    {
                        getErrorMessagesByKey(validationPopupErrors, "storageProvider")?.length ? (
                            <div  className="error-messages">
                                {
                                    getErrorMessagesByKey(validationPopupErrors, "storageProvider")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>

                {/* Secret Key */}
                <div className="input-container">
                    <div className="header">Secret Key</div>
                    <input
                        suppressHydrationWarning
                        type="text"
                        // defaultValue={storage_provider_data?.secretKey || ""
                        value={'X'.repeat(generalizeData(storage_provider_data, "secretKey")?.length)}
                        className={getErrorMessagesByKey(validationPopupErrors, "secretKey")?.length ? "error-field" : ""}
                        onChange={(e: any) => {
                            const input = e.target.value;
                            const prevValue = generalizeData(storage_provider_data, "secretKey") || "";

                            let newValue = prevValue;

                            if (input?.length > prevValue.length) {
                                // user typed → take last character
                                newValue = prevValue + input[input.length - 1];
                            } else if (input.length < prevValue.length) {
                                // user deleted
                                newValue = prevValue.slice(0, -1);
                            }
                            handleUpdateLocalStorageProviderData("secretKey", newValue);
                        }}
                        // autoFocus={getErrorMessagesByKey(validationPopupErrors, "secretKey")?.length ? true : true}
                    />
                    {
                        getErrorMessagesByKey(validationPopupErrors, "secretKey")?.length ? (
                            <div  className="error-messages">
                                {
                                    getErrorMessagesByKey(validationPopupErrors, "secretKey")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>

                {/* Access Key */}
                <div className="input-container">
                    <div className="header">Access Key</div>
                    <input
                        suppressHydrationWarning
                        type="text"
                        // defaultValue={storage_provider_data?.accessKey || ""
                        value={'X'.repeat(generalizeData(storage_provider_data, "accessKey")?.length)}
                        className={getErrorMessagesByKey(validationPopupErrors, "accessKey")?.length ? "error-field" : ""}
                        onChange={(e: any) => {
                            const input = e.target.value;
                            const prevValue = generalizeData(storage_provider_data, "accessKey") || "";

                            let newValue = prevValue;

                            if (input?.length > prevValue.length) {
                                // user typed → take last character
                                newValue = prevValue + input[input.length - 1];
                            } else if (input.length < prevValue.length) {
                                // user deleted
                                newValue = prevValue.slice(0, -1);
                            }
                            handleUpdateLocalStorageProviderData("accessKey", newValue);
                        }}
                    />
                    {
                        getErrorMessagesByKey(validationPopupErrors, "accessKey")?.length ? (
                            <div  className="error-messages">
                                {
                                    getErrorMessagesByKey(validationPopupErrors, "accessKey")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>

                {/* Bucket Name */}
                <div className="input-container">
                    <div className="header">Bucket Name</div>
                    <input
                        suppressHydrationWarning
                        type="text"
                        // defaultValue={storage_provider_data?.accessKey || ""
                        value={generalizeData(storage_provider_data, "bucketName") || ""}
                        className={getErrorMessagesByKey(validationPopupErrors, "bucketName")?.length ? "error-field" : ""}
                        onChange={(e: any) => handleUpdateLocalStorageProviderData("bucketName", e.target.value)}
                    />
                    {
                        getErrorMessagesByKey(validationPopupErrors, "bucketName")?.length ? (
                            <div  className="error-messages">
                                {
                                    getErrorMessagesByKey(validationPopupErrors, "bucketName")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>

                {/* Endpoint URL */}
                <div className="input-container">
                    <div className="header">Endpoint URL</div>
                    <input
                        suppressHydrationWarning
                        type="text"
                        // defaultValue={storage_provider_data?.accessKey || ""
                        defaultValue={generalizeData(storage_provider_data, "endpointUrl") || ""}
                        className={getErrorMessagesByKey(validationPopupErrors, "endpointUrl")?.length ? "error-field" : ""}
                        onChange={(e: any) => handleUpdateLocalStorageProviderData("endpointUrl", e.target.value)}
                    />
                    {
                        getErrorMessagesByKey(validationPopupErrors, "endpointUrl")?.length ? (
                            <div  className="error-messages">
                                {
                                    getErrorMessagesByKey(validationPopupErrors, "endpointUrl")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>

                {/* Region */}
                <div className="input-container">
                    <div className="header">Region</div>
                    <input
                        suppressHydrationWarning
                        type="text"
                        value={generalizeData(storage_provider_data, "region") || ""}
                        className={getErrorMessagesByKey(validationPopupErrors, "region")?.length ? "error-field" : ""}
                        onChange={(e: any) => handleUpdateLocalStorageProviderData("region", e.target.value)}
                    />
                    {
                        getErrorMessagesByKey(validationPopupErrors, "region")?.length ? (
                            <div  className="error-messages">
                                {
                                    getErrorMessagesByKey(validationPopupErrors, "region")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>
            </div>
        </div>
    )
}

export default StorageProviderForm;




    