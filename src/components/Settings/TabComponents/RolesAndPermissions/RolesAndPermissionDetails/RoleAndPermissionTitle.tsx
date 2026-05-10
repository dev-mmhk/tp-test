"use client"
import React from 'react';
import "./RolesAndPermissionDetails.scss";
import { useRoleSettingStore } from '@/stores/useSettingState';

const RoleAndPermissionTitle: React.FC<any> = ({ }: any) => {
    const { update_role_object } = useRoleSettingStore();
    
    return <span style={{ textTransform: 'capitalize' }}>{ update_role_object?.name }</span>;
}

export default RoleAndPermissionTitle;
