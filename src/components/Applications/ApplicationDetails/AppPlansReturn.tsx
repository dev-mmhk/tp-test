"use client";

import React, { useEffect, useState } from "react";
import icons from "@/constants/icons";
import Image from "next/image";
import { useApplicationManagerStore, useGlobalStore } from "@/stores/useGlobalState";
import axios from "axios";
import { useRouter } from "next/navigation";
import Carousel from "@/components/Customs/Carousel/Carousel";
import { generalizeData } from "@/utils/services/generalization/generalizeData";
import { getCurrencySymbol } from "@/constants/currencies";

const AppPlansReturn: React.FC<any> = ({
    app_plan_data,
    pending_plan_data,
    application_data,
}) => {
    const router = useRouter();

    const { setManualSuccessData, setAutomaticErrorData } = useGlobalStore();
    const { appWisePlans, setAppWisePlans, isCompletedPlanChange, setIsCompletedPlanChange, isTakingLong, setIsTakingLong } = useApplicationManagerStore();

    useEffect(() => { 
        return () => {
            setIsCompletedPlanChange(false);
            setIsTakingLong(false);
        }
    }, []);
    /* ---------------------------
        Prepare Plans Data
    ---------------------------- */
    useEffect(() => {
        try {
            if (!appWisePlans?.length && app_plan_data?.length) {
                const result = app_plan_data.map((plan: any) => ({
                    id: plan?.id,
                    currencyCode: plan?.currencyCode,
                    price: plan?.price,
                    title: plan?.name || "Title",
                    buttonText: plan?.isCurrentPlan ? "Current Plan" : "Subscribe",
                    plans: [
                        `${plan.maxConnections} Maximum Connections`,
                        `${plan.maxDocuments} Maximum ${
                        Number(plan?.maxDocuments) > 1 ? "Documents" : "Document"
                        }`,
                        `${plan.maxUsersPerDoc} Maximum Users Per ${
                        Number(plan?.maxUsersPerDoc) > 1 ? "Documents" : "Document"
                        }`,
                        `${plan.opsPerMinute} Operations per ${
                        Number(plan?.opsPerMinute) > 1 ? "Minutes" : "Minute"
                        }`,
                        "Automatic Conflict Resolution",
                        "Presence & Awareness",
                        "Offline-first Support",
                        "Global Regions",
                        "Low latency Routing",
                        "Zero Vendor Lock-in",
                        "GDPR Compliant",
                    ],
                }));

                setAppWisePlans(result);
            }
        } catch (err) {
            console.log(err);
        }
    }, [app_plan_data?.length]);


    const handleAssignPlan = async (plan: any) => {
        try {
        const payload = {
            newPlanId: plan?.id,
            prorationBehavior: "1",
        };

        const { data, status } = await axios.put(
            `/api/backend/identity-application/${application_data?.id}/assign-plan`,
            payload
        );

        if (status === 200) {
            const { newPlan, checkoutUrl } = data || {};

            if (checkoutUrl) {
                router.push(checkoutUrl);
                return;
            }

            const updatedPlans = appWisePlans.map((item: any) =>
            item?.id === newPlan?.id
                ? {
                    ...item,
                    ...newPlan,
                    buttonText: newPlan?.isCurrentPlan
                    ? "Current Plan"
                    : "Subscribe",
                }
                : item
            );

            setAppWisePlans(updatedPlans);

            setManualSuccessData({
                title: "Success!",
                isClose: true,
                message: "The new plan has been successfully applied to your app and is now active.",
            });
        }
        } catch (error: any) {
            const { data, message, title, status } = error?.response?.data || {};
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
            //         title: "Plan Update Failed!",
            //         isClose: true,
            //         message: generalizeData(data?.data, "message") || message || "Something went wrong while updating the plan. Please try again later.",
            //     });
            // }
        }
    };

    /* ---------------------------
        UI
    ---------------------------- */
    return (
        <div className="plan-container">
            <div className="application-plan-settings-child">
                {(appWisePlans?.length && !isCompletedPlanChange && !isTakingLong) ? (
                    <div className="pending-plan-change">
                        <div className="processing-title">Confirming your payment...</div>
                        <div className="processing-description">This usually takes a few seconds.</div>
                    </div>
                ): null}

                {isTakingLong ? (
                    <div className="pending-plan-change">
                        <div className="processing-description">
                            <Image src={icons.no_longer_icon} className="icon" width={24} height={24} alt='no-longer-icon'/>
                            <span>Taking longer than expected</span>
                        </div>
                        <div className="processing-description" style={{marginTop: 20}}>Activate My Plan</div>
                    </div>
                ): null}

                {isCompletedPlanChange ? (
                    <div className="pending-plan-change">
                        <div className="processing-description">
                            ✅  You're all set!
                        </div>
                        <div className="processing-description">Plane Name is now active for Application Name</div>
                    </div>
                ): null}
            </div>

            <div className="plan-card-container">
                <Carousel
                    itemsToShow={3}
                    mobileItemsToShow={1}
                    itemGap={24}
                    position={appWisePlans?.length < 3 ? "center" : "left"}
                >
                    {
                        appWisePlans?.map((app_plan: any, idx: number) => (
                            <div key={idx} className="plan-card">
                                <h3 className="title">{getCurrencySymbol(generalizeData(app_plan, "currencyCode")) || ""} {generalizeData(app_plan, "price") || "0"} / Month</h3>
                                <h3 className="title">{app_plan?.title}</h3>

                                <ul className="features">
                                    {app_plan?.plans?.map((item: any, i: number) => (
                                    <li key={i} className="feature">
                                        <Image
                                        src={icons.matched_tik}
                                        width={15}
                                        height={15}
                                        alt="matched-tic"
                                        />
                                        <p className="text">{item}</p>
                                    </li>
                                    ))}
                                </ul>

                                <button
                                    suppressHydrationWarning
                                    className="btn-current"
                                    style={{cursor: "not-allowed"}}
                                    // onClick={() => }
                                    // onClick={() => handleAssignPlan(app_plan)}
                                >
                                    {app_plan?.buttonText}
                                </button>
                            </div>
                        ))
                    }
                </Carousel>
            </div>
        </div>
    );
};

export default AppPlansReturn;


