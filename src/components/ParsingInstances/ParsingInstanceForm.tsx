import React, { useEffect } from 'react';
import PermissionCheckWrapper from '../PermissionCheckWrapper/PermissionCheckWrapper';
import { useAppConfig } from '@/app/context/AppConfigContext';
import { useGlobalStore } from '@/stores/useGlobalState';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';
import "./ParsingInstances.scss";
// import { generalizeData } from '@/utils/services/generalization/generalizeData';

type Props = {
    select_application_list?: any;
    parsingInstanceData?: any;
    handleUpdateNewParsingInstanceData: (key: string, value: any) => void;
}

const ParsingInstanceForm: React.FC<Props> = ({ parsingInstanceData, handleUpdateNewParsingInstanceData }: Props) => {
    const { auth_user } = useAppConfig();
    const { validationErrors, setValidationErrors } = useGlobalStore();
    useEffect(() => { 
        return () => {
            setValidationErrors(null);
        }
    }, []);
    return (
        <div className='application-create-form'>
            <div className="field-container">
                <div className="description-container">
                    <div className="description">
                        <div className="header">Important Notes</div>
                        <div className="content">
                            This is for testing the parser. Your client secret will be encrypted and stored in our system.
                        </div>
                    </div>
                </div>

                <PermissionCheckWrapper
                    auth_user={auth_user}
                    permissionName={"tenant"} // For tenant user
                    from={"ApplicationForm"}
                >
                    <div className="input-container">
                        <div className="header">Display Name</div>
                        <input
                            suppressHydrationWarning
                            type="text"
                            className={getErrorMessagesByKey(validationErrors, "displayName")?.length ? "error-field" : ""}
                            defaultValue={parsingInstanceData?.displayName || ""}
                            onChange={(e: any) => handleUpdateNewParsingInstanceData("displayName", e.target.value)}
                        />
                        {
                            getErrorMessagesByKey(validationErrors, "displayName")?.length ? (
                                <div  className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "displayName")?.map((error: any, idx: number) => {
                                            return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                        })
                                    }
                                </div>
                            ) : null
                        }
                    </div>

                    <div className="input-container">
                        <div className="header">Client Id</div>
                        <input
                            suppressHydrationWarning
                            type="text"
                            className={getErrorMessagesByKey(validationErrors, "clientId")?.length ? "error-field" : ""}
                            defaultValue={parsingInstanceData?.clientId || ""}
                            onChange={(e: any) => handleUpdateNewParsingInstanceData("clientId", e.target.value)}
                        />
                        {
                            getErrorMessagesByKey(validationErrors, "clientId")?.length ? (
                                <div  className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "clientId")?.map((error: any, idx: number) => {
                                            return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                        })
                                    }
                                </div>
                            ) : null
                        }
                    </div>

                    <div className="input-container">
                        <div className="header">Client Secret</div>
                        <input
                            suppressHydrationWarning
                            type="text"
                            className={getErrorMessagesByKey(validationErrors, "clientSecret")?.length ? "error-field" : ""}
                            defaultValue={parsingInstanceData?.clientSecret || ""}
                            onChange={(e: any) => handleUpdateNewParsingInstanceData("clientSecret", e.target.value)}
                        />
                        {
                            getErrorMessagesByKey(validationErrors, "clientSecret")?.length ? (
                                <div  className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "clientSecret")?.map((error: any, idx: number) => {
                                            return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                        })
                                    }
                                </div>
                            ) : null
                        }
                    </div>
                </PermissionCheckWrapper>
            </div>
        </div>
    )
}

export default ParsingInstanceForm;




    