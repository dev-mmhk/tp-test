'use client'
import { useAppConfig } from '@/app/context/AppConfigContext';
import AppClientWrapper from '@/components/AppClientWrapper/AppClientWrapper';
import Modal from '@/components/Customs/Modal/Modal';
import Select from '@/components/Customs/Select/Select';
import Warning from '@/components/Customs/Warning/Warning';
import PermissionCheckWrapper from '@/components/PermissionCheckWrapper/PermissionCheckWrapper';
import icons from '@/constants/icons';
import { useApplicationManagerStore, useGlobalStore } from '@/stores/useGlobalState';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';
import axios from 'axios';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import StorageProviderForm from './StorageProvider/StorageProviderForm';

const AppStorage: React.FC<any> = ({ application_data, credential_data }: any) => {
    // const { auth_user } = useAppConfig();
    const all_storage_providers = [{key: "AwsS3", value: 2}, {key: "Tigris", value: 1}, {key: "CloudflareR2", value: 3}, {key: "MinIO", value: 4}, {key: "BackblazeB2", value: 5}];
    const {appStorageProvider, setAppStorageProvider} = useApplicationManagerStore();
    const [showWarning, setShowWarning] = useState<any>(null);
    const { showModal, setShowModal, setManualSuccessData, setAutomaticSuccessData, setAutomaticErrorData, validationErrors, setValidationErrors, validationPopupErrors, setValidationPopupErrors } = useGlobalStore();
    const [application_details, setApplicationDetails] = useState<any>(application_data);
    const [storage_provider, setStorageProvider] = useState<any>(null);
    const [loading, setLoading] = useState<boolean>(true);
    useEffect(() => {
        setStorageProvider(appStorageProvider);
        setTimeout(() => setLoading(false), 100);
        setApplicationDetails(application_data);
        return () => {
            handleValidationErrors(null);
            setValidationPopupErrors(null);
        }
    }, [application_data?.id]);

    const handleUpdateLocalStorageProviderData = async (key: string, value: any) => { 
        const updated_storage_provider_data = {
            ...storage_provider,
            [key]: value
        };
        setStorageProvider(updated_storage_provider_data);
        handleUpdateFormValidationErrors(key, value);
    };

    const handleCreateApplicationStorageProvider = async () => {
        try {
            // console.log({ storage_provider });
            const body = {
                storageProvider: storage_provider?.storageProvider || null,
                accessKey: storage_provider?.accessKey || null,
                secretKey: storage_provider?.secretKey || null,
                bucketName: storage_provider?.bucketName || null,
                endpointUrl: storage_provider?.endpointUrl || null,
                region: storage_provider?.region || null,
            };

            // console.log({body});
            
            const {data, status } = await axios.post(
                `/api/backend/identity-application/storage-provider?id=${generalizeData(application_details, "id")}`,
                body
            );
            if (status === 200 || status === 204) {
                setAppStorageProvider(data || body);
                handleCancel();
                setAutomaticSuccessData({
                    title: "Success!",
                    isManual: true,
                    message: "Storage provider created successfully.",
                });
            }
        } catch (err: any) {
            
            const { data, title, message, status } = err?.response?.data || {};
            const { validationErrors: incoming_errors } = data?.error || {};
            // console.log({response: incoming_errors});
            if (incoming_errors?.length) {
                if (validationPopupErrors?.length) {
                    handleFormValidationErrors([...validationPopupErrors, ...incoming_errors]);
                } else {
                    handleFormValidationErrors([...incoming_errors]);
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
                    message: message || "Failed to create storage provider!",
                });
            }
        }
    };

    const handleUpdateFormValidationErrors = async (key: string, value: any) => {
        const filteredValidationErrors = validationPopupErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        
        setValidationPopupErrors(filteredValidationErrors);
    };

    const handleUpdateValidationErrors = async (key: string, value: any) => { 
        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        setValidationErrors(filteredValidationErrors);
    };

    const handleFormValidationErrors = async(validationErrors: any) => {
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
        setValidationPopupErrors(errors);
    };

    const handleValidationErrors = async(validationErrors: any) => {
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
    
    const handleUpdate = async (key: string, value: any) => {
        try {
            let payload: any = {
                key: key || "",
                value: value || null
            };
            if (key === "accessKey") {
                payload = {
                    accessKey: value || null,
                    secretKey: appStorageProvider?.secretKey || null,
                }
            } else if (key === "secretKey") {
                payload = {
                    accessKey: appStorageProvider?.accessKey || null,
                    secretKey: value || null,
                }
            }

            const { status } = await axios.put(
                `/api/backend/identity-application/storage-provider?id=${generalizeData(application_details, "id")}`,
                payload
            );
            if (status === 200 || status === 204) {
                // console.log({ status, data });
                // handleUpdateAppDetails(key, value);
                // handleStateUpdate(key, value);
                setAppStorageProvider({
                    ...appStorageProvider,
                    [key]: value
                });

                setAutomaticSuccessData({
                    title: "Success!",
                    isManual: true,
                    message: "Storage provider updated successfully.",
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
                    message: message || "Failed to update storage provider!",
                });
            }
        }
    };

    const handleStateUpdate = (key: string, value: any) => {
        const updated_app_storage_details = {
            ...appStorageProvider,
            [key]: value
        };
        setAppStorageProvider(updated_app_storage_details);

        handleUpdateValidationErrors(key, value);
    };

    // Delete warning logic
    const handleWarningDialog = (data: any) => {
        // console.log({ data });
        setShowWarning({
            data: data,
            title: 'Confirm Deletion',
            isInfoWarning: true,
            message: 'Click confirm to delete the storage provider and fallback to global platform storage.',
            left_btn_title: 'Confirm',
        });
    };

    // Delete logic
    const handleDeleteStorageProvider = async (app_details?: any) => {
        try { 
            // console.log({appStorageProvider, app_details});
            const { status } = await axios.delete(`/api/backend/identity-application/storage-provider?id=${generalizeData(application_details, "id")}`, {});
            if (status === 200 || status === 204) {
                handleCancel();
                setAppStorageProvider(null);
                setStorageProvider(null);
                setAutomaticSuccessData({
                    title: "Success!",
                    isManual: true,
                    message: "Storage provider deleted successfully.",
                });
            }
        } catch (err: any) {
            const {
                // data, status,
                title, message,
            } = err?.response?.data || {};
            handleCancel();
            setAutomaticErrorData({
                title: title || "Error!",
                isClose: true,
                message: message || "Failed to delete storage provider. Please try again.",
            });
        }
    };

    const handleCancel = () => {
        setShowModal(null);
        setShowWarning(null);
    };

    return (
        <React.Fragment>
            <Warning
                title={showWarning?.title || ''}
                message={showWarning?.message || ''}
                left_btn_title={showWarning?.left_btn_title || 'Confirm'}
                right_btn_title='Cancel'
                data={showWarning}
                parentCallback={(data: any) => handleDeleteStorageProvider(data?.data)}
                showWarning={showWarning}
            />

            <Modal
                contentClassName="pad-0"
                open={showModal === "Create Storage Provider"}
                title={`Create Storage Provider`}
                width={680}
                maxHeight="100vh"
                showCloseIcon={true}
                showHeader={true}
                showFooter={true}
                closeOnOutsideClick={true}
                onClose={() => handleCancel()}
                onCancel={() => handleCancel()}
                onConfirm={() => handleCreateApplicationStorageProvider()}
            >
                <StorageProviderForm
                    application_data={application_data}
                    all_storage_providers={all_storage_providers}
                    storage_provider_data={storage_provider || {
                        openIddictApplicationId: application_data?.id,
                        storageProvider: "",
                        accessKey: "",
                        secretKey: "",
                        bucketName: "",
                        endpointUrl: "",
                        region: "",
                    }}
                    handleUpdateLocalStorageProviderData={handleUpdateLocalStorageProviderData}
                />
            </Modal>

            {
                loading ? null 
                : !appStorageProvider  ? (
                    <div className="create-storage-provider-container">
                        <div className="content">
                            <div className="title-description">
                                <h2 className="title">Storage provider is not configured</h2>
                                <div className="description">Click on create storage provider to use your own storage and store the files during parsing job. It only store the file for 24 hours.</div>
                            </div>
                            <button
                                suppressHydrationWarning
                                className="create-btn"
                                onClick={() => setShowModal("Create Storage Provider")}
                            >
                                Create Storage Provider
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="application-general-settings">
                        <div className="application-form">
                            <div className="input-title-description">
                                <div className="title">
                                    Storage Provider
                                </div>
                                <div className="description">
                                    Select available providers from the drop down list. You have to create bucket before you finish this setup.
                                </div>
                            </div>
                            <div className="input-container">
                                <Select
                                    className={`select-input ${getErrorMessagesByKey(validationErrors, "currentStorageProvider")?.length ? "error-field" : ""}`}
                                    items={all_storage_providers?.map((provider: any) => ({ key: provider.key, value: provider.value, label: provider.key }))}
                                    value={generalizeData(appStorageProvider, "storageProvider")}
                                    onChange={(data: any) => handleUpdate("storageProvider", data)}
                                    showSearch={false}
                                    maxHeight={270}
                                >
                                    <p>{all_storage_providers?.find((provider: any) => provider.value === generalizeData(appStorageProvider, "storageProvider"))?.key || "AwsS3"}</p>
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
                                    getErrorMessagesByKey(validationErrors, "storageProvider")?.length ? (
                                        <div className="error-messages">
                                            {
                                                getErrorMessagesByKey(validationErrors, "storageProvider")?.map((error: any, idx: number) => {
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
                                    Access Key
                                </div>
                                <div className="description">
                                    Add your access key for S3 or S3 compatible providers access key here.
                                </div>
                            </div>
                            <div className="input-container">
                                <AppClientWrapper>
                                    <input
                                        suppressHydrationWarning
                                        type="text"
                                        placeholder='XXXXXX'
                                        value={'X'.repeat(generalizeData(appStorageProvider, "accessKey")?.length)}
                                        onChange={(e: any) => {
                                            const input = e.target.value;
                                            const prevValue = generalizeData(appStorageProvider, "accessKey") || "";

                                            let newValue = prevValue;

                                            if (input?.length > prevValue.length) {
                                                // user typed → take last character
                                                newValue = prevValue + input[input.length - 1];
                                            } else if (input.length < prevValue.length) {
                                                // user deleted
                                                newValue = prevValue.slice(0, -1);
                                            }
                                            handleStateUpdate("accessKey", newValue);
                                        }}
                                        autoComplete='off'
                                        autoSave='off'
                                    />
                                    <Image
                                        className='tik-img'
                                        src={icons.circle_fill_success_tik}
                                        onClick={() => handleUpdate("accessKey", appStorageProvider?.accessKey)}
                                        width={18} height={18}
                                        alt='success-fill-tik'
                                    />
                                    
                                    {
                                        getErrorMessagesByKey(validationErrors, "accessKey")?.length ? (
                                            <div className="error-messages">
                                                {
                                                    getErrorMessagesByKey(validationErrors, "accessKey")?.map((error: any, idx: number) => {
                                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                                    })
                                                }
                                            </div>
                                        ) : null
                                    }
                                </AppClientWrapper>
                            </div>
                        </div>
        
                        <div className="application-form">
                            <div className="input-title-description">
                                <div className="title">
                                    Secret Key
                                </div>
                                <div className="description">
                                    Add your secret key for S3 or S3 compatible providers secret key here.
                                </div>
                            </div>
                            <div className="input-container">
                                <AppClientWrapper>
                                    <input
                                        suppressHydrationWarning
                                        type="text"
                                        placeholder='XXXXXX'
                                        value={'X'.repeat(generalizeData(appStorageProvider, "secretKey")?.length || 0)}
                                        onChange={(e: any) => {
                                            const input = e.target.value;
                                            const prevValue = generalizeData(appStorageProvider, "secretKey") || "";

                                            let newValue = prevValue;

                                            if (input?.length > prevValue.length) {
                                                // user typed → take last character
                                                newValue = prevValue + input[input.length - 1];
                                            } else if (input.length < prevValue.length) {
                                                // user deleted
                                                newValue = prevValue.slice(0, -1);
                                            }
                                            handleStateUpdate("secretKey", newValue);
                                        }}
                                    />
                                    <Image
                                        className='tik-img'
                                        src={icons.circle_fill_success_tik}
                                        onClick={() => handleUpdate("secretKey", appStorageProvider?.secretKey)}
                                        width={18} height={18}
                                        alt='success-fill-tik'
                                    />
                                    
                                    {
                                        getErrorMessagesByKey(validationErrors, "secretKey")?.length ? (
                                            <div className="error-messages">
                                                {
                                                    getErrorMessagesByKey(validationErrors, "secretKey")?.map((error: any, idx: number) => {
                                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                                    })
                                                }
                                            </div>
                                        ) : null
                                    }
                                </AppClientWrapper>
                            </div>
                        </div>
        
                        <div className="application-form">
                            <div className="input-title-description">
                                <div className="title">
                                    Bucket Name
                                </div>
                                <div className="description">
                                    Enter the bucket name and make sure you have enabled read and write policy for this accounts
                                </div>
                            </div>
                            <div className="input-container">
                                <AppClientWrapper>
                                    <input
                                            suppressHydrationWarning
                                            type="text"
                                            placeholder={""}
                                            value={generalizeData(appStorageProvider, "bucketName") || ""}
                                            onChange={(e: any) => {
                                                const value = e.target.value;
                                                handleStateUpdate("bucketName", value);
                                            }}
                                        // disabled
                                    />
                                    <Image
                                        className='tik-img'
                                        src={icons.circle_fill_success_tik}
                                        onClick={() => handleUpdate("bucketName", appStorageProvider?.bucketName)}
                                        width={18} height={18}
                                        alt='success-fill-tik'
                                    />
                                    
                                    {
                                        getErrorMessagesByKey(validationErrors, "bucketName")?.length ? (
                                            <div className="error-messages">
                                                {
                                                    getErrorMessagesByKey(validationErrors, "bucketName")?.map((error: any, idx: number) => {
                                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                                    })
                                                }
                                            </div>
                                        ) : null
                                    }
                                </AppClientWrapper>
                            </div>
                        </div>
        
                        <div className="application-form">
                            <div className="input-title-description">
                                <div className="title">
                                    Endpoint URL
                                </div>
                                <div className="description">
                                    Enter the endpoint URL of the S3 provider.
                                </div>
                            </div>
                            <div className="input-container">
                                <AppClientWrapper>
                                    <input
                                        suppressHydrationWarning
                                        type="text"
                                        className={getErrorMessagesByKey(validationErrors, "endpointUrl")?.length ? "error-field" : ""}
                                        placeholder={"Enter endpoint URL here..."}
                                        defaultValue={generalizeData(appStorageProvider, "endpointUrl") || ""}
                                        onChange={(e: any) => handleStateUpdate("endpointUrl", e.target.value)}
                                    />
                                    <Image
                                        className='tik-img'
                                        src={icons.circle_fill_success_tik}
                                        onClick={() => handleUpdate("endpointUrl", appStorageProvider?.endpointUrl)}
                                        width={18} height={18}
                                        alt='success-fill-tik'
                                    />
                                    
                                    {
                                        getErrorMessagesByKey(validationErrors, "endpointUrl")?.length ? (
                                            <div className="error-messages">
                                                {
                                                    getErrorMessagesByKey(validationErrors, "endpointUrl")?.map((error: any, idx: number) => {
                                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                                    })
                                                }
                                            </div>
                                        ) : null
                                    }
                                </AppClientWrapper>
                                {
                                    getErrorMessagesByKey(validationErrors, "endpointUrl")?.length ? (
                                        <div  className="error-messages">
                                            {
                                                getErrorMessagesByKey(validationErrors, "endpointUrl")?.map((error: any, idx: number) => {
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
                                    Region {`(default: auto / us-east-1)`}
                                </div>
                                <div className="description">
                                    You can set region code or leave it blank to choose default region.
                                </div>
                            </div>
                            <div className="input-container">
                                <AppClientWrapper>
                                    <input
                                        suppressHydrationWarning
                                        type="text"
                                        className={getErrorMessagesByKey(validationErrors, "region")?.length ? "error-field" : ""}
                                        placeholder={"Enter region code here..."}
                                        defaultValue={generalizeData(appStorageProvider, "region") || ""}
                                        onChange={(e: any) => handleStateUpdate("region", e.target.value)}
                                    />
                                    <Image
                                        className='tik-img'
                                        src={icons.circle_fill_success_tik}
                                        onClick={() => handleUpdate("region", appStorageProvider?.region)}
                                        width={18} height={18}
                                        alt='success-fill-tik'
                                    />
                                </AppClientWrapper>
                                {
                                    getErrorMessagesByKey(validationErrors, "region")?.length ? (
                                        <div  className="error-messages">
                                            {
                                                getErrorMessagesByKey(validationErrors, "region")?.map((error: any, idx: number) => {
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
                                    Delete Storage Provider
                                </div>
                                <div className="description">
                                    This will delete your S3 configuration and fall back to global storage.
                                </div>
                            </div>
                            <div className="input-container">
                                <AppClientWrapper>
                                    <button
                                        className='delete-btn'
                                        onClick={() => handleWarningDialog(application_details)}
                                        suppressHydrationWarning
                                    >
                                        Delete Storage Provider
                                    </button>
                                </AppClientWrapper>
                            </div>
                        </div>
        
                    </div>
                )
            }
        </React.Fragment>
    )
}

export default AppStorage
