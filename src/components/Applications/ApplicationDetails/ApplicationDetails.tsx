"use client"
import React, { useEffect, useState } from 'react';
import "./ApplicationDetails.scss";
import AppGeneralSettings from './AppGeneralSettings';
// import icons from '@/constants/icons';
// import Image from 'next/image';
import AppPlans from './AppPlans';
import AppPermissions from './AppPermissions';
import AppPlansReturn from './AppPlansReturn';
import AppStorage from './AppStorage';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import { useApplicationManagerStore } from '@/stores/useGlobalState';
import { useAppConfig } from '@/app/context/AppConfigContext';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Image from 'next/image';
import icons from '@/constants/icons';
const ApplicationDetails: React.FC<any> = ({ application_data, app_tab_title, pending_plan_data, app_plan_data, app_wise_permissions, storage_provider_data, credential_data }: any) => {
    const { auth_user } = useAppConfig();
    const {
        setAppWisePermissions,
        setAppWisePlans,
        appWisePlans,
        appStorageProvider,
        setAppStorageProvider,
        // payment gateway
        isCompletedPlanChange, setIsCompletedPlanChange,
        isTakingLong, setIsTakingLong
    } = useApplicationManagerStore();
    
    const [application_details, setApplicationDetails] = useState<any>(application_data);
    let tabs: any[] = [{ title: "General Settings", route: `/applications/${application_data?.id}` }, { title: "Permissions", route: `/applications/${application_data?.id}/permissions` }];
    if (generalizeData(auth_user, "tenant_id")) { // host user will not see "Plans"
        tabs.splice(1, 0, { title: "Plans", route: `/applications/${application_data?.id}/plans` });
        tabs.push({ title: "Storage", route: `/applications/${application_data?.id}/storage-provider` });
    }
    // const [activeTab, setActiveTab] = useState<string>("General Settings");
    
    useEffect(() => {
        // console.log({application_data});
        setAppStorageProvider(storage_provider_data);
        setApplicationDetails(application_data);
        return () => {
            setAppWisePermissions([]);
            setAppWisePlans([]);
        }
    }, [application_data?.clientId]);

    const handleUpdateAppDetails = (key: any, value: any) => {
        const updated_app_details = {
            ...application_details,
            [key]: value
        };
        setApplicationDetails(updated_app_details);
    };

    const handleUpdateAppStorageDetails = (key: any, value: any) => {
        const updated_app_details = {
            ...application_details,
            [key]: value
        };
        setApplicationDetails(updated_app_details);
    };

    const router = useRouter();
    const handleRouteChange = (route: string) => {
        router.push(route);
    };

    /* ---------------------------
        Polling Logic
    ---------------------------- */
    useEffect(() => {
        if (!pending_plan_data?.applicationId) return;

        // CASE 1: Already completed → no API call
        if (pending_plan_data?.isCompleted) {
            setIsCompletedPlanChange(true);

            const redirectTimer = setTimeout(() => {
                router.push(`/applications/${application_data?.id}/plans`);
            }, 4000);

            return () => clearTimeout(redirectTimer);
        }

        // CASE 2: Not completed → start polling
        let elapsed = 0;

        const interval = setInterval(async () => {
            try {
                const payload = {
                    application_data: application_data?.id,
                };

                // let data = null;
                const { data, status } = await axios.post(
                    `/api/backend/identity-application/${generalizeData(
                        application_data,
                        "id"
                    )}/assign-plan`,
                    payload
                );

                // data = {...pending_data, isCompleted: false}
                if (status === 200 && data?.isCompleted) {
                    clearInterval(interval);
                    setIsCompletedPlanChange(true);

                    const redirectTimer = setTimeout(() => {
                        router.push(`/applications/${application_data?.id}/plans`);
                    }, 4000);

                    return () => clearTimeout(redirectTimer);
                }

                elapsed += 3;

                if (elapsed >= 15) {
                    clearInterval(interval);
                    setIsTakingLong(true);

                    const redirectTimer = setTimeout(() => {
                        router.push(`/applications/${application_data?.id}/plans`);
                    }, 5000);

                    return () => clearTimeout(redirectTimer);
                }
            } catch (error) {
                clearInterval(interval);
            }
        }, 3000);

        return () => clearInterval(interval);

    }, [pending_plan_data?.applicationId, pending_plan_data?.isCompleted]);

    /* ---------------------------
        Assign Plan
    ---------------------------- */
    // console.log({pending_plan_data});
    
    return (
        <React.Fragment>
            <div className="application-details-container">
                {
                    app_tab_title === "Plans Return" ? (
                        <div className="application-plan-settings-parent">
                            {
                                (appWisePlans?.length && !pending_plan_data?.isCompleted && !isTakingLong) ? (
                                    <div className="pending-plan-change">
                                        <div className="processing-title">Confirming your payment...</div>
                                        <div className="processing-description">This usually takes a few seconds.</div>
                                    </div>
                                ) : null
                            }

                            {
                                isTakingLong ? (
                                    <div className="pending-plan-change">
                                        <div className="processing-description">
                                            <Image src={icons.no_longer_icon} className="icon" width={24} height={24} alt='no-longer-icon'/>
                                            <span>Taking longer than expected</span>
                                        </div>
                                        <div className="processing-description" style={{marginTop: 20}}>Activate My Plan</div>
                                    </div>
                                ) : null
                            }

                            {
                                isCompletedPlanChange || pending_plan_data?.isCompleted ? (
                                    <div className="pending-plan-change">
                                        <div className="processing-description">
                                            ✅  You're all set!
                                        </div>
                                        <div className="processing-description">Plane Name is now active for Application Name</div>
                                    </div>
                                ) : null
                            }
                        </div>
                    ) : null
                }
                <div className="application-details">
                    <div className="application-title">
                        <p>{generalizeData(application_details, "displayName") || "Application Name"}</p>
                    </div>
                    <div className="application-tabs">
                        {
                            tabs?.map((tab: any) => (
                                <div
                                    key={tab?.title}
                                    className={`tab ${app_tab_title?.includes(tab?.title) ? "active" : ""}`}
                                    onClick={() => handleRouteChange(tab?.route)}
                                >
                                    {tab?.title}
                                </div>
                            ))
                        }
                    </div>
                    {
                        app_tab_title == "General Settings"
                        ? <AppGeneralSettings application_data={application_details} handleUpdateAppDetails={handleUpdateAppDetails} />
                        : app_tab_title ==  "Plans"
                        ? <AppPlans auth_user={auth_user} app_plan_data={app_plan_data} application_data={application_details} />
                        : app_tab_title ==  "Plans Return"
                        ? <AppPlansReturn auth_user={auth_user} pending_plan_data={pending_plan_data} app_plan_data={app_plan_data} application_data={application_details} />
                        : app_tab_title ==  "Permissions"
                        ? <AppPermissions application_data={application_details} app_wise_permissions={app_wise_permissions} />
                        : app_tab_title == "Storage"
                        ? <AppStorage application_data={application_details} handleUpdateAppDetails={handleUpdateAppStorageDetails} storage_provider_data={storage_provider_data} credential_data={credential_data} />
                        : null
                    }
                </div>
            </div>
        </React.Fragment>
    )
}

export default ApplicationDetails;
