'use client'
import Select from '@/components/Customs/Select/Select';
import Switch from '@/components/Customs/Switch/Switch';
import { acceptedCurrencies } from '@/constants/currencies';
import icons from '@/constants/icons';
import { useGlobalStore } from '@/stores/useGlobalState';
import { usePlanSettingStore } from '@/stores/useSettingState';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';
import Image from 'next/image';
import React, { useEffect } from 'react'; 
const PlanForm: React.FC<any> = ({ }: any) => {
    const { generate_plan_object, setGeneratePlanObject } = usePlanSettingStore();
    const { validationErrors, setValidationErrors } = useGlobalStore();
    
    useEffect(() => { 
        setGeneratePlanObject({
            name: "",
            price: 0,
            currencyCode: "",
            maxDocumentUnitsPerMonth: "",
            // maxDocumentUnitsPerWeek: "", // removed
            // maxDocumentUnitsPerDay: "", // removed
            // maxDocumentUnitsPerHour: "", // removed
            // maxApiRequestsPerMinute: "", // removed
            advancedPdfExtraction: false,
            allowedFormats: "",
        });
        return () => {
            setValidationErrors(null);
        }
    }, []);
    
    const handleUpdateGeneratePlanObject = (key: string, value: any) => {
        setGeneratePlanObject({
            ...generate_plan_object,
            [key]: value
        });
        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        
        setValidationErrors(filteredValidationErrors);
    };

    return (
        <div className='plan-create-form'>
            <div className="description-container">
                <div className="description">
                    <div className="header">Important Note</div>
                    <div className="content">
                        After Plan is created, you can update the plan with features and limits in plan feature tab.
                    </div>
                </div>
            </div>

            {/* Name */}
            <div className="input-container">
                <div className="header">Name</div>
                <input
                    suppressHydrationWarning
                    type="text"
                    className={getErrorMessagesByKey(validationErrors, "name")?.length ? "error-field" : ""}
                    defaultValue={""}
                    onChange={(e: any) => handleUpdateGeneratePlanObject("name", e.target.value)}
                    autoFocus={true}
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
            </div>
            
            {/* Currency */}
            <div className="input-container">
                <div className="header">Currency</div>
                <Select
                    className={`select-input ${getErrorMessagesByKey(validationErrors, "currencyCode")?.length ? "error-field" : ""}`}
                    items={acceptedCurrencies?.map((country: any) => { return { key: country?.code, value: country?.code, label: country?.code}})} // [{key, value, label}]
                    value={generate_plan_object?.currencyCode || null}
                    onChange={(value: any) => {
                        console.log({ value: value });
                        handleUpdateGeneratePlanObject("currencyCode", value);
                    }}
                    showSearch={true}
                    maxHeight={270}
                >
                    <p style={{textTransform: 'capitalize'}}>{generate_plan_object?.currencyCode || "Select Currency"}</p>
                    <Image
                        src={
                            generate_plan_object?.currencyCode
                            ? icons?.circle_cross
                            : icons.drop_down_arrow
                        }
                        onClick={(e: any) => {
                            if(generate_plan_object?.currencyCode) {
                                e.stopPropagation();
                                handleUpdateGeneratePlanObject("currencyCode", "");
                            }
                        }}
                        width={16} height={12}
                        alt='dropdown-arrow'
                    />
                </Select>
                {
                    getErrorMessagesByKey(validationErrors, "currencyCode")?.length ? (
                        <div  className="error-messages">
                            {
                                getErrorMessagesByKey(validationErrors, "currencyCode")?.map((error: any, idx: number) => {
                                    return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                })
                            }
                        </div>
                    ) : null
                }
            </div>

            {/* Price */}
            <div className="input-container">
                <div className="header">Price</div>
                <input
                    suppressHydrationWarning
                    type="number"
                    className={`no-up-down-arrow ${getErrorMessagesByKey(validationErrors, "price")?.length ? "error-field" : ""}`}
                    value={generate_plan_object?.price || ""}
                    min={0}
                    onChange={(e: any) => {
                        if (e.target.value === "") {
                            handleUpdateGeneratePlanObject("price", "");
                        } else {
                            if (parseFloat(e.target.value) < 0) return;
                            handleUpdateGeneratePlanObject("price", e.target.value);
                        }
                    }}
                />
                {
                    getErrorMessagesByKey(validationErrors, "price")?.length ? (
                        <div  className="error-messages">
                            {
                                getErrorMessagesByKey(validationErrors, "price")?.map((error: any, idx: number) => {
                                    return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                })
                            }
                        </div>
                    ) : null
                }
            </div>

            <div className="input-container">
                <div className="header">External Identifier</div>
                <input
                    suppressHydrationWarning
                    type="text"
                    className={getErrorMessagesByKey(validationErrors, "externalIdentifier")?.length ? "error-field" : ""}
                    value={generate_plan_object?.externalIdentifier || ""}
                    onChange={(e: any) => handleUpdateGeneratePlanObject("externalIdentifier", e.target.value)}
                />
                {
                    getErrorMessagesByKey(validationErrors, "externalIdentifier")?.length ? (
                        <div  className="error-messages">
                            {
                                getErrorMessagesByKey(validationErrors, "externalIdentifier")?.map((error: any, idx: number) => {
                                    return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                })
                            }
                        </div>
                    ) : null
                }
            </div>
            
            {/* Maximum Document Units Per Month */}
            <div className="input-container">
                <div className="header">Maximum Document Units{"(Maximum Document Units Per Month)"}</div>
                <input
                    suppressHydrationWarning
                    type="number"
                    className={`no-up-down-arrow ${getErrorMessagesByKey(validationErrors, "maxDocumentUnitsPerMonth")?.length ? "error-field" : ""}`}
                    value={generate_plan_object?.maxDocumentUnitsPerMonth || ""}
                    min={0}
                    onChange={(e: any) => {
                        if (e.target.value === "") {
                            handleUpdateGeneratePlanObject("maxDocumentUnitsPerMonth", "");
                        } else {
                            if (parseFloat(e.target.value) < 0) return;
                            handleUpdateGeneratePlanObject("maxDocumentUnitsPerMonth", e.target.value);
                        }
                    }}
                />
                {
                    getErrorMessagesByKey(validationErrors, "maxDocumentUnitsPerMonth")?.length ? (
                        <div  className="error-messages">
                            {
                                getErrorMessagesByKey(validationErrors, "maxDocumentUnitsPerMonth")?.map((error: any, idx: number) => {
                                    return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                })
                            }
                        </div>
                    ) : null
                }
            </div>

            <div className="description-container">
                <div className="description">
                    <div className="header">
                        Advanced PDF Extraction
                    </div>
                    <div className="content">
                        Allows our advanced pad extraction pipeline for parsing complex tables and PDF layouts
                    </div>
                </div>
                <div className="input-container" style={{marginTop: 0}}>
                    <Switch
                        // className="switch"
                        value={generate_plan_object?.advancedPdfExtraction ? true : false}
                        onChange={(value: any) => handleUpdateGeneratePlanObject("advancedPdfExtraction", value)}
                        height={14} width={24}
                    />
                </div>
            </div>

            <div className="description-container">
                <div className="description">
                    <div className="header">
                        OcrPdf Extraction
                    </div>
                    <div className="content">
                        Allows our OCR extraction pipeline for parsing scanned tables and PDF layouts
                    </div>
                </div>
                <div className="input-container" style={{marginTop: 0}}>
                    <Switch
                        // className="switch"
                        value={generate_plan_object?.ocrPdfExtraction ? true : false}
                        onChange={(value: any) => handleUpdateGeneratePlanObject("ocrPdfExtraction", value)}
                        height={14} width={24}
                    />
                </div>
            </div>

            <div className="input-container">
                <div className="header">Allowed Formats {"(e.g., pdf, docx, txt)"}</div>
                <textarea
                    suppressHydrationWarning

                    className={getErrorMessagesByKey(validationErrors, "allowedFormats")?.length ? "error-field" : ""}
                    value={generate_plan_object?.allowedFormats || ""}
                    onChange={(e: any) => {
                        const value = e.target.value;
                        // const formatsArray = value.split(",").map((format: string) => format.trim()).filter((format: string) => format !== "");
                        handleUpdateGeneratePlanObject("allowedFormats", value);
                    }}
                    placeholder="Enter allowed formats (e.g., pdf, docx, txt)"
                />
                {
                    getErrorMessagesByKey(validationErrors, "allowedFormats")?.length ? (
                        <div  className="error-messages">
                            {
                                getErrorMessagesByKey(validationErrors, "allowedFormats")?.map((error: any, idx: number) => {
                                    return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                })
                            }
                        </div>
                    ) : null
                }
            </div>
        </div>
    )
}

export default PlanForm;
