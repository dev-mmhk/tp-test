'use client'
import React, { useEffect } from 'react';
import axios from 'axios';
import Switch from '@/components/Customs/Switch/Switch';
import { useApplicationManagerStore, useGlobalStore } from '@/stores/useGlobalState';
import { generalizeData } from '@/utils/services/generalization/generalizeData';

const AppPermissions: React.FC<any> = ({ app_wise_permissions, application_data }: any) => {
    const {
        // showModal, setShowModal,
        setAutomaticSuccessData,
        setAutomaticErrorData,
    } = useGlobalStore();
    const { appWisePermissions, setAppWisePermissions } = useApplicationManagerStore();
    useEffect(() => {
        console.log({ app_wise_permissions, application_data });
        if(!appWisePermissions?.length){
            setAppWisePermissions(app_wise_permissions);
        }
    }, [app_wise_permissions?.length]);

    const handleUpdate = async (permissionName: any, key: string, value?: any) => {
        try {
            const payload: any = {
                permissionName: permissionName,
                isGranted: value
            };
            // console.log({ payload, application_data });
            
            const { status } = await axios.put(`/api/backend/identity-application?providerName=C&providerKey=${application_data?.clientId}`, payload);
            // console.log({ status });
            if (status === 200 || status === 204) {
                const all_permissions = appWisePermissions?.map((item: any) => {
                    if (item?.name === permissionName) {
                        return {
                            ...item,
                            [key]: value
                        }
                    }
                    return item;
                });
                // console.log({ all_permissions, permissionName, key, value });
                
                setAppWisePermissions(all_permissions);
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: "Permission has been updated successfully.",
                });
            }
        } catch (error: any) {
            // console.log({ error: error?.response?.data });
            const { title, message, status } = error?.response?.data || {};
            setAutomaticErrorData({
                title: title || "Error!",
                isClose: true,
                message: message || "Something went wrong!",
            });
            // return;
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
        <div className="application-general-settings">
            {
                appWisePermissions?.map((item: any, key: any) => {
                    return (
                        <div key={key} className="application-permission-form">
                            <div className="input-title-description">
                                <div className="title">
                                    {generalizeData(item, "displayName")}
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

export default AppPermissions
