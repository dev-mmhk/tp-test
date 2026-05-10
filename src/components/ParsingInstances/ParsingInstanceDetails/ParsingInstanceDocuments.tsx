"use client"
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useGlobalStore } from '@/stores/useGlobalState';
import Image from 'next/image';
import icons from '@/constants/icons';
import { useRouter } from 'next/navigation';
import InfiniteScroll from '@/components/Customs/InfiniteScroll/InfiniteScroll';
// import SkeletonLoader from '../Customs/SkelitonLoader/SkeletonLoader';
import axios from 'axios';
import { generalizeData, getExtension, getFileNameWithoutExtension } from '@/utils/services/generalization/generalizeData';
import { useAppConfig } from '@/app/context/AppConfigContext';
import "./ParsingInstanceDocuments.scss";
import { useParsingInstanceStore } from '@/stores/useParsingInstanceState';
import { downloadJSON } from '@/utils/services/commonServices';
import Modal from '@/components/Customs/Modal/Modal';
import Uploader from './Uploader/Uploader';

const ParsingInstanceDocuments: React.FC<any> = ({ error_data, filtered_parsing_document_ids, parser_documents, parsing_instance_data }: any) => {
    // const { auth_user } = useAppConfig();
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    // const router = useRouter();
    const [isUploading, setIsUploading] = useState<any>(false);
    const { pending_metadata, setPendingMetadata, all_parsing_instance_documents, setAllParsingInstanceDocuments, pageNumber, setPageNumber, hasMore, setHasMore } = useParsingInstanceStore();
    const { showModal, setShowModal, setManualSuccessData, setAutomaticErrorData, validationErrors, setValidationErrors } = useGlobalStore();
    const pollParsingDocuments = async (parsing_instance_updated_document_data: any) => { 
        try {
            const filtered_parsing_document_ids = parsing_instance_updated_document_data?.filter((doc: any) => {
                const status = doc?.status?.toLowerCase();
                return (
                    status !== "expired" &&
                    status !== "completed" &&
                    status !== "failed"
                );
            }).map((doc: any) => doc?.documentId) || [];

            // console.log({ filtered_parsing_document_ids });

            // ✅ If no more documents → STOP polling
            if (!filtered_parsing_document_ids.length) {
                console.log("وقف polling — no pending documents");
                return;
            }
            if(!filtered_parsing_document_ids?.length) return;
            // const { status: poll_update_status } =
            await axios.post(
                `/api/backend/identity-parsing-instance/${parsing_instance_data?.id}/poll-update`,
                { documentIds: filtered_parsing_document_ids },
            );
            
            // if (poll_update_status === 200) {
            //     // console.log({poll_update_data});
            //     setTimeout(async () => {
            //         const { data: parsing_instance_updated_document_data, status: parsing_instance_updated_document_status } = await axios.get(
            //             `/api/backend/identity-parsing-instance/${parsing_instance_data?.id}/documents`,
            //         );
            //         // const parsing_document_ids = parser_documents?.filter((doc: any) => (doc?.status?.toLowerCase() !== "expired" && doc?.status?.toLowerCase() !== "completed" && doc?.status?.toLowerCase() !== "failed"))?.map((doc: any) => doc?.documentId);
            //         if(parsing_instance_updated_document_status === 200) {
            //             // console.log({ parsing_instance_updated_document_data });
            //             setAllParsingInstanceDocuments(parsing_instance_updated_document_data || all_parsing_instance_documents);
            //         }
            //     }, 10000);
            // }
        } catch (error: any) {
            console.log("Failed to fetch parser documents");
            // console.log({ error });
        }
    };

    useEffect(() => {
        // polling method
        (async () => {
            // Your async logic here
            if (!all_parsing_instance_documents?.length) {
                // setHasMore(true);
                setAllParsingInstanceDocuments(parser_documents || []);
                await pollParsingDocuments(parser_documents);
            }
        })();

        return () => {
            showModal && setShowModal(null);
            setValidationErrors(null);
            setAllParsingInstanceDocuments([]);
        }

    }, [parser_documents?.length]);

    
    // Polling is a method where you put a timer and every 5 seconds Next.js will call the
    const fetchDocuments = useCallback(async () => {
        try {
            const {
                data: parsing_instance_updated_document_data,
                status: parsing_instance_updated_document_status,
            } = await axios.get(`/api/backend/identity-parsing-instance/${parsing_instance_data?.id}/documents`);

            if (parsing_instance_updated_document_status === 200) {
                const parsing_document_ids = parsing_instance_updated_document_data ?.filter((doc: any) => {
                    const status = doc?.status?.toLowerCase();
                    return (status !== "expired" && status !== "completed" && status !== "failed" );
                }).map((doc: any) => doc?.documentId) || [];

                // console.log({ parsing_document_ids });
                // ✅ Stop polling if nothing pending
                setAllParsingInstanceDocuments(parsing_instance_updated_document_data);
                
                if (!parsing_document_ids?.length) {
                    console.log("وقف polling — no pending documents");
                    // This block should be commented after working done
                    // if (intervalRef.current) {
                    //     clearInterval(intervalRef?.current);
                    //     intervalRef.current = null;
                    // }
                    return;
                }

                // ✅ Continue polling
                await pollParsingDocuments(parsing_instance_updated_document_data);
            }
        } catch (error) {
            console.log("Failed to fetch documents:", error);
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        }
    }, [parsing_instance_data?.id]); // ✅ dependency

        
    // ------------------ USE EFFECT ------------------
    useEffect(() => {
        if (!all_parsing_instance_documents?.length) return;

        // ✅ Run immediately
        // fetchDocuments();

        // ✅ Start polling
        intervalRef.current = setInterval(fetchDocuments, 12000);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
            setValidationErrors(null);
        };
    }, [all_parsing_instance_documents?.length, fetchDocuments]);

    const handleCancel = () => {
        setIsUploading(false);
        setShowModal(null);
        setIsFileDialogOpen(false);
    };


    // Windows event cancel
    const [isFileDialogOpen, setIsFileDialogOpen] = useState(false);

    const handleWindowFocus = () => {
        if (isFileDialogOpen) {
            setIsFileDialogOpen(false);

            const files = fileInputRef.current?.files;
            if (!files || files?.length === 0) {
                // console.log("User cancelled file selection");
                // handle cancel here
                handleCancel();
            }
        }
    };

    const handleShowNotification = (fileData: any) => {
        // I will write code for saving uploaded file, for now I am just closing modal and showing success message
        setShowModal(null);
        setManualSuccessData({
            title: "File Uploaded Successfully!",
            message: "Your file has been uploaded and is being processed. You can check the status in the documents list.",
            isClose: true,
        });
    };

    useEffect(() => {
        window.addEventListener("focus", handleWindowFocus);

        return () => {
            window.removeEventListener("focus", handleWindowFocus);
        };
    }, [isFileDialogOpen]);


    const handleUploadFileToServer = async (file: any, modalData?: any) => { 
        try {
            const formData = new FormData();
            formData.append("file", file);

            // if(all_parsing_instance_documents?.length) return;
            const queryString = modalData ? `?mode_key=${modalData?.mode_key || ""}&mode_value=${modalData?.mode_value || ""}` : "";
            if (modalData && (!modalData?.mode_value || !modalData?.mode_key)) {
                setAutomaticErrorData({
                    title: "Error!",
                    message: "Please select a option for your file to be uploaded successfully.",
                    isClose: true,
                });
                return;
            }
            setIsUploading(true);
            const { data, status } = await axios.post(
                `/api/backend/identity-parsing-instance/${parsing_instance_data?.id}/credential${queryString}`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }  
                }
            );
            // console.log({ status, data });
            if (status === 200 && data) {
                setAllParsingInstanceDocuments([
                    data,
                    ...all_parsing_instance_documents
                ]);
                handleShowNotification(data);
                handleCancel();
                // setTimeout(async () => { 
                //     await fetchDocuments();
                // }, 5000);
            }

            localStorage.removeItem("pending_metadata_parsing_instance_document");
        } catch (err: any) {
            const { title, message, status, data } = err?.response?.data || {};

            // console.log({ pending_metadata_parsing_instance_document: data});
            
            if (data) {
                localStorage.setItem("pending_metadata_parsing_instance_document", JSON.stringify(data));
            }
            // setShowModal(null);
            // handleCancel();
            setAutomaticErrorData({
                title: title || "File Upload Failed!",
                isClose: true,
                message: message || "There was an error uploading your file. Please try again.",
            });
        }
    };

    const handleUploadFile = () => {
        if (fileInputRef.current) {
            fileInputRef.current.value = ""; // reset here
        }
        setIsFileDialogOpen(true);
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        try {
            const file: any = e.target.files?.[0];
            if (!file) return;
            // 🔥 Reset input so same file can be selected again
            e.target.value = "";
            // validation for file type and size can be added here
            // less than or equal to 25mb of any type of file is allowed
            const file_size_25mb = 25 * 1024 * 1024; // 25MB in bytes
            if (file.size > file_size_25mb) {
                setAutomaticErrorData({
                    title: "File Size Exceeded!",
                    message: "The selected file exceeds the maximum allowed size of 25MB. Please choose a smaller file.",
                    isClose: true,
                });
                return;
            }
            const fileType = file.type;
            // extracting main type from file type (e.g., "image" from "image/png")
            const mainFileType = fileType.split("/")[1] || getExtension(file?.name);
            const allowedMainTypes = [
                "zip", "x-zip-compressed",
                "csv",
                "pdf",
                "parquet",
                "sql"
            ];
            // CSV, zip, PDF, Parquet and any other file type is allowed
            // const flag = allowedMainTypes.some((type) => type.toLowerCase() === mainFileType?.toLowerCase());
            const isSpecialFileType = allowedMainTypes.includes(mainFileType?.toLowerCase());
            console.log({mainFileType, file, isSpecialFileType});
            // return;
            if (isSpecialFileType) {
                const modal_object: any = {
                    title: "Upload Document",
                    file: file,
                };
                if (mainFileType.toLowerCase() === "csv") {
                    modal_object["mode_key"] = "csvRoute";
                    modal_object["description_title"] = "Choose your parsing option";
                    modal_object["mode_description"] = "Choose spatial if your CSV is geo-spatial data, choose table if its a tabular or non geo-spatial data.";
                    modal_object["heading"] = `Upload CSV`;
                    modal_object["modes_array"] = [{key:"Tabular", value: "Tabular"}, {key: "Geo-Spatial", value: "Spatial"}];
                    modal_object["mode_value"] = "";
                } else if (mainFileType.toLowerCase() === "pdf") {
                    modal_object["mode_key"] = "pdfMode";
                    modal_object["mode_description"] = "Single column and multi column parsing happens locally with inhouse parser and advanced and ocr use external LLM models for parsing.";
                    modal_object["description_title"] = "Choose your parsing option";
                    modal_object["heading"] = `Upload PDF`;
                    modal_object["modes_array"] = [
                        { key: "Single Column", value: "SingleColumn" },
                        { key: "Multi Column", value: "MultiColumn" },
                        { key: "Advanced", value: "Advanced" },
                        { key: "OCR", value: "Ocr" }
                    ];
                    modal_object["mode_value"] = "";
                } else if (mainFileType.toLowerCase() === "sql") {
                    modal_object["mode_key"] = "sqlDialect";
                    modal_object["description_title"] = "Choose your Dialect Type";
                    modal_object["mode_description"] = "Select the Dialect type for the SQL you are uploading. select correct dialect or parser will return error.";
                    modal_object["heading"] = `Upload SQL`;
                    modal_object["modes_array"] = [
                        { key: "SnowFlake", value: "SnowFlake" },
                        { key: "BigQuery", value: "BigQuery" },
                        { key: "Redshift", value: "Redshift" },
                        { key: "Databricks", value: "Databricks" },
                        { key: "ClickHouse", value: "ClickHouse" },
                        { key: "DuckDb", value: "DuckDb" },
                        { key: "MySql", value: "MySql" },
                        { key: "PostgreSQL", value: "PostgreSQL" },
                        { key: "MsSql", value: "MsSql" },
                        { key: "Oracle", value: "Oracle" },
                        { key: "SQLite", value: "SQLite" },
                        { key: "Hive", value: "Hive" },
                        { key: "AnsiSql", value: "AnsiSql" },
                        { key: "Generic", value: "Generic" },
                    ];
                    modal_object["mode_value"] = "";
                } else if (mainFileType.toLowerCase() === "parquet") {
                    modal_object["mode_key"] = "parquetMode";
                    modal_object["description_title"] = "Choose your parsing option";
                    modal_object["mode_description"] = "Choose metadata with rows for getting full data form a parquet including row and metadata..";
                    modal_object["heading"] = `Upload Parquet`;
                    modal_object["modes_array"] = [{key: "Metadata Only", value: "MetadataOnly"}, {key: "Metadata and Rows", value: "MetadataPlusRows"}];
                    modal_object["mode_value"] = "";
                } else { // zip
                    modal_object["mode_key"] = "documentType";
                    modal_object["description_title"] = "Choose your Document Type";
                    modal_object["mode_description"] = "Select the file type inside the zip for parsing. If you wrongly selected the type, parsing will be failed.";
                    modal_object["heading"] = `Upload Zip`;
                    modal_object["modes_array"] = [{key: "Shape File", value: "ShpZip"}, {key: "Map Info Tab", value: "MapInfo"}, {key: "File Gdb", value: "FileGdb"}];
                    modal_object["mode_value"] = "";
                }
                setShowModal(modal_object);
                return;
            };
            // return;
            handleUploadFileToServer(file);
        } catch (err: any) {
            const { title, message } = err?.response?.data || {};
            setAutomaticErrorData({
                title: title || "File Upload Failed!",
                isClose: true,
                message: message || "There was an error uploading your file. Please try again.",
            });
        }
    };

    useEffect(() => { 
        if (showModal === "Upload File") {
            handleUploadFile();
        }
    }, [showModal]);

    useEffect(() => {
        if(pending_metadata) {
            setAllParsingInstanceDocuments([
                pending_metadata,
                ...all_parsing_instance_documents
            ]);
            setPendingMetadata(null);
        }
    }, [pending_metadata]);

    // handle download document
    const handleDownloadDocument = async (document: any) => {
        try {
            const { data, status } = await axios.post(
                `/api/backend/identity-parsing-instance-documents/${document?.documentId}/download`,
                { parserInstanceId: parsing_instance_data?.id }
            );
            // console.log({ status, data });
            downloadJSON(data, `${getFileNameWithoutExtension(generalizeData(document, "fileName")) || "document"}.json`);
        } catch (error) {
            console.error("Error downloading document:", error);
            setAutomaticErrorData({
                title: "Download Failed!",
                message: "There was an error downloading the document. Please try again.",
                isClose: true,
            });
        }
    };

    const handleUpdateUploadedData = (key: string, value: any) => { 
        const updatedData = {
            ...showModal,
            [key]: value,
        }
        setShowModal(updatedData);
    };

    return (
        <React.Fragment>
            <input
                type="file"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleFileChange}
                accept='*'
            />

            {
                showModal ? (
                    <Modal
                        // contentClassName="pad-0"
                        open={showModal?.title === "Upload Document"}
                        title={`${showModal?.heading}`}
                        width={680}
                        maxHeight="100vh"
                        showCloseIcon={true}
                        showHeader={true}
                        showFooter={true}
                        closeOnOutsideClick={true}
                        onClose={() => handleCancel()}
                        isConfirmDisabled={isUploading}
                        onCancel={() => handleCancel()}
                        confirmText={"Upload"}
                        onConfirm={() => handleUploadFileToServer(showModal?.file, { mode_key: showModal?.mode_key, mode_value: showModal?.mode_value })}
                    >
                        <Uploader
                            uploadingData={{ mode_value: showModal?.mode_value, modes_array: showModal?.modes_array, description_title: showModal?.description_title, mode_description: showModal?.mode_description }}
                            handleUpdateData={handleUpdateUploadedData}
                        />
                    </Modal>
                ) : null
            }
            <div className="parser-application-container">
                <InfiniteScroll
                    className="parser-application-table"
                    dataLength={all_parsing_instance_documents?.length || 0}
                    // dataLength={all_parsing_instance_documents?.totalCount || 0}
                    scrollThreshold={0.9} // 0.9
                    // next={() => {
                    //     // console.log(`prev -> ${all_parsing_instance_documents?.length}, next -> ${all_parsing_instance_documents?.length + 10}`);
                    //     fetchMoreData();
                    // }}
                    hasMore={hasMore}
                    // loader={ <div style={{textAlign: 'center'}}>Loading...</div>}
                    // endMessage={<p>No more data</p>}
                >
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Format</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                    {/* {[1,2,3,4,5]?.map((item: any, i: any) => ( */}
                            {all_parsing_instance_documents?.map((item: any, i: any) => {
                                const status = typeof item?.status === "string"
                                                ? item?.status?.toLowerCase()
                                                : "";   
                                const isEnableForDownload = status === "completed";
                                return (
                                    <tr key={i}>
                                        <td>
                                            <Image
                                                src={icons.parser}
                                                height={28}
                                                width={28}
                                                alt='parser-icon'
                                            />
                                            <p>{generalizeData(item, "fileName") || "N/A" }</p>
                                        </td>
                                        <td><div>{ getExtension(generalizeData(item, "fileName") || "") }</div></td>
                                        <td>
                                            <span
                                                className={`
                                                    status ${item?.status?.toLowerCase() || "processing"}
                                                    ${item?.status?.toLowerCase() === "queued" && "processing"}
                                                `}
                                            >
                                                {item?.status || "Processing"}
                                            </span>
                                        </td>
                                        <td>
                                            <Image
                                                src={isEnableForDownload ? icons.download : icons.download_disabled}
                                                style={{
                                                    cursor: isEnableForDownload ? "pointer" : "not-allowed",
                                                    // opacity: isEnableForDownload ? 1 : 0.4,
                                                }}
                                                aria-disabled={!isEnableForDownload}
                                                onClick={(e: any) => {
                                                    e.stopPropagation();
                                                    if (!isEnableForDownload) return;
                                                    handleDownloadDocument(item);
                                                }}
                                                height={20}
                                                width={20}
                                                alt='download'
                                            />
                                            {/* <button type='button' onClick={(e: any) => e.stopPropagation()}>
                                            </button> */}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </InfiniteScroll>
            </div>
        </React.Fragment>
    )
}

export default ParsingInstanceDocuments;
