'use client'
import React from 'react';
import axios from 'axios';
import Switch from '@/components/Customs/Switch/Switch';
import { useGlobalStore } from '@/stores/useGlobalState';
import { useRoleSettingStore } from '@/stores/useSettingState';
import { generalizeData, getPermissionName } from '@/utils/services/generalization/generalizeData';

const RpPermissions: React.FC<any> = ({ }: any) => {
    const {
        // showModal, setShowModal,
        setAutomaticSuccessData,
        setAutomaticErrorData,
    } = useGlobalStore();
    const { update_role_object, roleWisePermissions, setRoleWisePermissions } = useRoleSettingStore();

    const handleUpdate = async (permissionName: any, key: string, value?: any) => {
        try {
            const payload: any = {
                permissionName: permissionName,
                isGranted: value
            };
            // console.log({ payload, update_role_object });
            
            const { status } = await axios.put(`/api/backend/settings/identity-role-wise-permissions?providerName=R&providerKey=${update_role_object?.name}`, payload);
            // console.log({ status });
            if (status === 200 || status === 204) {
                const all_permissions = roleWisePermissions?.map((item: any) => {
                    if (item?.name === permissionName) {
                        return {
                            ...item,
                            [key]: value
                        }
                    }
                    return item;
                });
                // console.log({ all_permissions, permissionName, key, value });
                
                setRoleWisePermissions(all_permissions);
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: "Permission updated successfully!",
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
            //         message: message || "Update permission failed!",
            //     });
            // }
        }
    };
    
    return (
        <div className="role-and-permission-general-settings">
            {
                roleWisePermissions?.map((item: any, key: any) => {
                    return (
                        <div key={key} className="role-and-permission-form">
                            <div className="input-title-description">
                                <div className="title">
                                    {getPermissionName(generalizeData(item, "name"))}
                                </div>
                                <div className="description">
                                    For submitting proof through TrueParser API. This is critical permission that allow client to our proof submission API.
                                </div>
                            </div>
                            <div className="input-container">
                                <Switch
                                    // className="switch"
                                    value={generalizeData(item, "isGranted") ? true : false}
                                    onChange={(value: any) => {
                                        handleUpdate(generalizeData(item, "name"), "isGranted", value);
                                    }}
                                    height={14} width={24}
                                />
                            </div>
                        </div>
                    );
                })
            }
        </div>
    )
}

export default RpPermissions;
