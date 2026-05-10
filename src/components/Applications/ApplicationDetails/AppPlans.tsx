import React, { useEffect } from 'react';
import icons from '@/constants/icons';
import Image from 'next/image';
import { useApplicationManagerStore, useGlobalStore } from '@/stores/useGlobalState';
import axios from 'axios';
import { useRouter } from 'next/dist/client/components/navigation';
import Carousel from '@/components/Customs/Carousel/Carousel';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import { getCurrencySymbol } from '@/constants/currencies';
// import PermissionCheckWrapper from '@/components/PermissionCheckWrapper/PermissionCheckWrapper';

const AppPlans: React.FC<any> = ({ app_plan_data, application_data }: any) => {
    const { setManualSuccessData, setAutomaticErrorData } = useGlobalStore();
    const { appWisePlans, setAppWisePlans } = useApplicationManagerStore();
    const router = useRouter();

    useEffect(() => {
        // console.log({ app_plan_data });
        try {
            if (app_plan_data?.length) {
                const result = app_plan_data?.map((plan: any) => ({
                    id: plan?.id,
                    currencyCode: plan?.currencyCode,
                    price: plan?.price,
                    title: plan?.name || "Title",
                    buttonText: plan?.isCurrentPlan ? "Current Plan" : "Subscribe",
                    plans: [
                        // `${plan.maxConnections} Max Connections`,
                        // `${plan.advancedPdfExtraction} Max Users Per ${Number(plan?.maxUsersPerDoc) > 1 ? "Documents" : "Document"}`,
                        // `${plan.ocrPdfExtraction} Operations per ${Number(plan?.opsPerMinute) > 1 ? "Minutes" : "Minute"}`,
                        `${plan.maxDocumentUnitsPerMonth} Max ${Number(plan?.maxDocuments) > 1 ? "Documents" : "Document"}`,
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
        } catch (err: any) {
            console.log({err});
        }

    }, [app_plan_data?.length]);

    const handleAssignPlan = async (plan: any) => { 
        try {
            // console.log("Come to assign a plan");
            const payload = {
                newPlanId: plan?.id,
                prorationBehavior: "1",
                // 1 for immediate with prorated cost, 2 for immediate without prorated cost, 3 for next billing cycle
            };
            const { data, status } = await axios.put(
                `/api/backend/identity-application/${application_data?.id}/assign-plan`,
                payload
            );
            // console.log({ status, data });
            if (status === 200) {
                // const { message } = data || {};
                const { newPlan, checkoutUrl } = data || {};
                if (checkoutUrl) {
                    router.push(checkoutUrl);
                    return;
                }
                const updated_plans = appWisePlans?.map((item: any) => {
                    if (item?.id === newPlan?.id) {
                        return {
                            ...item,
                            ...newPlan,
                            buttonText: newPlan?.isCurrentPlan ? "Current Plan" : "Subscribe",
                        }
                    }
                    return item;
                });
                setAppWisePlans(updated_plans);

                setManualSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: "The new plan has been successfully applied to your app and is now active.",
                });
            }
        } catch (error: any) {
            const { data, message, title, status } = error?.response?.data || {};
            // console.log({data: data?.data});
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
            //         message: message || "Something went wrong while updating the plan. Please try again later or contact support if the issue persists.",
            //     });
            // }
        }
    };
    
    return (
        <React.Fragment>
            {/* <PermissionCheckWrapper
                auth_user={auth_user}
                permissionName={"host"}
                from={"ApplicationForm"}
            >
            </PermissionCheckWrapper> */}
            <div className="plan-container">
                <div className="plan-card-container">
                    <Carousel
                        itemsToShow={3}
                        mobileItemsToShow={1}
                        itemGap={24}
                        position={appWisePlans?.length < 3 ? "center" : "left"} // "left", "center", "right"
                        // leftButton={<MyLeftIcon />}
                        // rightButton={<MyRightIcon />}
                    >
                        {
                            appWisePlans?.map((app_plan: any, idx: any) => {
                                return (
                                    <div className="plan-card" key={idx}>
                                        <h3 className="title">{getCurrencySymbol(generalizeData(app_plan, "currencyCode")) || ""} {generalizeData(app_plan, "price") || "0"} / Month</h3>
                                        <h3 className="title">{app_plan?.title}</h3>
                                        
                                        <ul className="features">
                                                {app_plan?.plans?.map((item: any, i: any) => (
                                                    <li key={i} className="feature">
                                                        <Image src={icons.matched_tik} className="icon" width={15} height={15} alt='matched-tic'/>
                                                        <p className="text">{item}</p>
                                                    </li>
                                                ))}
                                        </ul>

                                        <button suppressHydrationWarning
                                            className="btn-current"
                                            onClick={() => handleAssignPlan(app_plan)}
                                            >
                                            {app_plan?.buttonText}
                                        </button>
                                    </div>
                                )
                            })
                        }
                    </Carousel>
                </div>
            </div>

        </React.Fragment>
    )
}

export default AppPlans;
