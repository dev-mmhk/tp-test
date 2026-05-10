"use client";
import React, { useEffect, useState } from "react";
// import images from "@/constants/image";
// import Image from "next/image";
// import ComingSoon from "@/components/Customs/ComingSoon/ComingSoon";
import './LicenseRegions.scss';
import Modal from "@/components/Customs/Modal/Modal";
import Warning from "@/components/Customs/Warning/Warning";
import { useGlobalStore } from "@/stores/useGlobalState";
import LicenseRegionManagement from "@/components/LicenseRegions/LicenseRegionManagement";
import Image from "next/image";
import { generalizeData } from "@/utils/services/generalization/generalizeData";
import icons from "@/constants/icons";
import InfiniteScroll from "@/components/Customs/InfiniteScroll/InfiniteScroll";
import { useLicenseRegionStore } from "@/stores/useLicenseRegionState";
import Dropdown from "@/components/Customs/Dropdown/Dropdown";
import { useAppConfig } from "@/app/context/AppConfigContext";
import axios from "axios";

const LicenseRegions: React.FC<any> = ({license_region_data, error_data}: any) => {
    const { showModal, setShowModal, setAutomaticErrorData, setAutomaticSuccessData, setValidationErrors } = useGlobalStore();
    const [showDropdown, setShowDropdown] = useState<any>(null);
    const [showWarning, setShowWarning] = useState<any>(null);
    const { auth_user } = useAppConfig();
    
    const {
        all_license_regions, setAllLicenseRegions, managing_license_region,
        setManagingLicenseRegion, hasMore, setHasMore, pageNumber, setPageNumber,
    } = useLicenseRegionStore();
    useEffect(() => {
        // console.log({license_region_data});
        
        if (!all_license_regions?.items?.length) {
            setHasMore(true);
            setAllLicenseRegions(license_region_data.items || []);
        }
    }, [license_region_data?.items?.length]);

    const fetchMoreData = async() => {
        try {
            setHasMore(true);
            const maxResultCount = 14;
            const skipCount = (pageNumber - 1) * 14;
            const { data, status } = await axios.get(
                `/api/backend/identity-license-region?skipCount=${skipCount}&maxResultCount=${maxResultCount}`,
            );
            // console.log({ status, skipCount, maxResultCount });
            if (status === 200 && data?.items?.length) {
                setPageNumber(pageNumber + 1);
                setAllLicenseRegions([
                    ...all_license_regions,
                    ...data?.items
                ]);
            } else {
                setHasMore(false);
            }
        } catch (error: any) {
            console.log("Failed to fetch license_region list by scrolling");
            // console.log({ error });
        }
    };

    const handleCreateLicenseRegion = async () => { 
        try {
            const payload: any = managing_license_region;

            const { data, status } = await axios.post(`/api/backend/identity-license-region`, payload);
            // console.log({ status, data });
            if (status === 200 || status === 204) {
                setAllLicenseRegions([
                    data,
                    ...all_license_regions,
                ]);
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: "License region created successfully. Tenants can now use this as license server region.",
                });
                handleCancel();
            }
            
        } catch (err: any) {
            const { data, title, message, status } = err?.response?.data || {};
            const { validationErrors } = data?.error || {};
            if (validationErrors?.length) {
                setValidationErrors(validationErrors);
                return;
            }
            setAutomaticErrorData({
                title: title || "Error!",
                isClose: true,
                message: message || "License Region create failed!",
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
            //         message: message || "License Region create failed!",
            //     });
            // }
        }
    };

    const handleEditLicenseRegion = async() => { 
        try {
            const payload: any = managing_license_region;

            const { data, status } = await axios.put(`/api/backend/identity-license-region`, payload);
            // console.log({ status, data });
            if (status === 200 || status === 204) {
                const updated_all_license_regions = all_license_regions?.map((item: any) => {
                    if (item?.id === managing_license_region?.id) {
                        return {
                            ...item,
                            ...data,
                            ...managing_license_region
                        }
                    }
                    return item;
                });
                // console.log({updated_all_license_regions});
                
                setAllLicenseRegions(updated_all_license_regions);
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: "License region updated successfully. Tenants can now use updated license server region.",
                });
                handleCancel();
            }
            
        } catch (err: any) {
            const { data, title, message, status } = err?.response?.data || {};
            const { validationErrors } = data?.error || {};
            if (validationErrors?.length) {
                setValidationErrors(validationErrors);
                return;
            }
            setAutomaticErrorData({
                title: title || "Error!",
                isClose: true,
                message: message || "License Region create failed!",
            });
            // if (status === 403) {
            //     setAutomaticErrorData({
            //         title: "Access Denied!",
            //         isClose: true,
            //         message: data?.error?.message || "You don't have permission to access this item. Please contact your administrator.",
            //     });
            // } else {
            //     setAutomaticErrorData({
            //         title: title || "Error!",
            //         isClose: true,
            //         message: data?.error?.message || message || "Saving License Region failed!",
            //     });
            // }
        }
    };

    const handleDeleteLicenseRegion = async (licenseRegion: any) => { 
        try {
            const { status } = await axios.delete(`/api/backend/identity-license-region?id=${licenseRegion?.id}`);
            // console.log({ status, data });
            if (status === 200 || status === 204) {
                const updated_all_license_regions = all_license_regions?.filter((item: any) => item?.id !== licenseRegion?.id);
                setAllLicenseRegions(updated_all_license_regions);
                setAutomaticSuccessData({
                    // title: "License Region Deleted!",
                    title: "Success!",
                    isClose: true,
                    message: "License region deleted successfully. Tenants can no longer access this region.",
                });
                setShowWarning(null);
            }
            
        }catch (err: any) {
            const { data, title, message, status } = err?.response?.data || {};
            const { validationErrors } = data?.error || {};
            if (validationErrors?.length) {
                setValidationErrors(validationErrors);
                return;
            }
            setShowWarning(null);
            setAutomaticErrorData({
                title: title || "Error!",
                isClose: true,
                message: message || "License Region create failed!",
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
            //         message: message || "License Region delete failed!",
            //     });
            // }
        }
    };

    const handleWarningDialog = (licenseRegion: any) => {
        // console.log({ data });
        setShowWarning({
            licenseRegion: licenseRegion,
            title: 'Delete License Region',
            isInfoWarning: true,
            message: 'Deleting this license region will prevent tenants from accessing license validation services.',
            left_btn_title: 'Confirm',
        });
    };

    const handleCancel = () => { 
        setShowModal(null);
    };
    
    const handleShowManageLicenseRegionForm = (licenseRegion: any) => {
        setShowDropdown(null);
        if (!generalizeData(auth_user, "tenant_id")) {
            setShowModal("Edit Region");
            setManagingLicenseRegion(licenseRegion);
        }
    };

    const overlay_content = (
        <div className='overlay-license-region-dropdown-container'>
            <div className={`license-region-menu-item`}
                onClick={() => handleShowManageLicenseRegionForm(showDropdown)}
            >
                <Image
                    src={icons?.edit_icon}
                    height={20}
                    width={20}
                    alt={"edit-icon"}
                />
                <p>Edit Region</p>
            </div>
            <div className={`license-region-menu-item`}
                onClick={() => handleWarningDialog(showDropdown)}
            >
                <Image
                    src={icons?.delete_icon_pro}
                    height={20}
                    width={20}
                    alt={"delete-icon"}
                />
                <p>Delete Region</p>
            </div>
        </div>
    );  

    return (
        <React.Fragment>
            <Warning
                title={showWarning?.title || ''}
                message={showWarning?.message || ''}
                left_btn_title={showWarning?.left_btn_title || 'Confirm'}
                right_btn_title='Cancel'
                data={showWarning}
                parentCallback={(data: any) => handleDeleteLicenseRegion(data?.licenseRegion)}
                showWarning={showWarning}
            />

            <Modal
                contentClassName="pad-0"
                open={showModal === "Add Region" || showModal === "Edit Region"}
                title={showModal === "Add Region" ? "Create License Region" : "Update License Region"}
                width={680}
                maxHeight="100vh"
                showCloseIcon={true}
                showHeader={true}
                showFooter={true}
                closeOnOutsideClick={true}
                onClose={() => handleCancel()}
                onCancel={() => handleCancel()}
                onConfirm={() => {
                    if (showModal === "Edit Region") {
                        handleEditLicenseRegion();
                    } else {
                        handleCreateLicenseRegion();
                    }
                }}
                cancelText='Cancel'
                confirmText={showModal === "Edit Region" ? "Update" : "Create"}
            >
                <LicenseRegionManagement isUpdating={showModal === "Edit Region" ? true : false} />
            </Modal>

            <div className="license-regions-container">
                {
                    error_data ? (
                        <div className={'failed-to-load'} style={{ height: 'calc(80vh - 162px)' }}>
                            <h1>Failed to load license_region data</h1>
                        </div>
                    ) : (
                        <InfiniteScroll
                            className="license-regions-table"
                            dataLength={all_license_regions?.length || 0}
                            // dataLength={license_region_data?.totalCount || 0}
                            scrollThreshold={0.9} // 0.9
                            next={() => {
                                // console.log(`prev -> ${all_license_regions?.length}, next -> ${all_license_regions?.length + 10}`);
                                fetchMoreData();
                            }}
                            hasMore={hasMore}
                            // loader={ <div style={{textAlign: 'center'}}>Loading...</div>}
                            // endMessage={<p>No more data</p>}
                        >
                            <table>
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Region Code</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {all_license_regions?.map((item: any, i: any) => {
                                    // {[1,2,3,4,5,6]?.map((item: any, i: any) => {
                                        
                                        return (
                                            <tr key={i}
                                                onClick={() => handleShowManageLicenseRegionForm(item)}
                                            >
                                                <td
                                                    style={{
                                                        pointerEvents: generalizeData(auth_user, "tenant_id") ? 'none' : 'auto',
                                                        cursor: generalizeData(auth_user, "tenant_id") ? 'not-allowed !important' : 'pointer'
                                                    }}
                                                >
                                                    <Image
                                                        src={icons.license_region}
                                                        height={28}
                                                        width={28}
                                                        alt='license_region'
                                                    />
                                                    <p>{generalizeData(item, "name") || "License Region Name"}</p>
                                                    <Image
                                                        className="e-d-img"
                                                        src={item?.isActive ? icons.license_enabled : icons.license_disabled}
                                                        height={8}
                                                        width={8}
                                                        alt='license_e_d'
                                                    />
                                                </td>
                                                <td
                                                    style={{
                                                        pointerEvents: generalizeData(auth_user, "tenant_id") ? 'none' : 'auto',
                                                        cursor: generalizeData(auth_user, "tenant_id") ? 'not-allowed !important' : 'pointer'
                                                    }}
                                                >
                                                    <div>{generalizeData(item, "code") || "License Region Code"}</div>
                                                </td>
                                                <td onClick={(e: any) => e.stopPropagation()}
                                                    style={{
                                                        pointerEvents: generalizeData(auth_user, "tenant_id") ? 'none' : 'auto',
                                                        cursor: generalizeData(auth_user, "tenant_id") ? 'not-allowed !important' : 'pointer'
                                                    }}
                                                >
                                                    <div style={{ height: 'fit-content' }}>
                                                        <button suppressHydrationWarning type='button'
                                                            onClick={() => {
                                                                // if (showDropdown) {
                                                                //     setShowDropdown(null);
                                                                // }
                                                                setShowDropdown(item);
                                                            }}
                                                        >
                                                            <Image
                                                                src={icons.more_actions}
                                                                height={20}
                                                                width={20}
                                                                alt='more-actions'
                                                            />
                                                        </button>
                                                        {
                                                            showDropdown === item ? (
                                                                <Dropdown
                                                                    isFromTable
                                                                    isOpen={showDropdown === item}
                                                                    onToggle={(value) => {
                                                                        // console.log({ value, item, showDropdown });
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
                                                                    overlayClassName="full-td-inner-dropdown"
                                                                    className=''
                                                                    triggerClassName=""
                                                                    overlay={overlay_content}
                                                                    disabled={generalizeData(auth_user, "tenant_id") ? true : false}
                                                                >
                                                                    {""}
                                                                </Dropdown>
                                                            ) : null
                                                        }
                                                    </div>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </InfiniteScroll>
                    )
                }
            </div>
        </React.Fragment>
    )
}

export default LicenseRegions;
