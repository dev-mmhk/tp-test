"use client"
import React, { use, useEffect, useState } from 'react';
import { useGlobalStore } from '@/stores/useGlobalState';
import Modal from '../Customs/Modal/Modal';
import ParsingInstanceForm from './ParsingInstanceForm';
import Image from 'next/image';
import icons from '@/constants/icons';
import { useRouter } from 'next/navigation';
import InfiniteScroll from '@/components/Customs/InfiniteScroll/InfiniteScroll';
// import SkeletonLoader from '../Customs/SkelitonLoader/SkeletonLoader';
import axios from 'axios';
import { useApplicationStore } from '@/stores/useApplicationState';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import { useAppConfig } from '@/app/context/AppConfigContext';
import "./ParsingInstances.scss";
import { useParsingInstanceStore } from '@/stores/useParsingInstanceState';
import { getShortenedTitle } from '@/utils/services/commonServices';
import Warning from '@/components/Customs/Warning/Warning';

const ParsingInstances: React.FC<any> = ({ error_data, parsing_instance_data }: any) => {
    const { auth_user } = useAppConfig();    
    const router = useRouter();
    const [showWarning, setShowWarning] = useState<any>(null);
    const { all_parsing_instances, setAllParsingInstances, pageNumber, setPageNumber, hasMore, setHasMore } = useParsingInstanceStore();
    
    const { showModal, setShowModal, setManualSuccessData, setAutomaticSuccessData, setAutomaticErrorData, validationErrors, setValidationErrors } = useGlobalStore();
    const [parsingInstanceData, setParsingInstanceData] = useState<any>(null);
    // const [select_application_list, setSelectApplicationList] = useState<any>([]);
    // useEffect(() => {
    //     (async () => {
    //         // Your async logic here
    //         try {
    //             if(select_application_list?.length) return;
    //             const { data, status } = await axios.get(
    //                 `/api/backend/identity-application?skipCount=${0}&maxResultCount=${10000}`,
    //             );
    //             // console.log({select_application_list: data});
                
    //             if (status === 200 && data?.items?.length) {
    //                 setSelectApplicationList(data?.items || []);
    //             }
    //         } catch (error: any) {
    //             console.log("select_application_list Failed to fetch license_region list by scrolling");
    //             // console.log({ error });
    //         }
    //     })();
    // }, []);

    const handleCreateParsingInstanceData = async() => {
        try {
            let payload: any = {
                displayName: parsingInstanceData?.displayName || "", // string
                clientId: parsingInstanceData?.clientId || "", // string
                clientSecret: parsingInstanceData?.clientSecret || "", // string
            };
            console.log({parsingInstanceData, payload});
            // return;
            const { data, status } = await axios.post(`/api/backend/identity-parsing-instance`, payload);
            // console.log({ status, data });
            if (status === 200 || status === 204) {
                // Refresh application list
                const updated_parsing_instance_data = [ data, ...all_parsing_instances ];
                setAllParsingInstances(updated_parsing_instance_data);
                handleCancel();
                setTimeout(() => { 
                    setAutomaticSuccessData({
                        title: "Success!",
                        isManual: false,
                        message: "Parsing instance created successfully."
                    });
                }, 300);
            }
        } catch (err: any) {
            // console.log({payloadError: err});
            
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
        }
    };

    const handleSeeParsingInstance = (application: any) => {
        // If it requires I will bring api call for getting config...
        router.push(`/parsing-instances/${generalizeData(application, "id")}`);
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
        if (!all_parsing_instances?.length) {
            setHasMore(true);
            setAllParsingInstances(parsing_instance_data || []);
        }

        return () => {
            setValidationErrors(null);
            setAllParsingInstances([]);
        }
    }, [parsing_instance_data?.length]);

    const fetchMoreData = async() => {
        try {
            setHasMore(true);
            const maxResultCount = 14;
            const skipCount = (pageNumber - 1) * 14;
            const { data, status } = await axios.get(
                `/api/backend/identity-parsing-instance?skipCount=${skipCount}&maxResultCount=${maxResultCount}`,
            );
            // console.log({ status, skipCount, maxResultCount });
            if (status === 200 && data?.items?.length) {
                setPageNumber(pageNumber + 1);
                setAllParsingInstances([
                    ...all_parsing_instances,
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
        setParsingInstanceData(null);
    };

    const handleUpdateNewParsingInstanceData = (key: string, value: any) => {
        const current_parsingInstanceData = parsingInstanceData || {
            displayName: "",
            clientId: "",
            clientSecret: ""
        };
        setParsingInstanceData({
            ...current_parsingInstanceData,
            [key]: value,
        });

        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        
        setValidationErrors(filteredValidationErrors);
    };


    const handleDeleteParsingInstance = async (parsingInstance: any) => { 
        try {
            const { status } = await axios.delete(`/api/backend/identity-parsing-instance/${parsingInstance?.id}`);
            // console.log({ status, data });
            if (status === 200 || status === 204) {
                const updated_all_parsing_instances = all_parsing_instances?.filter((item: any) => item?.id !== parsingInstance?.id);
                setAllParsingInstances(updated_all_parsing_instances);
                setAutomaticSuccessData({
                    // title: "License Region Deleted!",
                    title: "Success!",
                    isClose: true,
                    message: "Parsing instance deleted successfully.",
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
                message: message || "Parsing Instance delete failed!",
            });
        }
    };

    const handleWarningDialog = (data: any) => {
        // console.log({ data });
        setShowWarning({
            data: data,
            title: 'Delete Parsing Instance',
            isInfoWarning: true,
            message: 'Deleting this parsing instance will prevent tenants from accessing the parsing services.',
            left_btn_title: 'Confirm',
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
                parentCallback={(data: any) => handleDeleteParsingInstance(data?.data || null)}
                showWarning={showWarning}
            />
            <Modal
                contentClassName="pad-0"
                open={showModal === "Add Instance"}
                title={`Create Parser Instance`}
                width={680}
                maxHeight="100vh"
                showCloseIcon={true}
                showHeader={true}
                showFooter={true}
                closeOnOutsideClick={true}
                onClose={() => handleCancel()}
                onCancel={() => handleCancel()}
                onConfirm={() => handleCreateParsingInstanceData()}
            >
                <ParsingInstanceForm
                    // select_application_list={select_application_list}
                    parsingInstanceData={parsingInstanceData || { displayName: "", clientId: "", clientSecret: "" }}
                    handleUpdateNewParsingInstanceData={handleUpdateNewParsingInstanceData}
                />
            </Modal>
            <div className="parser-container">
                {
                    error_data ? (
                        <div className={'failed-to-load'} style={{ height: 'calc(80vh - 162px)' }}>
                            <h1>Failed to load parsing instance data</h1>
                        </div>
                    ) : (
                        <InfiniteScroll
                            className="parser-table"
                            dataLength={all_parsing_instances?.length || 0}
                            // dataLength={parsing_instance_data?.totalCount || 0}
                            scrollThreshold={0.9} // 0.9
                            next={() => {
                                // console.log(`prev -> ${all_parsing_instances?.length}, next -> ${all_parsing_instances?.length + 10}`);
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
                                        <th>Plan</th>
                                        <th>Delete</th>
                                    </tr>
                                </thead>
                                <tbody>
                            {/* {[1,2,3,4,5,6, ,3,4,5,6]?.map((item: any, i: any) => ( */}
                                    {all_parsing_instances?.map((item: any, i: any) => (
                                        <tr key={i}
                                            onClick={() => handleSeeParsingInstance(item)}
                                        >
                                            <td>
                                                <Image
                                                    src={icons.parser}
                                                    height={28}
                                                    width={28}
                                                    alt='parser-icon'
                                                />
                                                <p className="big-device" title={generalizeData(item, "displayName") || ""}>
                                                    { getShortenedTitle(generalizeData(item, "displayName") || "") }
                                                </p>

                                                <p className="small-device" title={generalizeData(item, "displayName") || ""}>
                                                    { getShortenedTitle(generalizeData(item, "displayName") || "", 6, 6) }
                                                </p>
                                            </td>
                                            <td><div>{ generalizeData(item, "planName") || "Not Assigned" }</div></td>
                                            <td>
                                                <Image
                                                    src={icons.delete_icon_pro}
                                                    onClick={(e: any) => {
                                                        e.stopPropagation();
                                                        handleWarningDialog(item);
                                                    }}
                                                    height={20}
                                                    width={20}
                                                    alt='more-actions'
                                                />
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

export default ParsingInstances;
