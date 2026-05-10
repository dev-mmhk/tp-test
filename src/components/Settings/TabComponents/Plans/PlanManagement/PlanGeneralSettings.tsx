'use client'
import AppClientWrapper from '@/components/AppClientWrapper/AppClientWrapper';
import Select from '@/components/Customs/Select/Select';
import Switch from '@/components/Customs/Switch/Switch';
import { acceptedCurrencies, getCurrencySymbol } from '@/constants/currencies';
import icons from '@/constants/icons';
import { acceptedStatus } from '@/constants/status';
import { useGlobalStore } from '@/stores/useGlobalState';
import { usePlanSettingStore } from '@/stores/useSettingState';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import axios from 'axios';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import { getPlanStatusDetails } from '../planService';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';

const PlanGeneralSettings: React.FC<any> = ({ }: any) => {
    const { plan_list, setPlanList, update_plan_object, setUpdatePlanObject } = usePlanSettingStore();
    const {
        // showModal, setShowModal,
        setAutomaticSuccessData, setAutomaticErrorData,
        validationErrors, setValidationErrors,
    } = useGlobalStore();
    const [updated_plan_details, setUpdatedPlanDetails] = useState<any>(update_plan_object);
    useEffect(() => {
        // name: "",
        // price: 0,
        // currencyCode: "",
        // maxConnections: 0,
        // maxDocuments: 0,
        // maxUsersPerDoc: 0,
        // opsPerMinute: 0,
        // externalIdentifier: ""
        setUpdatedPlanDetails(update_plan_object);
        return () => {
            setValidationErrors(null);
        }
    }, [update_plan_object?.id]);
    

    const handleUpdate = (key: string, value: any) => {
        const updated_plan = getPlanStatusDetails(updated_plan_details, key === "status" ? Number(value) : key, key === "status" ? Number(value) : value);
        setUpdatePlanObject({
            ...update_plan_object,
            ...updated_plan,
        });
        const updated_plan_list = plan_list?.map((plan: any) => {
            if (plan?.id === update_plan_object?.id) {
                return {
                    ...plan,
                    ...updated_plan
                }
            }
            return plan;
        });
        setPlanList(updated_plan_list);
        setTimeout(() => { 
            setAutomaticSuccessData({
                // title: "Plan Updated!",
                title: "Success!",
                isClose: true,
                message: "Your plan has been updated successfully.",
            });
        }, 1000);
    };

    const handleSyncPlan = async (plan: any) => {
        // console.log({ plan });
        try {
            const statusText = generalizeData(plan, "statusText")?.toLowerCase();
            const price = Number(generalizeData(plan, "price") || 0);
            const syncStatusText = generalizeData(plan, "syncStatusText")?.toLowerCase();
            const haveSyncStatus = syncStatusText !== "synced";
            if (!haveSyncStatus) {
                setAutomaticErrorData({
                    title: "Plan already synced!",
                    isClose: true,
                    message: "The plan has already been synced with the payment gateway. No further action is required.",
                });
                return;
            }
            const isSyncAccessible = statusText !== 'draft' ;
            if (!isSyncAccessible) {
                setAutomaticErrorData({
                    title: "Plan Sync Error!",
                    isClose: true,
                    message: "The plan is currently in draft mode. To enable syncing, please change it to active mode",
                });
                return;
            }
            const isFreePlan = price > 0;
            if (!isFreePlan) {
                setAutomaticErrorData({
                    title: "Plan Sync Error!",
                    isClose: true,
                    message: "Syncing is not available for free plans.",
                });
                return;
            }
            const { data, status } = await axios.post(`/api/backend/settings/identity-plans/${plan?.id}`, {});
            // console.log({ status });
            if (status === 200) {
                // {
                //     "success":`` true,
                //     "message": "Sync request submitted successfully for plan 'Premium Plan'. The plan is now being synchronized with the payment gateway.",
                //     "planId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
                //     "planName": "Premium Plan",
                //     "currentSyncStatus": 3``
                // }
                const { syncStatusText, message } = data || {};
                handleUpdate("syncStatusText", syncStatusText);
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: message || "Plan has been synced successfully.",
                });
            }
            
        } catch (error: any) {
            const { title, message, status } = error?.response?.data || {};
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
            //         message: message || "Plan creation failed!",
            //     });
            // }
        }
    };
    
    const handleUpdatePlanData = async (key: string, value: any) => { 
        try {
            const payload: any = {
                key: key,
                value: value,
            };
            handleUpdateLocalState(key, value);
            const { status } = await axios.put(`/api/backend/settings/identity-plans/${update_plan_object?.id}`, payload);
            // console.log({ status });
            if (status === 200) {
                handleUpdate(key, value);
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
            handleUpdateLocalState(key, update_plan_object?.[key] || "");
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

    const handleUpdateLocalState = async (key: string, value: any) => {
        const updated_plan = getPlanStatusDetails(updated_plan_details, key === "status" ? Number(value) : key, key === "status" ? Number(value) : value);
        // console.log({key, value, updated_plan});
        setUpdatedPlanDetails(updated_plan);

        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        
        setValidationErrors(filteredValidationErrors);
    };

    return (
        <div className="plan-general-settings">
            <div className="plan-form">
                <div className="input-title-description">
                    <div className="title">
                        Plan Name
                    </div>
                    <div className="description">
                       Plan name is what you see in pricing page for your tenants to understand.
                    </div>
                </div>

                <div className="input-container">
                    <AppClientWrapper>
                        <input
                            suppressHydrationWarning
                            type="text"
                            placeholder={"Plan Name"}
                            className={`${getErrorMessagesByKey(validationErrors, "name")?.length ? "error-field" : ""}`}
                            value={updated_plan_details?.name || ""}
                            onChange={(e: any) => {
                                const value = e.target.value;
                                handleUpdateLocalState("name", value);
                            }}
                            // readOnly 
                        />
                        <Image
                            className='tik-img'
                            src={icons.circle_fill_success_tik}
                            onClick={() => handleUpdatePlanData("name", updated_plan_details?.name)}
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

            <div className="plan-form">
                <div className="input-title-description">
                    <div className="title">
                        Plan Pricing
                    </div>
                    <div className="description">
                       To show the pricing display for the plan.
                    </div>
                </div>

                <div className="input-container">
                    <AppClientWrapper>
                        <input
                            suppressHydrationWarning
                            type="number"
                            className={`no-up-down-arrow ${getErrorMessagesByKey(validationErrors, "name")?.length ? "error-field" : ""}`}
                            min={0}
                            placeholder={getCurrencySymbol(generalizeData(updated_plan_details, "currencyCode")) || ""}
                            value={updated_plan_details?.price || 0}
                            onChange={(e: any) => {
                                const value = e.target.value;
                                handleUpdateLocalState("price", value);
                            }}
                            // readOnly 
                        />
                        <Image
                            className='tik-img'
                            src={icons.circle_fill_success_tik}
                            onClick={() => handleUpdatePlanData("price", updated_plan_details?.price)}
                            width={18} height={18}
                            alt='success-fill-tik'
                        />
                        {
                            getErrorMessagesByKey(validationErrors, "price")?.length ? (
                                <div className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "price")?.map((error: any, idx: number) => {
                                            return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                        })
                                    }
                                </div>
                            ) : null
                        }
                    </AppClientWrapper>
                </div>
            </div>
            
            <div className="plan-form">
                <div className="input-title-description">
                    <div className="title">
                        Currency
                    </div>
                    <div className="description">
                       Pricing Currency for tenants to see.
                    </div>
                </div>
                <div className="input-container">
                    <Select
                        className={`select-input ${getErrorMessagesByKey(validationErrors, "currencyCode")?.length ? "error-field" : ""}`}
                        items={acceptedCurrencies?.map((country: any) => { return { key: country?.code, value: country?.code, label: country?.code}})} // [{key, value, label}]
                        value={updated_plan_details?.currencyCode || null}
                        onChange={(value: any) => {
                            // console.log({ value });
                            handleUpdatePlanData('currencyCode', value);
                        }}
                        showSearch={true}
                        maxHeight={300}
                    >
                        <p style={{ textTransform: 'capitalize' }}>{updated_plan_details?.currencyCode || "Select Currency"}</p>
                        <Image
                            onClick={(e: any) => {
                                if(updated_plan_details?.currencyCode) {
                                    e.stopPropagation();
                                    handleUpdateLocalState("currencyCode", "");
                                }
                            }}
                            src={
                                updated_plan_details?.currencyCode
                                ? icons?.circle_cross
                                : icons.drop_down_arrow
                            }
                            width={16} height={12}
                            alt='dropdown-arrow'
                        />
                    </Select>
                    {
                        getErrorMessagesByKey(validationErrors, "currencyCode")?.length ? (
                            <div className="error-messages">
                                {
                                    getErrorMessagesByKey(validationErrors, "currencyCode")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>
            </div>

            <div className="plan-form">
                <div className="input-title-description">
                    <div className="title">
                        State
                    </div>
                    <div className="description">
                        All plans are created as draft. You can change the status manually here.
                    </div>
                </div>
                <div className="input-container">
                    <Select
                        className={`select-input ${getErrorMessagesByKey(validationErrors, "status")?.length ? "error-field" : ""}`}
                        items={acceptedStatus?.map((item: any) => { return { key: item?.key, value: String(item?.key), label: item?.value}})} // [{key, value, label}]
                        value={updated_plan_details?.status || null}
                        onChange={(value: any) => {
                            // console.log({ value });
                            handleUpdatePlanData('status', Number(value));
                        }}
                        showSearch={false}
                        maxHeight={300}
                    >
                        <p style={{ textTransform: 'capitalize' }}>{acceptedStatus?.find((item: any) => item?.key === updated_plan_details?.status)?.value || "Select Status"}</p>
                        <Image
                            src={ icons.drop_down_arrow}
                            width={16} height={12}
                            alt='dropdown-arrow'
                        />
                    </Select>
                    {
                        getErrorMessagesByKey(validationErrors, "status")?.length ? (
                            <div className="error-messages">
                                {
                                    getErrorMessagesByKey(validationErrors, "status")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>
            </div>

            <div className="plan-form">
                <div className="input-title-description">
                    <div className="title">
                        Sync Status
                    </div>
                    <div className="description">
                        To show the pricing display for the plan.
                    </div>
                </div>
                <div className="input-container">
                    <AppClientWrapper>
                        <input
                            suppressHydrationWarning
                            type="text"
                            value={updated_plan_details?.syncStatusText ||""}
                            readOnly
                        />
                    </AppClientWrapper>
                    {
                        Number(generalizeData(updated_plan_details, "price") || 0) ? (
                            <div
                                className='label' style={{ cursor: 'pointer'}}
                                onClick={() => handleSyncPlan(updated_plan_details)}
                            >
                                Sync Plan Now
                            </div>
                        ) : null
                    }
                </div>
            </div>
        </div>
    )
}

export default PlanGeneralSettings;
