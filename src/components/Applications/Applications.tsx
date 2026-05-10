"use client"
import React, { use, useEffect, useState } from 'react';
import { useGlobalStore } from '@/stores/useGlobalState';
import Modal from '../Customs/Modal/Modal';
import "./Applications.scss";
import ApplicationForm from './ApplicationForm';
import Image from 'next/image';
import icons from '@/constants/icons';
import { useRouter } from 'next/navigation';
import InfiniteScroll from '@/components/Customs/InfiniteScroll/InfiniteScroll';
// import SkeletonLoader from '../Customs/SkelitonLoader/SkeletonLoader';
import axios from 'axios';
import { useApplicationStore } from '@/stores/useApplicationState';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import { useAppConfig } from '@/app/context/AppConfigContext';

const Applications: React.FC<any> = ({ error_data, app_data }: any) => {
    const { auth_user } = useAppConfig();    
    const router = useRouter();
    const { all_applications, setAllApplications, pageNumber, setPageNumber, hasMore, setHasMore } = useApplicationStore();
    const { showModal, setShowModal, setManualSuccessData, setAutomaticErrorData, validationErrors, setValidationErrors } = useGlobalStore();
    const [application_data, setApplicationData] = useState<any>(null);
    const [select_tag_list, setSelectedTag] = useState<any>([]);
    useEffect(() => {
        (async () => {
            // Your async logic here
            try {
                if(select_tag_list?.length) return;
                const { data, status } = await axios.get(
                    `/api/backend/identity-license-region?skipCount=${0}&maxResultCount=${1000}`,
                );
                if (status === 200 && data?.items?.length) {
                    setSelectedTag(data?.items || []);
                }
            } catch (error: any) {
                console.log("Failed to fetch license_region list by scrolling");
                // console.log({ error });
            }
        })();
    }, []);

    const handleCreateApplication = async() => {
        try {
            let payload: any = {
                displayName: application_data?.displayName || "", // string
            };
            
            if (generalizeData(auth_user, "tenant_id")) {
                payload = {
                    ...payload,
                    isEnabled: application_data?.hasOwnProperty("isEnabled") ? application_data?.isEnabled : true, // boolean
                    allowedDomain1: application_data?.allowedDomain1 || "", // string
                    allowedDomain2: application_data?.allowedDomain2 || "", // string
                    allowedDomain3: application_data?.allowedDomain3 || "", // string
                }
                if(application_data?.regionCode){
                    payload.regionCode = application_data?.regionCode || ""; // string
                }
            } else { 
                payload["applicationType"] = application_data?.applicationType || 0;
                if (application_data?.applicationType === 1) {
                    delete payload.redirectUri;
                    delete payload.postLogoutRedirectUri;
                } else {
                    payload["redirectUri"] = application_data?.redirectUri || "";
                    payload["postLogoutRedirectUri"] = application_data?.postLogoutRedirectUri || "";
                }
            }

            // console.log({application_data, payload});
            
            const { data, status } = await axios.post(`/api/backend/identity-application`, payload);
            // console.log({ status, data });
            if (status === 200 || status === 204) {
                // Refresh application list
                const updated_app_data = [ data, ...all_applications ];
                setAllApplications(updated_app_data);
                handleCancel();
                setTimeout(() => { 
                    setManualSuccessData({
                        title: "Success!",
                        isManual: true,
                        message: "Application created successfully. Please copy the client secret and store it safely.",
                        data: data?.clientSecret || ""
                    });
                }, 300);
            }
        } catch (err: any) {
            console.log({payloadError: err});
            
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
            //         message: message || "Create application failed!",
            //     });
            // }
        }
    };

    const handleSeeApplication = (application: any) => {
        // If it requires I will bring api call for getting config...
        router.push(`/applications/${generalizeData(application, "id")}`);
        // const key_values = ["ControlPlane.ApplicationManagement.Edit"];
        // const grantedPolicies: any | undefined = app_config_data?.auth?.grantedPolicies;
        // const hasPermission: boolean = key_values.some(
        //     (key: string) => grantedPolicies?.[key] === true
        // );
        // if (hasPermission) {
        //     router.push(`/applications/${generalizeData(application, "id")}`);
        // } else {
        //     setAutomaticErrorData({
        //         title: "Access Denied!",
        //         isClose: true,
        //         message: "You don't have permission to access this item. Please contact your administrator.",
        //     });
        // }
    };

    useEffect(() => {
        if (!all_applications?.length) {
            setHasMore(true);
            setAllApplications(app_data?.items || []);
        }

        return () => {
            setValidationErrors(null);
        }
    }, [app_data?.items?.length]);

    const fetchMoreData = async() => {
        try {
            setHasMore(true);
            const maxResultCount = 14;
            const skipCount = (pageNumber - 1) * 14;
            const { data, status } = await axios.get(
                `/api/backend/identity-application?skipCount=${skipCount}&maxResultCount=${maxResultCount}`,
            );
            // console.log({ status, skipCount, maxResultCount });
            if (status === 200 && data?.items?.length) {
                setPageNumber(pageNumber + 1);
                setAllApplications([
                    ...all_applications,
                    ...data?.items
                ]);
            } else {
                setHasMore(false);
            }
        } catch (error: any) {
            console.log("Failed to fetch application list by scrolling");
            // console.log({ error });
        }
    };

    const handleCancel = () => {
        setShowModal(null);
        setApplicationData(null);
    };

    const handleUpdateNewApplicationData = (key: string, value: any) => {
        const current_application_data = application_data || {
            name: "",
            isEnabled: true,
            allowedDomain1: "",
            allowedDomain2: "",
            allowedDomain3: "",
        };
        setApplicationData({
            ...current_application_data,
            [key]: value,
        });

        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        
        setValidationErrors(filteredValidationErrors);
    };

    return (
        <React.Fragment>
            <Modal
                contentClassName="pad-0"
                open={showModal === "Create Application"}
                title={`Create ${generalizeData(auth_user, "tenant_id") ? "Tenant" : "Host"} Application`}
                width={680}
                maxHeight="100vh"
                showCloseIcon={true}
                showHeader={true}
                showFooter={true}
                closeOnOutsideClick={true}
                onClose={() => handleCancel()}
                onCancel={() => handleCancel()}
                onConfirm={() => handleCreateApplication()}
            >
                <ApplicationForm
                    select_tag_list={select_tag_list}
                    application_data={application_data || { name: "", regionCode: "", applicationType: "", isEnabled: true, allowedDomain1: "", allowedDomain2: "", allowedDomain3: "" }}
                    handleUpdateNewApplicationData={handleUpdateNewApplicationData}
                />
            </Modal>
            <div className="application-container">
                {
                    error_data ? (
                        <div className={'failed-to-load'} style={{ height: 'calc(80vh - 162px)' }}>
                            <h1>Failed to load application data</h1>
                        </div>
                    ) : (
                        <InfiniteScroll
                            className="application-table"
                            dataLength={all_applications?.length || 0}
                            // dataLength={app_data?.totalCount || 0}
                            scrollThreshold={0.9} // 0.9
                            next={() => {
                                // console.log(`prev -> ${all_applications?.length}, next -> ${all_applications?.length + 10}`);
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
                                        <th>Client ID</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                            {/* {[1,2,3,4,5,6, ,3,4,5,6]?.map((item: any, i: any) => ( */}
                                    {all_applications?.map((item: any, i: any) => (
                                        <tr key={i}
                                            onClick={() => handleSeeApplication(item)}
                                        >
                                            <td>
                                                <Image
                                                    src={icons.application}
                                                    height={28}
                                                    width={28}
                                                    alt='application'
                                                />
                                                <p>{ generalizeData(item, "displayName") }</p>
                                            </td>
                                            <td><div>{ generalizeData(item, "clientId") }</div></td>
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
                    )
                }
            </div>
        </React.Fragment>
    )
}

export default Applications;
