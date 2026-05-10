"use client"
import React from 'react';
import "./PlanManagement.scss";
import { usePlanSettingStore } from '@/stores/useSettingState';

const PlanTitle: React.FC<any> = ({ }: any) => {
    const { update_plan_object } = usePlanSettingStore();
    
    return <span style={{ textTransform: 'capitalize' }}>{ update_plan_object?.name || "Plan Name" }</span>;
}

export default PlanTitle;
