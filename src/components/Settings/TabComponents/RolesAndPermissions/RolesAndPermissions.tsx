"use client"
import React, { useEffect, useState } from 'react';
import { useGlobalStore } from '@/stores/useGlobalState';
import Image from 'next/image';
import icons from '@/constants/icons';
import Modal from '@/components/Customs/Modal/Modal';
// import Select from '@/components/Customs/Select/Select';
// import Switch from '@/components/Customs/Switch/Switch';
// import { getImageByName } from '@/utils/services/image/image-service';
import RoleAndPermissionManagement from './RoleAndPermissionManagement';
import './RolesAndPermissions.scss';
import { useRouter } from 'next/navigation';
import InfiniteScroll from '@/components/Customs/InfiniteScroll/InfiniteScroll';
import axios from 'axios';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import { useRoleSettingStore } from '@/stores/useSettingState';
import { useAppConfig } from '@/app/context/AppConfigContext';

const RolesAndPermissions: React.FC<any> = ({ role_data }: any) => {
    const { app_config_data } = useAppConfig();
    const router = useRouter();
    const { showModal, setShowModal, setAutomaticSuccessData, setAutomaticErrorData, setValidationErrors } = useGlobalStore();
    const { create_role_object, setCreateRoleObject, role_list, setRoleList } = useRoleSettingStore();
    const [pageNumber, setPageNumber] = useState<number>(2);
    const [hasMore, setHasMore] = useState<boolean>(true);
    useEffect(() => {
        // console.log({role_list});
        if(!role_list?.length){
            setRoleList(role_data?.items || []);
        }
        if (role_data?.totalCount === role_list?.length) {
            setHasMore(false);
        }
    }, [role_list?.item?.length]);

    const fetchMoreData = async() => {
        try {
            setHasMore(true);
            const maxResultCount = 10;
            const skipCount = (pageNumber - 1) * 10;
            const { data, status } = await axios.get(
                `/api/backend/settings/identity-roles?skipCount=${skipCount}&maxResultCount=${maxResultCount}`,
            );
            // console.log({ status, skipCount, maxResultCount });
            if (status === 200 && data?.items?.length) {
                setPageNumber(pageNumber + 1);
                setRoleList([
                    ...role_list,
                    ...data?.items
                ]);
            } else {
                setHasMore(false);
            }
        } catch (error: any) {
            console.log("Failed to fetch role list.");
        }
    };

    const handleSeeRole = (role: any) => {
        // If it requires I will bring api call for getting config... 
        router.push(`/settings/roles-and-permissions/${role?.id}`);
        // const key_values = ["AbpIdentity.Roles.ManagePermissions"];
        // const grantedPolicies: any | undefined = app_config_data?.auth?.grantedPolicies;
        // const hasPermission: boolean = key_values.some(
        //     (key: string) => grantedPolicies?.[key] === true
        // );
        // if (hasPermission) {
        //     if (role?.id) {
        //         router.push(`/settings/roles-and-permissions/${role?.id}`);
        //     } else {
        //         setAutomaticErrorData({
        //             title: "Error!",
        //             isClose: true,
        //             message: "Role id is missing!",
        //         });
        //     }
        // } else {
        //     setAutomaticErrorData({
        //         title: "Access Denied!",
        //         isClose: true,
        //         message: "You don't have permission to access this item. Please contact your administrator.",
        //     });
        // }
    };

    const handleCreateRole = async () => { 
        try {
            const payload: any = create_role_object;
            const { data, status } = await axios.post(`/api/backend/settings/identity-roles`, payload);
            // console.log({ status, data });
            if (status === 200) {
                setRoleList([
                    data,
                    ...role_list,
                ]);
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: "Role created successfully. You can now assign permissions to the roles.",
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
            // console.log({error_message: message, status});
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
            //         message: message || "Create role failed!",
            //     });
            // }
        }
    };

    const handleCancel = () => { 
        setTimeout(() => {
            setCreateRoleObject(null);
        }, 1000);
        setShowModal(null);
    };
    
    return (
        <React.Fragment>            
            <Modal
                open={showModal === "Add Role"}
                title={"Create Role"}
                width={680}
                maxHeight="100vh"
                showCloseIcon={true}
                showHeader={true}
                showFooter={true}
                closeOnOutsideClick={true}
                onClose={() => handleCancel()}
                onCancel={() => handleCancel()}
                onConfirm={() => handleCreateRole()}
                cancelText='Cancel'
                confirmText="Create"
            >
                <RoleAndPermissionManagement />
            </Modal>
            <InfiniteScroll className="roles-and-permissions-settings-table"
                dataLength={role_list?.length || 0}
                scrollThreshold={0.9} // 0.9
                next={() => {
                    // console.log(`prev -> ${role_list?.length}, next -> ${role_list?.length + 10}`);
                    fetchMoreData();
                }}
                hasMore={hasMore}
                // loader={<div style={{textAlign: 'center'}}>Loading…</div>}
                // endMessage={<p>No more data</p>}
            >
                <table>
                    <thead>
                        <tr>
                            <th>Role Name</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {role_list?.map((item: any, i: any) => (
                            <tr key={i}
                                onClick={() => { handleSeeRole(item)} }
                            >
                                <td>
                                    <Image
                                        src={icons.unlock}
                                        height={28} width={26}
                                        alt='Unlock'
                                    />
                                    <p style={{textTransform: 'capitalize'}}>{generalizeData(item, 'name') || 'Role'}</p>
                                </td>
                                
                                <td>
                                    <button type='button' onClick={(e: any) => e.stopPropagation()}>
                                        <Image
                                            src={icons.more_actions}
                                            height={20}
                                            width={20}
                                            alt='more-actions'
                                        />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </InfiniteScroll>
        </React.Fragment>
    )
}

export default RolesAndPermissions;
