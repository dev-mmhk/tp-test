'use client'
import React, { useEffect, useState } from 'react';
import SetupCard from './Components/SetupCard';
import DashboardFeatures from './Components/DashboardFeatures';
import './Dashboard.scss';
import icons from '@/constants/icons';
import Image from 'next/image';
// import { getContinentNameByCode } from '@/constants/countries';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import { useAppConfig } from '@/app/context/AppConfigContext';
import DeveloperResources from './Components/DeveloperResources';
import SystemStatus from './Components/SystemStatus';
import RecentJobs from './Components/RecentJobs';
import PermissionCheckWrapper from '../PermissionCheckWrapper/PermissionCheckWrapper';
import axios from 'axios';
import { useGlobalStore } from '@/stores/useGlobalState';

interface DashboardProps {
    // children?: React.ReactNode;
    availableTenantAppList?: any[];
    tenantName?: any;
    all_recent_jobs?: any[];
}

const Dashboard: React.FC<DashboardProps> = ({ tenantName }) => {
    const { auth_user } = useAppConfig();
    const { setDashboardRecentJobs, availableTenantAppList,  setAvailableTenantAppList, setIsNotFoundJob} = useGlobalStore();
    const handleManageRecentJobs = async (app_list: any) => {
        try { 
            setAvailableTenantAppList(app_list);
            const { data, status } = await axios.get(
                `/api/backend/identity-dashboard/recent-jobs`,
            );
            if (!data?.apps?.length) {
                setIsNotFoundJob(true);
            }
            const recentJobs = data?.apps?.map((job: any) => {
                const found_app = app_list?.find((app: any) => app?.id === job?.appId);                        
                return {
                    appName: generalizeData(found_app, "displayName"),
                    ...job,
                }
            });
            // console.log({recentJobs});
            
            if (status === 200) {
                setDashboardRecentJobs(recentJobs || []);
            }
        } catch (error: any) {
            const { status, message } = error?.response?.data || {};
            console.log({ status, err: message });
            setIsNotFoundJob(true);
        }
    };

    // initial call
    useEffect(() => {
        (async () => {
            try {
                if (availableTenantAppList?.length) {
                    handleManageRecentJobs(availableTenantAppList);
                    return;
                } else {
                    if (!tenantName) return;
                    const { data: app_data, status: app_data_status } = await axios.get(
                        `/api/backend/identity-application/tenant-apps`,
                    );
                        
                    // console.log({tenant_application_list: app_data});
                    // const app_list = app_data?.items || [];
                    const app_list = app_data || [];
                    if (app_data_status === 200 && app_list?.length) {
                        handleManageRecentJobs(app_list);
                    } else {
                        setIsNotFoundJob(true);
                    }
                }
            } catch (error: any) {
                const { status, message } = error?.response?.data || {};
                console.log({ status, err: message });
                setIsNotFoundJob(true);
            }
        })();
    }, []);

    useEffect(() => {        
        if (!tenantName) return;
        let interval: NodeJS.Timeout;

        const init = async () => {
            try {

                if (availableTenantAppList?.length) {                    
                    // interval every 15 sec
                    interval = setInterval(() => {
                        handleManageRecentJobs(availableTenantAppList);
                    }, 17000);
                }
            } catch (error: any) {
                const { status, message } = error?.response?.data || {};
                console.log({ status, err: message });
            }
        };

        init();

        // cleanup (VERY IMPORTANT)
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [availableTenantAppList?.length]);


    const setup_cards = [
        {
            title: "Applications",
            description: "Create and manage applications for your and proof submissions.",
            route: "/applications",
            button_text: "Manage Applications",
        },
        {
            title: "Users Management",
            description: "Invite users, assign roles for collaborate with your team members.",
            route: "/settings/users",
            button_text: "Manage Users",
        },
        {
            title: "Setup my Profile",
            description: "Manage profile, add avatar and customize personal information.",
            route: "/profile",
            button_text: "Customize Profile",
        },
        
    ];
    
    if (generalizeData(auth_user, "tenant_id")) { // host user will not see "Plans"
        setup_cards.push({
            title: "Billing and Subscriptions",
            description: "Manage your billing and subscriptions and get higher limits and throughput.",
            route: "/settings/billing-address",
            button_text: "Manage Billing and Subscriptions",
        });
    } else {
        setup_cards.push({
            title: "License Regions",
            description: "Access license regions for adding or removing regions.",
            route: "/license-regions",
            button_text: "Manage License Region",
        });
    }
    
    return (
        <React.Fragment>
            <div className="app-dashboard">
                <div className="dashboard-container">
                    <div className="dashboard-body">
                        <div className="dashboard-body-container">
                            <div className="dashboard-card-container">
                                <div className="setup-card-container">
                                    {
                                        setup_cards?.map((card: any, idx: number) => <SetupCard key={idx} card={card} />)
                                    }
                                </div>
                                <PermissionCheckWrapper
                                    auth_user={auth_user}
                                    permissionName={"tenant"} // For tenant user
                                    from={"ApplicationForm"}
                                >
                                    <RecentJobs
                                        // all_recent_jobs={all_recent_jobs}
                                    />
                                </PermissionCheckWrapper>
                                <DeveloperResources />
                                <SystemStatus/>
                            </div>
                            
                            <div className="dashboard-feature-container">
                                <div className="title">
                                    <div>Frequently Asked Questions</div>
                                    <Image src={icons.dashboard_feature} width={25} height={25} alt="feature-icon" />
                                </div>
                                <DashboardFeatures/>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </React.Fragment>
    );
};

export default Dashboard;