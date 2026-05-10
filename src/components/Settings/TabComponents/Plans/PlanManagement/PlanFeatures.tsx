'use client'
import AppClientWrapper from '@/components/AppClientWrapper/AppClientWrapper';
import Switch from '@/components/Customs/Switch/Switch';
// import Switch from '@/components/Customs/Switch/Switch';
import icons from '@/constants/icons';
import { useGlobalStore } from '@/stores/useGlobalState';
import { usePlanSettingStore } from '@/stores/useSettingState';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';
import axios from 'axios';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';

const PlanFeatures: React.FC<any> = ({ }: any) => {
    const { plan_list, setPlanList, update_plan_object, setUpdatePlanObject } = usePlanSettingStore();
    const [updated_plan_details, setUpdatedPlanDetails] = useState<any>(update_plan_object);
    const {
        // showModal, setShowModal,
        setAutomaticSuccessData, setAutomaticErrorData,
        validationErrors, setValidationErrors,
    } = useGlobalStore();

    useEffect(() => {        
        // name: "",
        // price: 0,
        // currencyCode: "",
        // maxDocumentUnitsPerMonth: "",
        // // maxDocumentUnitsPerWeek: "", // removed
        // // maxDocumentUnitsPerDay: "", // removed
        // // maxDocumentUnitsPerHour: "", // removed
        // // maxApiRequestsPerMinute: "", // removed
        // advancedPdfExtraction: false,
        // ocrPdfExtraction: false,
        // allowedFormats: "",
        const allowedFormatsString = update_plan_object?.dynamicFeatures?.length
            ? update_plan_object.dynamicFeatures[0]?.values?.length ? update_plan_object.dynamicFeatures[0].values.join(", ") : ""
            : "";

        // console.log({ update_plan_object, allowedFormatsString: allowedFormatsString });
        setUpdatedPlanDetails({...update_plan_object, allowedFormats: allowedFormatsString});
        return () => {
            setValidationErrors(null);
        }
    }, [update_plan_object?.id]);

    const handleUpdate = (key: string, value: any) => {
        setUpdatePlanObject({
            ...update_plan_object,
            [key]: value
        });
        const updated_plan_list = plan_list?.map((plan: any) => {
            if (plan?.id === update_plan_object?.id) {
                return {
                    ...plan,
                    [key]: value
                }
            }
            return plan;
        });
        setPlanList(updated_plan_list);
        setTimeout(() => { 
            setAutomaticSuccessData({
                // title: "Plan updated!",
                title: "Success!",
                isClose: true,
                message: "Your plan has been successfully.",
            });
        }, 1000);
    };

    const handleUpdatePlanData = async (key: string, value: any) => { 
        try {
            const payload: any = {
                key: key,
                value: value,
            };
            const { status } = await axios.put(`/api/backend/settings/identity-plans/${update_plan_object?.id}`, payload);
            // console.log({ status });
            if (status === 200) {
                handleUpdate(key, value);
                handleUpdateLocalState(key, value);
            }
        } catch (err: any) {
            const { data, title, message, status } = err?.response?.data || {};
            const { validationErrors: incoming_errors } = data?.error || {};
            // console.log({response: incoming_errors});
            if (incoming_errors?.length) {
                if (validationErrors?.length) {
                    setValidationErrors([...validationErrors, ...incoming_errors]);
                } else {
                    setValidationErrors([...incoming_errors]);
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
            //         message: message || "Update plan failed!",
            //     });
            // }
        }
    };

    const handleUpdatePlanAllowedFormats = (value: string) => { 
        // const allowedFormatsArray = value.split(",").map((format) => format.trim()).filter((format) => format);
        const dynamicFeatures = value?.trim()
            ? [
                {
                    featureKey: 'allowedFormats',   // hardcoded — current version
                    valueType: 4,                   // Array
                    arrayItemType: 0,               // String items
                    values: value
                    .split(',')
                    .map((v: string) => v.trim())
                    .filter(Boolean),             // ["pdf", "docx", "png"]
                },
                ]
            : [];
        handleUpdatePlanData("dynamicFeatures", dynamicFeatures);
    };

    const handleUpdateLocalState = async (key: string, value: any) => {
        setUpdatedPlanDetails({
            ...updated_plan_details,
            [key]: value
        });

        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        
        setValidationErrors(filteredValidationErrors);
    };

    return (
        <div className="plan-general-settings">
            {/* Max Document Units Per Month */}
            <div className="plan-form">
                <div className="input-title-description">
                    <div className="title">
                        Maximum Document Units Per Month
                    </div>
                    <div className="description">
                        Maximum number of Document Units that can be parsed per month
                    </div>
                </div>
                <div className="input-container">
                    <AppClientWrapper>
                        <input
                            suppressHydrationWarning
                            type="number"
                            className={`no-up-down-arrow ${getErrorMessagesByKey(validationErrors, "maxDocumentUnitsPerMonth")?.length ? "error-field" : ""}`}
                            placeholder={"Add your limit here"}
                            value={updated_plan_details?.maxDocumentUnitsPerMonth || ""}
                            min={0}
                            onChange={(e: any) => {
                                const value = e.target.value;
                                handleUpdateLocalState("maxDocumentUnitsPerMonth", value);
                            }}
                            // readOnly 
                        />
                        <Image
                            className='tik-img'
                            src={icons.circle_fill_success_tik}
                            onClick={() => handleUpdatePlanData("maxDocumentUnitsPerMonth", updated_plan_details?.maxDocumentUnitsPerMonth)}
                            width={18} height={18}
                            alt='success-fill-tik'
                        />
                        {
                            getErrorMessagesByKey(validationErrors, "maxDocumentUnitsPerMonth")?.length ? (
                                <div className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "maxDocumentUnitsPerMonth")?.map((error: any, idx: number) => {
                                            return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                        })
                                    }
                                </div>
                            ) : null
                        }
                    </AppClientWrapper>
                </div>
            </div>

            {/*  */}
            <div className="plan-form">
                <div className="input-title-description">
                    <div className="title">
                        External Identifier
                    </div>
                    <div className="description">
                        A unique identifier for the plan in your system
                    </div>
                </div>
                <div className="input-container">
                    <AppClientWrapper>
                        <input
                            suppressHydrationWarning
                            type="text"
                            className={`no-up-down-arrow ${getErrorMessagesByKey(validationErrors, "externalIdentifier")?.length ? "error-field" : ""}`}
                            placeholder={"Add your external identifier here"}
                            value={updated_plan_details?.externalIdentifier || ""}
                            onChange={(e: any) => {
                                const value = e.target.value;
                                handleUpdateLocalState("externalIdentifier", value);
                            }}
                        />
                        <Image
                            className='tik-img'
                            src={icons.circle_fill_success_tik}
                            onClick={() => handleUpdatePlanData("externalIdentifier", updated_plan_details?.externalIdentifier)}
                            width={18} height={18}
                            alt='success-fill-tik'
                        />
                        {
                            getErrorMessagesByKey(validationErrors, "externalIdentifier")?.length ? (
                                <div className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "externalIdentifier")?.map((error: any, idx: number) => {
                                            return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                        })
                                    }
                                </div>
                            ) : null
                        }
                    </AppClientWrapper>
                </div>
            </div>

            {/* Advanced PDF Extraction */}
            <div className="plan-form">
                <div className="input-title-description">
                    <div className="title">
                        Advanced PDF Extraction
                    </div>
                    <div className="description">
                        Allows our advanced pdf extraction pipeline for parsing complex tables and PDF layouts
                    </div>
                </div>
                <div className="input-container">
                    <Switch
                        // className="switch"
                        value={updated_plan_details?.advancedPdfExtraction ? true : false}
                        onChange={(value: any) => handleUpdatePlanData("advancedPdfExtraction", value)}
                        height={14} width={24}
                    />
                    {
                        getErrorMessagesByKey(validationErrors, "advancedPdfExtraction")?.length ? (
                            <div className="error-messages">
                                {
                                    getErrorMessagesByKey(validationErrors, "advancedPdfExtraction")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>
            </div>

            {/* OcrPdf Extraction */}
            <div className="plan-form">
                <div className="input-title-description">
                    <div className="title">
                        OcrPdf Extraction
                    </div>
                    <div className="description">
                        Allows our OCR extraction pipeline for parsing scanned tables and PDF layouts
                    </div>
                </div>
                <div className="input-container">
                    <Switch
                        // className="switch"
                        value={updated_plan_details?.ocrPdfExtraction ? true : false}
                        onChange={(value: any) => handleUpdatePlanData("ocrPdfExtraction", value)}
                        height={14} width={24}
                    />
                    {
                        getErrorMessagesByKey(validationErrors, "ocrPdfExtraction")?.length ? (
                            <div className="error-messages">
                                {
                                    getErrorMessagesByKey(validationErrors, "ocrPdfExtraction")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>
            </div>

            {/* Allowed Formats */}
            <div className="plan-form">
                <div className="input-title-description">
                    <div className="title">
                        Allowed Formats {"(Dynamic)"}
                    </div>
                    <div className="description">
                        This shows what are the formats that allowed for parsing. List formats with comma and space.
                    </div>
                </div>
                <div className="input-container">
                    <AppClientWrapper>
                        <textarea
                            suppressHydrationWarning
                            className={`${getErrorMessagesByKey(validationErrors, "allowedFormats")?.length ? "error-field" : ""}`}
                            placeholder={"Add your limit here"}
                            value={updated_plan_details?.allowedFormats || ""}
                            onChange={(e: any) => {
                                const value = e.target.value;
                                handleUpdateLocalState("allowedFormats", value);
                            }}
                        />
                        <Image
                            className='tik-img'
                            src={icons.circle_fill_success_tik}
                            onClick={() => {
                                handleUpdatePlanAllowedFormats(updated_plan_details?.allowedFormats)
                            }}
                            width={18} height={18}
                            alt='success-fill-tik'
                        />
                        {
                            getErrorMessagesByKey(validationErrors, "allowedFormats")?.length ? (
                                <div className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "allowedFormats")?.map((error: any, idx: number) => {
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

export default PlanFeatures;
