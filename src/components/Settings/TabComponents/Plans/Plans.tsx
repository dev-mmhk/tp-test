'use client'
import React, { useEffect, useState } from 'react';
import icons from '@/constants/icons';
import Image from 'next/image';
import './Plans.scss';
import InfiniteScroll from '@/components/Customs/InfiniteScroll/InfiniteScroll';
import { useGlobalStore } from '@/stores/useGlobalState';
import Modal from '@/components/Customs/Modal/Modal';
import { usePlanSettingStore } from '@/stores/useSettingState';
import axios from 'axios';
import PlanForm from '@/components/Settings/TabComponents/Plans/PlanForm';
import { useRouter } from 'next/navigation';
import { useAppConfig } from '@/app/context/AppConfigContext';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import Dropdown from '@/components/Customs/Dropdown/Dropdown';
import Warning from '@/components/Customs/Warning/Warning';
import { getCurrencySymbol } from '@/constants/currencies';

const Plans: React.FC<any> = ({ plan_data, app_data }: any) => {
    const { app_config_data } = useAppConfig();
    const router = useRouter();
    const [showWarning, setShowWarning] = useState<any>(null);
    const [showDropdown, setShowDropdown] = useState<any>(null);
    const { showModal, setShowModal, setAutomaticErrorData, setAutomaticSuccessData, validationErrors, setValidationErrors } = useGlobalStore();
    const { pageNumber, setPageNumber, hasMore, setHasMore, plan_list, setPlanList, generate_plan_object, setGeneratePlanObject } = usePlanSettingStore();
    useEffect(() => {
        // console.log({ app_data });
        if (!plan_list?.length) {
            setHasMore(true);
            setPlanList(plan_data?.items || []);
        }
    }, [plan_data?.items?.length]);
    
    useEffect(() => {
        // console.log({ app_data });
        if (plan_list?.length && plan_list?.length >= plan_data?.totalCount) {
            setHasMore(false);
        }
    }, [plan_list?.length]);

    const fetchMoreData = async() => {
        try {
            setHasMore(true);
            const maxResultCount = 13;
            const skipCount = (pageNumber - 1) * maxResultCount;
            const { data, status } = await axios.get(
                `/api/backend/settings/identity-plans?skipCount=${skipCount}&maxResultCount=${maxResultCount}`,
            );
            // console.log({ status, skipCount, maxResultCount });
            if (status === 200 && data?.items?.length) {
                setPageNumber(pageNumber + 1);
                setPlanList([
                    ...plan_list,
                    ...data?.items
                ]);
            } else {
                setHasMore(false);
            }
        } catch (error: any) {
            console.log("Failed to fetch plans by scrolling.");
        }
    };

    const handleCreatePlan = async () => { 
        try {
            const payload: any = generate_plan_object;
            const { data, status } = await axios.post(`/api/backend/settings/identity-plans`, payload);
            // console.log({ status, data });
            if (status === 200 || status === 204) {
                setPlanList([
                    data,
                    ...plan_list,
                ]);
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: "Plan created successfully. You can now assign Feature limits to plan.",
                });
                handleCancel();
            }
            
        } catch (err: any) {
            const { data, title, message, status } = err?.response?.data || {};
            // console.log({response: data});
            
            const { validationErrors } = data?.error || {};
            if (validationErrors?.length) {
                setValidationErrors(validationErrors);
                return;
            }
            setAutomaticErrorData({
                title: title || "Error!",
                isClose: true,
                message: message || "Updating failed!",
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
            //         message: message || "Plan creation failed!",
            //     });
            // }
        }
    };

    const handleSyncPlan = async (plan: any) => {
        try {
            const statusText = generalizeData(plan, "statusText")?.toLowerCase();
            const price = Number(generalizeData(plan, "price") || 0);
            const syncStatusText = generalizeData(plan, "syncStatusText")?.toLowerCase();
            const haveSyncStatus = syncStatusText !== "synced";
            if (!haveSyncStatus) {
                setAutomaticErrorData({
                    title: "Plan already synced!",
                    isClose: true,
                    message: "The plan has already been synced with the payment gateway. No further action is required.",
                });
                return;
            }
            const isSyncAccessible = statusText !== 'draft' ;
            if (!isSyncAccessible) {
                setAutomaticErrorData({
                    title: "Plan Sync Error!",
                    isClose: true,
                    message: "The plan is currently in draft mode. To enable syncing, please change it to active mode",
                });
                return;
            }
            const isFreePlan = price > 0;
            if (!isFreePlan) {
                setAutomaticErrorData({
                    title: "Plan Sync Error!",
                    isClose: true,
                    message: "Syncing is not available for free plans.",
                });
                return;
            }
            const { data, status } = await axios.post(`/api/backend/settings/identity-plans/${plan?.id}`, {});
            // console.log({ status, data });
            if (status === 200) {
                // {
                //     "success":`` true,
                //     "message": "Sync request submitted successfully for plan 'Premium Plan'. The plan is now being synchronized with the payment gateway.",
                //     "planId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
                //     "planName": "Premium Plan",
                //     "currentSyncStatus": 3``
                // }
                const { syncStatusText, message } = data || {};
                const updated_plan_list = plan_list?.map((plan_item: any) => {
                    if (plan?.id === plan_item?.id) {
                        return {
                            ...plan_item,
                            ...data,
                            syncStatusText: syncStatusText,
                        }
                    }
                    return plan_item;
                });
                setPlanList(updated_plan_list);
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: message || "Plan has been synced successfully.",
                });
                handleCancel();
            }
            
        } catch (error: any) {
            const { title, message, status } = error?.response?.data || {};
            setAutomaticErrorData({
                title: title || "Error!",
                isClose: true,
                message: message || "Something went wrong",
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
            //         message: message || "Plan creation failed!",
            //     });
            // }
        }
    };

    const handleDelete = async (plan?: any) => {
        try {
            const { data, status } = await axios.delete(`/api/backend/settings/identity-plans/${generalizeData(plan, 'id')}`);
            // console.log({ update_user_data: data, status });
            if(status === 200 || status === 204){
                const updated_plan_list = plan_list?.filter((u: any) => generalizeData(u, 'id') !== generalizeData(plan, 'id'));
                setPlanList(updated_plan_list);
                setShowWarning(null);
                setShowModal(null);
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: `${ generalizeData(plan, "name") || "Plan"} has been deleted successfully.`,
                });
            } else {
                setAutomaticErrorData({
                    title: data?.title || "Error!",
                    isClose: true,
                    message: data?.message || "Failed to delete plan.",
                });
            }
        } catch (error: any) {
            const { title, message, status } = error?.response?.data || {};
            setShowWarning(null);
            setTimeout(() => { 
                setAutomaticErrorData({
                    title: title || "Error!",
                    isClose: true,
                    message: message || "Deleting plan failed!",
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
                //         message: message || "Deleting plan failed!",
                //     });
                // }
            }, 500);
        }
    };

    const requestForDeleting = (plan: any) => {
        // console.log({plan});
        
        if (plan?.statusText?.toLowerCase() !== 'draft') { 
            setAutomaticErrorData({
                title: "Access Denied!",
                isClose: true,
                message: "You don't have permission to access this item. Please contact your administrator.",
            });
            return;
        }
        setShowWarning({
            plan: plan,
            title: 'Delete Plan',
            message: 'This will permanently delete the plan and prevent new subscriptions. This action cannot be undone.',
            isInfoWarning: true,
            left_btn_title: 'Confirm',
        });
    }

    const handleSeePlan = (plan: any) => {
        // console.log({plan});
        
        router.push(`/settings/plans/${generalizeData(plan, "id") || 123}`);
        // return;
        // // If it requires I will bring api call for getting config... 
        // // const key_values = ["ControlPlanePermissions.Plans.Edit"];
        // const key_values = ["ControlPlane.Plans.Edit"];
        // const grantedPolicies: any | undefined = app_config_data?.auth?.grantedPolicies;
        // const hasPermission: boolean = key_values.some(
        //     (key: string) => grantedPolicies?.[key] === true
        // );
        // // console.log({hasPermission, plan});
        
        // if (hasPermission) {
        //     router.push(`/settings/plans/${generalizeData(plan, "id")}`);
        // } else {
        //     setAutomaticErrorData({
        //         title: "Access Denied!",
        //         isClose: true,
        //         message: "You don't have permission to access this item. Please contact your administrator.",
        //     });
        // }
    };

    const handleCancel = () => { 
        setTimeout(() => {
            setGeneratePlanObject(null);
        }, 1000);
        setShowModal(null);
    };
   

    const handleWarningDialog = (data: any) => {
        // console.log({ data });
        if (showWarning?.title === 'Delete Plan') {
            handleDelete(data?.plan);
        } 
    };

    const handleDropdownToggle = (plan: any) => { 
        const status = generalizeData(plan, "statusText")?.toLowerCase();
        const isDeletable = status === "draft";
        const price = Number(generalizeData(plan, "price") || 0);
        const isSyncAccessible = price > 0;
        // console.log({item, isDeletable, isSyncAccessible});
        
        if (!isSyncAccessible && !isDeletable) {
            return;
        };
        const overlay = (
            <div className='overlay-plan-dropdown-container'>
                {
                    isSyncAccessible ? (
                        <div className={`plan-menu-item`}
                            onClick={() => {
                                // handleSyncPlan
                                handleSyncPlan(plan);
                            }}
                        >
                            <Image
                                src={icons?.sync_icon}
                                height={20}
                                width={20}
                                alt={"edit-icon"}
                            />
                            <p>Sync Plan</p>
                        </div>
                    ) : null
                }
                {
                    isDeletable ? (
                        <div className={`plan-menu-item`}
                            onClick={() => requestForDeleting(plan)}
                        >
                            <Image
                                src={icons?.delete_icon_pro}
                                height={20}
                                width={20}
                                alt={"edit-icon"}
                            />
                            <p>Delete Plan</p>
                        </div>
                    ) : null
                }
            </div>
        );
        
        setShowDropdown({
            ...plan,
            overlay: overlay,
        });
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
            <Modal
                contentClassName="pad-0"
                open={showModal === "Add Plan"}
                title={"Create Plan"}
                width={680}
                maxHeight="100vh"
                showCloseIcon={true}
                showHeader={true}
                showFooter={true}
                closeOnOutsideClick={true}
                onClose={() => handleCancel()}
                onCancel={() => handleCancel()}
                onConfirm={() => handleCreatePlan()}
                cancelText='Cancel'
                confirmText="Create"
            >
                <PlanForm
                    new_plan_data={generate_plan_object}
                    setNewPlanData={setGeneratePlanObject}
                    app_data={app_data}
                />
            </Modal>

            <InfiniteScroll className="plan-settings-table"
                dataLength={plan_list?.length || 0}
                scrollThreshold={0.9} // 0.9
                next={() => {
                    // console.log(`prev -> ${plan_list?.length}, next -> ${plan_list?.length + 5}`);
                    fetchMoreData();
                }}
                hasMore={hasMore}
                // loader={<div style={{textAlign: 'center'}}>Loading…</div>}
                // endMessage={<p>No more plan_list</p>}
            >
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Price</th>
                            <th>State</th>
                            <th>Sync</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {plan_list?.map((item: any, i: any) => {
                            // console.log({price: parseFloat(generalizeData(item, "price") || 0).toFixed(2)});
                            const status = generalizeData(item, "statusText")?.toLowerCase();
                            const price = Number(generalizeData(item, "price") || 0);
                            const isSyncAccessible = status !== 'draft' && price > 0;
                            const isDeletable = status === "draft";
                            return (
                                <tr key={i}
                                    onClick={() => handleSeePlan(item)}
                                >
                                    <td><p>{generalizeData(item, "name") || "Plan Name"}</p></td>
                                    <td>
                                        <p>{generalizeData(item, "price") || "0"} {getCurrencySymbol(generalizeData(item, "currencyCode")) || ""}</p>
                                    </td>
                                    <td>{generalizeData(item, "statusText") || "Inactive"}</td>
                                    <td><p>{generalizeData(item, "syncStatusText") || "Pending"}</p></td>
                                    {/* <td><p>{item?.syncStatusText || "Synced"}</p></td> */}
                                    <td onClick={(e: any) => e.stopPropagation()}>
                                        <button suppressHydrationWarning type='button'
                                            // disabled={!isSyncAccessible && !isDeletable}
                                            // style={{cursor: isSyncAccessible || isDeletable ? 'pointer' : 'not-allowed'}}
                                            onClick={() => {
                                                // console.log({item});
                                                if (!showDropdown) {
                                                    handleDropdownToggle(item);
                                                    return;
                                                }
                                                setShowDropdown(null);
                                            }}
                                        >
                                            <Image
                                                src={icons.more_actions}
                                                // style={{cursor: isSyncAccessible || isDeletable ? 'pointer' : 'not-allowed'}}
                                                height={20}
                                                width={20}
                                                alt='more-actions'
                                            />
                                        </button>
                                        {
                                            showDropdown?.id === item?.id ? (
                                                <Dropdown
                                                    isFromTable={true}
                                                    isOpen={showDropdown?.id === item?.id}
                                                    onToggle={(value) => {
                                                        if (value) {
                                                            setShowDropdown(item);
                                                            return;
                                                        }
                                                        setShowDropdown(null);
                                                    }}
                                                    showArrow
                                                    arrowIcon={null}
                                                    maxHeight={400}   // enable scroll after 400px
                                                    // width={275}
                                                    position="right-bottom"
                                                    overlayClassName="inner-dropdown"
                                                    className=''
                                                    triggerClassName=""
                                                    overlay={showDropdown?.overlay}
                                                >
                                                    {""}
                                                </Dropdown>
                                            ) : null
                                        }
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </InfiniteScroll>
        </React.Fragment>
    )
}

export default Plans;
