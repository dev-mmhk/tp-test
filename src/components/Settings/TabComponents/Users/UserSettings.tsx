"use client"
import React, { useEffect, useRef, useState } from 'react';
import { useGlobalStore } from '@/stores/useGlobalState';
import Image from 'next/image';
import icons from '@/constants/icons';
import Modal from '@/components/Customs/Modal/Modal';
import InviteUserForm from './InviteUserForm';
import Select from '@/components/Customs/Select/Select';
import Switch from '@/components/Customs/Switch/Switch';
import { getImageByName } from '@/utils/services/image/image-service';
import UserManagement from './UserManagement';
import './UserSettings.scss';
import Warning from '@/components/Customs/Warning/Warning';
import InfiniteScroll from '@/components/Customs/InfiniteScroll/InfiniteScroll';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import {
    // useRoleSettingStore,
    useUserSettingStore
} from '@/stores/useSettingState';
import axios from 'axios';
import { useAppConfig } from '@/app/context/AppConfigContext';
import { getGrantedPolicies } from '@/utils/services/auth/accountService';
import { TrueParserApi } from '@/utils/api-gateway/TrueParserApi';

const UserSettings: React.FC<any> = ({ user_data }: any) => {
    const { app_config_data, auth_user } = useAppConfig();
    const { showModal, setShowModal, setAutomaticSuccessData, setAutomaticErrorData, validationErrors, setValidationErrors, } = useGlobalStore();
    const { user_list, setUserList, invitation_object, setInvitationObject } = useUserSettingStore();
    const [showWarning, setShowWarning] = useState<any>(null);
    const [isUpdated, setIsUpdated] = useState<any>(null);
    const [role_list, setRoleList] = useState<any>(null);
    const hasFetched = useRef(false);

    const handleGetRoleList = async () => {
        try {
        const { data, status } = await axios({
            method: "GET",
            url: `/api/backend/settings/identity-roles?skipCount=0&maxResultCount=100000`,
        });

        if (status === 200) {
            setRoleList(data?.items);
        }
        } catch (err: any) {
        console.log({ err });
        }
    };

    useEffect(() => {
        if (hasFetched.current) return;

        hasFetched.current = true;
        handleGetRoleList();
    }, []);

    // console.log({user_list});
    
    const updateData = async (user?: any, key?: string, value?: any) => {
        try {
            setShowWarning(null);
            const updated_user_data = user_list?.map((u: any) => {
                if (generalizeData(u, 'id') === generalizeData(user, 'id')) {
                    return {
                        ...u,
                        [key || '']: value,
                    }
                }
                return u;
            });
            setUserList(updated_user_data);
        } catch (error: any) {
            console.log("===== Error in Updating State ====");
        }
    };

    const handleUpdate = async (user?: any, key?: string, value?: any) => {
        try {
            const payload: any = {};
            if (key === "isActive") {
                payload[key || ""] = value;
                payload["userName"] = generalizeData(user, "userName");
                payload["email"] = generalizeData(user, "email");
                const { status } = await axios.put(`/api/backend/settings/identity-users/${generalizeData(user, 'id')}`, payload);
                // console.log({ update_user_data: data, status });
                if (status === 200 || status === 204) {
                    setShowWarning(null);
                    setIsUpdated({ user, key, value });
                    updateData(user, key, value);
                    setAutomaticSuccessData({
                        title: "Success!",
                        isClose: true,
                        message: `User has been ${value ? "enabled" : "disabled"} successfully.`
                    });
                }
            } else if (key === "roleNames") {
                payload[key || ""] = [value];
                
                const { status } = await axios.put(`/api/backend/settings/identity-users/${generalizeData(user, 'id')}`, payload);
                // console.log({data, status});
                if (status === 200 || status === 204) {
                    updateData(user, key, [value]);
                    setIsUpdated({ user, key, value: [value] });
                    setAutomaticSuccessData({
                        title: "Success!",
                        isClose: true,
                        message: "User role updated successfully!",
                    });
                }
            }
            
        } catch (error: any) {
            const { title, message, status } = error?.response?.data || {};
            setShowWarning(null);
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
                //         message: "You don't have permission to access this item. Please contact your administrator.",
                //     });
                // } else {
                //     setAutomaticErrorData({
                //         title: title || "Error!",
                //         isClose: true,
                //         message: message || "Updating user failed!",
                //     });
                // }
            }, 500);
        }
    };
    
    const handleDelete = async (user?: any) => {
        try {
            const { data, status } = await axios.delete(`/api/backend/settings/identity-users/${generalizeData(user, 'id')}`);
            // console.log({ update_user_data: data, status });
            if(status === 200 || status === 204){
                const updated_user_data = user_list?.filter((u: any) => generalizeData(u, 'id') !== generalizeData(user, 'id'));
                setUserList(updated_user_data);
                setShowWarning(null);
                setShowModal(null);
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: `${ generalizeData(user, "userName") || "User"} has been deleted successfully.`,
                });
            } else {
                setAutomaticErrorData({
                    title: data?.title || "Error!",
                    isClose: true,
                    message: data?.message || "Failed to delete user.",
                });
            }
        } catch (error: any) {
            const { title, message, status } = error?.response?.data || {};
            setShowWarning(null);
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
                //         message: message || "Deleting user failed!",
                //     });
                // }
            }, 500);
        }
    };

    const handleInviteUser = async() => {
        try {
            const payload: any = {
                email: invitation_object?.email,
                roleName: invitation_object?.roleName,
                message: invitation_object?.message
            };

            const { status } = await axios.post(`/api/backend/settings/identity-users`, payload);
            // console.log({data, status});
            if (status === 200 || status === 204) {
                setShowModal(null);
                setInvitationObject({ email: "", message: "", roleName: "" });
                // const updated_user_list = [data, ...user_list];
                // setUserList(updated_user_list);
                setShowWarning(null);
                setTimeout(() => { 
                    setAutomaticSuccessData({
                        title: "Success!",
                        isClose: true,
                        message: "Invitation sent successfully. The link will be valid for next 72 hours. ",
                    });
                }, 500);
            }
            
        } catch (err: any) {
            const { data, title, message, status } = err?.response?.data || {};
            // console.log({response: data});
            
            const { validationErrors } = data?.error || {};
            if (validationErrors?.length) {
                setValidationErrors(validationErrors);
                return;
            }
            setShowWarning(null);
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
                //         message: message || "Invitation user failed!",
                //     });
                // }
            }, 500);
        }
    };

    const handleResendInviteUser = async(data: any) => {
        try {
            const { user } = data || {};
            const payload: any = {};
            const { data: updated_user, status } = await axios.post(`/api/backend/settings/identity-users/${generalizeData(user, 'invitationId')}`, payload);
            // console.log({updated_user, status});
            if (status === 200 || status === 204) {
                setShowWarning(null);
                setTimeout(() => { 
                    setAutomaticSuccessData({
                        title: "Success!",
                        isClose: true,
                        message: `Invitation resent successfully. The link will be valid for next 72 hours. `,
                    });
                }, 500);
            }
            
        } catch (error: any) {
            const { title, message, status } = error?.response?.data || {};
            setShowWarning(null);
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
                //         message: message || "Resend invitation failed!",
                //     });
                // }
            }, 500);
        }
    };
    
    const [pageNumber, setPageNumber] = useState<number>(2);
    const [hasMore, setHasMore] = useState<boolean>(true);
    useEffect(() => {
        // console.log({user_data: user_data, user_list, role_list});
        if(!user_list?.length && user_data?.items?.length){
            setUserList(user_data?.items || []);
        }
        if (user_data?.totalCount === user_list?.length) {
            setHasMore(false);
        }
    }, [user_data?.items?.length]);
    
    const fetchMoreData = async() => {
        try {
            setHasMore(true);
            const maxResultCount = 14;
            const skipCount = (pageNumber - 1) * 14;
            const { data, status } = await axios.get(
                `/api/backend/settings/identity-users?skipCount=${skipCount}&maxResultCount=${maxResultCount}`,
            );
            // console.log({ status, skipCount, maxResultCount });
            if (status === 200 && data?.items?.length) {
                setPageNumber(pageNumber + 1);
                setUserList([
                    ...user_list,
                    ...data?.items
                ]);
            } else {
                setHasMore(false);
            }
        } catch (error: any) {
            console.log("Failed to fetch user list item");
        }
    };

    const requestForDeleting = (user: any) => {
        setShowWarning({
            user: user,
            title: 'Delete User',
            isInfoWarning: true,
            message: 'Click confirm to delete user, or cancel if you accidentally arrived here.',
            left_btn_title: 'Confirm',
        });
    }
    
    const handleWarningDialog = (data: any) => {
        // console.log({ data });
        if (showWarning?.title === 'Delete User') {
            handleDelete(data?.user);
        } else if (showWarning?.title === 'Disable User' || showWarning?.title === 'Enable User') {
            handleUpdate(data?.user, 'isActive', data?.value);
        } else if (showWarning?.title === 'Resend Invitation') {
            // setShowWarning(null);
            // setShowModal(null);
            handleResendInviteUser(data);
        }
    };

    const requestForSwitching = (user: any, value: any) => {
        setShowWarning({
            user: user,
            key: 'isActive',
            value: value,
            isInfoWarning: true,
            title: user?.isActive ? 'Disable User' : 'Enable User',
            message: user?.isActive ? 'This action will deactivate the user account. You can re-enable it at any time.'
                : 'This action will activate the user account. You can disable it at any time.',
            left_btn_title: 'Confirm',
        });
    };

    const handleParentCallbackForMobile = (data: any) => { 
        // console.log({ data });
        if (data?.key === "On deleting") {
            requestForDeleting(data?.user);
            // const hasPermission = getGrantedPolicies(app_config_data, "AbpIdentity.Users.Delete");
            // // console.log({ data, hasPermission });
            // if (hasPermission) {
            //     requestForDeleting(data?.user);
            // } else {
            //     setAutomaticErrorData({
            //         title: "Access Denied!",
            //         isClose: true,
            //         message: "You don't have permission to access this item. Please contact your administrator.",
            //     });
            // }
        } else {
            // const hasPermission = getGrantedPolicies(app_config_data, "AbpIdentity.Users.Update");
            // if (!hasPermission) {
            //     setAutomaticErrorData({
            //         title: "Access Denied!",
            //         isClose: true,
            //         message: "You don't have permission to access this item. Please contact your administrator.",
            //     });
            //     return;
            // }
            if (data?.key === "isActive") {
                requestForSwitching(data?.user, data?.value);
            } else if (data?.key === "roleNames") {
                handleUpdate(data?.user, 'roleNames', data?.value);
            } else if (data?.key === "Resend Invitation") {
                setShowWarning({
                    user: data?.user,
                    title: 'Resend Invitation',
                    isInfoWarning: true,
                    message: 'Click confirm to resend invitation, or cancel if you accidentally arrived here.',
                    left_btn_title: 'Confirm',
                });
            }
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

            <Modal
                open={showModal === "Invite User"}
                title="Invite User"
                width={680}
                maxHeight="100vh"
                showCloseIcon={true}
                showHeader={true}
                showFooter={true}
                closeOnOutsideClick={true}
                onClose={() => setShowModal(null)}
                onCancel={() => setShowModal(null)}
                onConfirm={() => handleInviteUser()}
                confirmText="Invite"
            >
                <InviteUserForm role_list={role_list} />
            </Modal>
            
            {/* Mobile Design */}
            <Modal
                open={showModal?.title === "Update User"}
                title={<span style={{textTransform: 'capitalize'}}>{generalizeData(showModal?.user, 'userName') || 'Update User'}</span>}
                width={680}
                maxHeight="100vh"
                showCloseIcon={true}
                showHeader={true}
                showFooter={false}
                closeOnOutsideClick={true}
                onClose={() => setShowModal(null)}
                onCancel={() => setShowModal(null)}
                // onConfirm={() => console.log("Update User")}
                // confirmText="Update"
            >
                <UserManagement
                    role_list={role_list}
                    user={showModal?.user}
                    isUpdated={isUpdated}
                    setIsUpdated={setIsUpdated}
                    auth_user={auth_user}
                    app_config_data={app_config_data}
                    // setShowWarning={setShowWarning}
                    handleParentCallback={(data: any) => handleParentCallbackForMobile(data)}
                />
            </Modal>

            <InfiniteScroll className="user-settings-table"
                dataLength={user_list?.length || 0}
                scrollThreshold={0.9} // 0.9
                next={() => {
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
                            <th>Role</th>
                            <th>Action</th>
                            <th>Delete</th>
                        </tr>
                    </thead>
                    <tbody>
                        {user_list?.map((user: any, i: any) => {
                            return (
                                <tr key={i}
                                    onClick={(e: any) => {
                                        // 1. Do nothing on desktop
                                        if (window.innerWidth > 768) return;
                                        
                                        // 2. Prevent triggering when clicking on the switch
                                        if ((e.target as HTMLElement).closest(".switch")) return;
                                        
                                        // // 3. Mobile row click action...Click when max-width: 768px
                                        // const hasPermission = getGrantedPolicies(app_config_data, "AbpIdentity.Users.Update");
                                        // if (!hasPermission) {
                                        //     setAutomaticErrorData({
                                        //         title: "Access Denied!",
                                        //         isClose: true,
                                        //         message: "You don't have permission to access this item. Please contact your administrator.",
                                        //     });
                                        //     return;
                                        // }
                                        setShowModal({ user, title: "Update User" });
                                    }}
                                >
                                    <td>
                                        <Image
                                            src={getImageByName(`${generalizeData(user, 'userName') || 'User'}`)}
                                            height={40} width={40}
                                            alt='User Avatar'
                                        />
                                        <p style={{ textTransform: 'capitalize' }}>
                                            {generalizeData(user, 'userName') || 'User'}
                                            {
                                                user?.invitationStatusText
                                                && user?.invitationStatusText?.toLowerCase() !== "accepted"
                                                && user?.invitationStatusText?.toLowerCase() !== "confirmed" ? (
                                                    <span style={{ marginLeft: 20, borderRadius: '4px', background: "#F4FF52", color: "#10303F", fontSize: "14px", padding: "2px 6px" }}>{user?.invitationStatusText}</span>
                                                ) : null
                                            }
                                        </p>
                                    </td>
                                    <td>
                                        {
                                            auth_user?.sub === user?.id || !getGrantedPolicies(app_config_data, "AbpIdentity.Users.Update.ManageRoles") ? (
                                                <Select
                                                    className='select-input'
                                                    items={[]}
                                                    maxHeight={300}
                                                    readOnly={true}
                                                >
                                                    <p style={{width: '100%', textAlign: 'left', textTransform: 'capitalize'}}>{user?.roleNames[0] || "Role"}</p>
                                                </Select>
                                            ) : (
                                                <Select
                                                    className='select-input'
                                                    // items={[
                                                    //     {key: "SuperAdmin", value: "Super Admin", label: "Super Admin"},
                                                    //     {key: "Admin", value: "Admin", label: "Admin"},
                                                    //     {key: "Editor", value: "Editor", label: "Editor"},
                                                    //     {key: "Member", value: "Member", label: "Member"},
                                                    // ]}
                                                    items={role_list?.map((role: any) => ({
                                                        key: role?.name,
                                                        value: role?.name,
                                                        label: role?.name,
                                                    }))}
                                                    value={user?.roleNames?.[0] ?? null}
                                                    onChange={(value: any) => {
                                                        // console.log({ user_role: value });
                                                        if (user?.roleNames?.[0] === value) return;
                                                        // const hasPermission = getGrantedPolicies(app_config_data, "AbpIdentity.Users.Update.ManageRoles");
                                                        // if (!hasPermission) {
                                                        //     setAutomaticErrorData({
                                                        //         title: "Access Denied!",
                                                        //         isClose: true,
                                                        //         message: "You don't have permission to access this item. Please contact your administrator.",
                                                        //     });
                                                        //     return;
                                                        // }
                                                        handleUpdate(user, 'roleNames', value);
                                                    }}
                                                    showSearch={false}
                                                    maxHeight={300}
                                                >
                                                    <p style={{ textTransform: 'capitalize' }}>{user?.roleNames?.length ? user?.roleNames[0] : "Select Role"}</p>
                                                    <Image
                                                        src={icons.drop_down_arrow}
                                                        width={16} height={12}
                                                        alt='dropdown-arrow'
                                                    />
                                                </Select>
                                            )
                                        }
                                    </td>
                                    <td>
                                        {
                                            user?.invitationStatusText
                                            && user?.invitationStatusText?.toLowerCase() !== "accepted"
                                            && user?.invitationStatusText?.toLowerCase() !== "confirmed" ? (
                                                <div className={`switch-action`}>
                                                    {/* Pending = 0, Accepted = 1, Expired = 2, Cancelled = 3, Failed = 4 */}
                                                    {/* <p>{user?.invitationStatusText || "Unknown"}</p> */}
                                                    {
                                                        user?.invitationStatusText?.toLowerCase() === "accepted" ? null : (
                                                            <Image
                                                                onClick={(e: any) => {
                                                                    e.stopPropagation();
                                                                    setShowWarning({
                                                                        user: user,
                                                                        title: 'Resend Invitation',
                                                                        isInfoWarning: true,
                                                                        message: 'Click confirm to resend invitation, or cancel if you accidentally arrived here.',
                                                                        left_btn_title: 'Confirm',
                                                                    });
                                                                    // const hasPermission = getGrantedPolicies(app_config_data, "AbpIdentity.Users.Update");
                                                                    // if (hasPermission) {
                                                                    //     setShowWarning({
                                                                    //         user: user,
                                                                    //         title: 'Resend Invitation',
                                                                    //         isInfoWarning: true,
                                                                    //         message: 'Click confirm to resend invitation, or cancel if you accidentally arrived here.',
                                                                    //         left_btn_title: 'Confirm',
                                                                    //     });
                                                                    // } else {
                                                                    //     setAutomaticErrorData({
                                                                    //         title: "Access Denied!",
                                                                    //         isClose: true,
                                                                    //         message: "You don't have permission to access this item. Please contact your administrator.",
                                                                    //     });
                                                                    // }
                                                                }}
                                                                src={icons.arrow_rotate_right}
                                                                height={16}
                                                                width={16}
                                                                alt='arrow-rotate'
                                                            />
                                                        )
                                                    }
                                                </div>
                                            ) : (
                                                <Switch
                                                    className="switch"
                                                        style={{
                                                            cursor: auth_user?.sub === user?.id
                                                                ? "not-allowed"
                                                                : 'pointer'
                                                        }}
                                                    value={user?.isActive ? true : false}
                                                    onChange={(value: any) => {
                                                        if (auth_user?.sub === user?.id) {
                                                            setAutomaticErrorData({
                                                                title: "Action Not Allowed!",
                                                                isClose: true,
                                                                message: "You cannot disable your own account.",
                                                            });
                                                            return;
                                                        }
                                                        requestForSwitching(user, value);
                                                        // const hasPermission = getGrantedPolicies(app_config_data, "AbpIdentity.Users.Update");
                                                        // if (!hasPermission){
                                                        //     setAutomaticErrorData({
                                                        //         title: "Access Denied!",
                                                        //         isClose: true,
                                                        //         message: "You don't have permission to access this item. Please contact your administrator.",
                                                        //     });
                                                        //     return;
                                                        // }
                                                        // requestForSwitching(user, value);
                                                    }}
                                                    height={14} width={24}
                                                />
                                            )
                                        }
                                    </td>
                                    <td>
                                        <Image
                                            src={icons.delete_icon}
                                            title={auth_user?.sub === user?.id ? "You cannot delete your own account" : "Delete User"}
                                            style={{
                                                cursor: auth_user?.sub === user?.id
                                                    ? "not-allowed"
                                                    : 'pointer'
                                            }}
                                            onClick={(e: any) => {
                                                if (auth_user?.sub === user?.id) {
                                                    return;
                                                }
                                                e.stopPropagation();
                                                // const hasPermission = getGrantedPolicies(app_config_data, "AbpIdentity.Users.Delete");
                                                // if (!hasPermission){
                                                //     setAutomaticErrorData({
                                                //         title: "Access Denied!",
                                                //         isClose: true,
                                                //         message: "You don't have permission to access this item. Please contact your administrator.",
                                                //     });
                                                //     return;
                                                // }
                                                requestForDeleting(user);
                                            }}
                                            height={20}
                                            width={20}
                                            alt='delete'
                                        />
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

export default UserSettings;

