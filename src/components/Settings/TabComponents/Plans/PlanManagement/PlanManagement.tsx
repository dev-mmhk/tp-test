"use client"
import React, { useEffect, useState } from 'react';
import "./PlanManagement.scss";
import PlanGeneralSettings from './PlanGeneralSettings';
import { usePlanSettingStore } from '@/stores/useSettingState';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
// import PermissionCheckWrapper from '@/components/PermissionCheckWrapper/PermissionCheckWrapper';
import { plan_tabs } from '@/constants/setting-tabs';
import PlanFeatures from './PlanFeatures';
const PlanManagement: React.FC<any> = ({ plan_data, plan_wise_features }: any) => {
    const { update_plan_object, setUpdatePlanObject, setPlanWiseFeatures } = usePlanSettingStore();
    const tabs = plan_tabs;
    const [activeTab, setActiveTab] = useState<any>({ title: "General Settings" });
    useEffect(() => {
        setUpdatePlanObject({...plan_data});
        // const { id, name, isDefault, isPublic } = plan_data || {};
        // if (plan_wise_permissions?.groups?.length) {
        //     const allPermissions = plan_wise_permissions?.groups?.flatMap((group: any) => group?.permissions);
        //     // console.log({ plan_wise_permissions, allPermissions });
        //     setPlanWiseFeatures(allPermissions);
        // }
        return  () => {
            setUpdatePlanObject(null);
            setPlanWiseFeatures([]);
        }
    }, [plan_data?.id]);

    return (
        <React.Fragment>
            <div className="plan-details-container">
                <div className="plan-details">
                    <div className="plan-title">
                        <p style={{textTransform: 'capitalize'}}>{generalizeData(update_plan_object, "name") || "Plan Name"}</p>
                    </div>
                    <div className="plan-tabs">
                        {
                            tabs?.map((tab: any) => (
                                // <PermissionCheckWrapper key={tab?.key} key_values={[tab?.key]}>
                                    <div
                                        key={tab?.key}
                                        className={`tab ${activeTab?.title === tab?.title ? "active" : ""}`}
                                        onClick={() => setActiveTab(tab)}
                                    >
                                        {tab?.title}
                                    </div>
                                // </PermissionCheckWrapper>
                            ))
                        }
                    </div>
                    {
                        activeTab?.title == "General Settings"
                        ? <PlanGeneralSettings />
                        : activeTab?.title  ==  "Features"
                        ? <PlanFeatures/>
                        : null
                        // : <RpPermissionManager />
                    }
                    {/* <PermissionCheckWrapper key_values={tabs?.map((tab: any) => tab?.key)} from={"Settings > Plans > PlanManagement"}>
                    </PermissionCheckWrapper> */}
                </div>
            </div>
        </React.Fragment>
    )
}

export default PlanManagement;
