"use client"
import React, { useEffect, useState } from 'react';
import { useGlobalStore } from '@/stores/useGlobalState';
import Image from 'next/image';
import icons from '@/constants/icons';
import Modal from '@/components/Customs/Modal/Modal';
// import TenantForm from './TenantForm';
import moment from "moment";
import Switch from '@/components/Customs/Switch/Switch';
import TenantManagement from './TenantManagement';
import './TenantSettings.scss';
import InfiniteScroll from '@/components/Customs/InfiniteScroll/InfiniteScroll';
import Warning from '@/components/Customs/Warning/Warning';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import axios from 'axios';
import { useTenantSettingStore } from '@/stores/useSettingState';

const TenantSettings: React.FC<any> = ({ tenant_user_data }: any) => {
    const { showModal, setShowModal, setAutomaticSuccessData, setAutomaticErrorData } = useGlobalStore();
    const { tenant_list, setTenantList } = useTenantSettingStore();
    const [showWarning, setShowWarning] = useState<any>(null);
    const [isUpdated, setIsUpdated] = useState<any>(null);

    const updateData = async (tenant_user?: any, key?: string, value?: any) => {
        try {
            setShowWarning(null);
            const updated_user_data = tenant_list?.map((u: any) => {
                if (generalizeData(u, 'id') === generalizeData(tenant_user, 'id')) {
                    return {
                        ...u,
                        [key || '']: value,
                    }
                }
                return u;
            });
            setTenantList(updated_user_data);
        } catch (error: any) {
            console.log({ error });
        }
    };

    const handleUpdate = async (tenant_user?: any, key?: string, value?: any) => {
        try {
            // console.log({ tenant_user, key, value });
            const payload: any = {};
            if (key === "isActive") {
                payload[key || ""] = value;
                const { status } = await axios.post(`/api/backend/settings/identity-tenant-users/${generalizeData(tenant_user, 'id')}`, payload);
                if (status === 200 || status === 204) {
                    setShowWarning(null);
                    setIsUpdated({ tenant_user: tenant_user, key, value });
                    updateData(tenant_user, key, value);
                    setAutomaticSuccessData({
                        title: "Success!",
                        isClose: true,
                        message: `Tenant has been ${value ? "enabled" : "disabled"} successfully.`,
                    });
                }
            }
        } catch (error: any) {
            setShowWarning(null);
            const { title, message, status } = error?.response?.data || {};
            setTimeout(() => { 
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
                //         message: message || "Updating tenant failed!",
                //     });
                // }
            }, 500);
        }
    };
    
    const handleDelete = async (tenant_user?: any) => {
        try {
            const { data, status } = await axios.delete(
                `/api/backend/settings/identity-tenant-users/${generalizeData(tenant_user, 'id')}`,
            );
            // console.log({ update_tenant_user_data: data, status });
            if(status === 200 || status === 204){
                const updated_tenant_user_data = tenant_list?.filter((u: any) => generalizeData(u, 'id') !== generalizeData(tenant_user, 'id'));
                setTenantList(updated_tenant_user_data);
                setShowWarning(null);
                setShowModal(null);
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: `${generalizeData(tenant_user, 'name')} deleted successfully.`,
                });
            } else {
                setAutomaticErrorData({
                    title: data?.title || "Error!",
                    isClose: true,
                    message: data?.message || "Failed to delete tenant user.",
                });
            }
        } catch (error: any) {
            setShowWarning(null);
            setAutomaticErrorData({
                title: error?.response?.data?.title || "Error!",
                isClose: true,
                message: error?.response?.data?.message || "Failed to delete tenant user.",
            });
        }
    };

    const [pageNumber, setPageNumber] = useState<number>(2);
    const [hasMore, setHasMore] = useState<boolean>(true);
    useEffect(() => {
        // console.log({user_data: tenant_user_data, tenant_list});
        if(!tenant_list?.length && tenant_user_data?.items?.length){
            setTenantList(tenant_user_data?.items || []);
        }
        if (tenant_user_data?.totalCount === tenant_list?.length) {
            setHasMore(false);
        }
    }, [tenant_user_data?.items?.length]);

    const fetchMoreData = async () => {
        try {
            setHasMore(true);
            const maxResultCount = 14;
            const skipCount = (pageNumber - 1) * 14;
            const { data, status } = await axios.get(
                `/api/backend/settings/identity-tenant-users?skipCount=${skipCount}&maxResultCount=${maxResultCount}`,
            );
            // console.log({ status, skipCount, maxResultCount });
            if (status === 200 && data?.items?.length) {
                setPageNumber(pageNumber + 1);
                setTenantList([
                    ...tenant_list,
                    ...data?.items
                ]);
            } else {
                setHasMore(false);
            }
        } catch (error: any) {
            console.log("Failed to fetch tenant list by scrolling.");
        }
    };

    const requestForSwitching = (tenant_user: any, value: any) => {
        setShowWarning({
            tenant_user: tenant_user,
            key: 'isActive',
            value: value,
            isInfoWarning: true,
            title: tenant_user?.isActive ? 'Disable Tenant' : 'Enable Tenant',
            message: tenant_user?.isActive ? 'This action will deactivate the Tenant. You can re-enable it at any time.'
                : 'This action will activate the Tenant. You can disable it at any time.',
            left_btn_title: 'Confirm',
        });
    };

    const requestForDeleting = (tenant_user: any) => {
        setShowWarning({
            tenant_user: tenant_user,
            title: 'Delete Tenant',
            isInfoWarning: true,
            message: 'Click Confirm to permanently delete this Tenant, or Cancel to return. This action is irreversible.',
            left_btn_title: 'Confirm',
        });
    }

    const handleWarningDialog = (data: any) => {
        // console.log({ data });
        if (showWarning?.title === 'Delete Tenant') {
            handleDelete(data?.tenant_user);
        } else if (showWarning?.title === 'Disable Tenant' || showWarning?.title === 'Enable Tenant') {
            handleUpdate(data?.tenant_user, data?.key, data?.value);
        }
    };

    const handleParentCallbackForMobile = (data: any) => { 
        // console.log({ data });
        if (data?.key === "isActive") {
            requestForSwitching(data?.tenant_user, data?.value);
        } else if (data?.key === "On deleting") {
            requestForDeleting(data?.tenant_user);
        }
    };

    return (
        <React.Fragment>
            <Warning
                title={showWarning?.title || ''}
                message={showWarning?.message || ''}
                left_btn_title={showWarning?.left_btn_title || 'Confirm'}
                right_btn_title='Cancel'
                data={showWarning}
                parentCallback={(data: any) => handleWarningDialog(data)}
                showWarning={showWarning}
            />
            
            {/* Mobile Design */}
            <Modal
                open={showModal?.title === "Update Tenant"}
                title={<span style={{textTransform: 'capitalize'}}>{generalizeData(showModal?.tenant_user, 'name') || 'Update Tenant User'}</span>}
                width={420}
                maxHeight="100vh"
                showCloseIcon={true}
                showHeader={true}
                showFooter={false}
                closeOnOutsideClick={true}
                onClose={() => setShowModal(null)}
                onCancel={() => setShowModal(null)}
                onConfirm={() => console.log("Update Tenant")}
                confirmText="Invite"
            >
                <TenantManagement
                    tenant_use={showModal?.tenant_user}
                    isUpdated={isUpdated}
                    setIsUpdated={setIsUpdated}
                    handleParentCallback={(data: any) => handleParentCallbackForMobile(data)}
                />
            </Modal> 

            <InfiniteScroll className="tenant-settings-table"
                dataLength={tenant_list?.length || 0}
                scrollThreshold={0.9} // 0.9
                next={() => {
                    // console.log(`prev -> ${tenant_list?.length}, next -> ${tenant_list?.length + 5}`);
                    fetchMoreData();
                }}
                hasMore={hasMore}
                // loader={<div style={{textAlign: 'center'}}>Loading…</div>}
                // endMessage={<p>No more data</p>}
            >
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Created At</th>
                            <th>Disable</th>
                            <th>Delete</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tenant_list?.map((tenant: any, i: any) => (
                            <tr key={i}
                                onClick={(e: any) => {
                                    // 1. Do nothing on desktop
                                    if (window.innerWidth > 768) return;
                                
                                    // 2. Prevent triggering when clicking on the switch
                                    if ((e.target as HTMLElement).closest(".switch")) return;
                                
                                    // 3. Mobile row click action...Click when max-width: 768px
                                    setShowModal({tenant_user: tenant, title: "Update Tenant"});
                                }}
                            >
                                <td>
                                    {/* <Image
                                    src={getImageByName(`User Name ${(i+1)}`)}
                                    height={40} width={40}
                                    alt='User Avatar'
                                /> */}
                                    <p style={{textTransform: 'capitalize'}}>{generalizeData(tenant, 'name') || 'CompanyName'}</p>
                                </td>
                                <td>
                                    {/* {moment.utc(generalizeData(tenant, 'createdAt')).local().format("DD MMM, hh:mm A")} */}
                                    {/* {moment((generalizeData(tenant, 'createdAt'))).format("DD-MMM-YYYY, hh:mm A") || "12-Nov-2025, 24:29"} */}
                                    {moment.utc(generalizeData(tenant, 'creationTime')).local().format("DD-MMM-YYYY, hh:mm A")}
                                </td>
                                <td>
                                    <Switch
                                        className="switch"
                                        value={tenant?.isActive}
                                        onChange={(value: any) => {
                                            console.log({ value, isActive: tenant?.isActive });
                                            requestForSwitching(tenant, value);
                                        }}
                                        height={14} width={24}
                                    />
                                </td>
                                <td>
                                    <Image
                                        src={icons.delete_icon}
                                        onClick={(e: any) => {
                                            e.stopPropagation();
                                            requestForDeleting(tenant);
                                        }}
                                        height={20}
                                        width={20}
                                        alt='delete'
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </InfiniteScroll>
        </React.Fragment>
    )
}

export default TenantSettings;
