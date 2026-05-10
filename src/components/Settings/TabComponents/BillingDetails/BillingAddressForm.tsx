'use client'
import React, { useEffect } from 'react'; 
import Select from '@/components/Customs/Select/Select';
import { acceptedCountries } from '@/constants/countries';
import icons from '@/constants/icons';
import Image from 'next/image';
import { useGlobalStore } from '@/stores/useGlobalState';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';
const BillingAddressForm: React.FC<any> = ({handleBillingAddressChange, localBillingAddressDetails}: any) => {
    const { validationErrors, setValidationErrors } = useGlobalStore();
    useEffect(() => {
        return () => {
            setValidationErrors(null);
        }
    }, []);
    return (
        <div className='billing-address-details-form'>
            <div className="input-container">
                <div className="header">Country</div>
                <Select
                    className={`
                        select-input
                        ${getErrorMessagesByKey(validationErrors, "country")?.length ? "error-field" : ""}
                        ${getErrorMessagesByKey(validationErrors, "countryName")?.length ? "error-field" : ""}
                    `}
                    items={acceptedCountries?.map((country: any) => { return { key: country?.code, value: country?.code, label: country?.name + " - " + country?.code}})} // [{key, value, label}]
                    value={localBillingAddressDetails?.country || ""}
                    onChange={(value: any) => {
                        // console.log({ value });
                        const country = acceptedCountries?.find((country: any) => country?.code === value);
                        handleBillingAddressChange("country", value);
                        handleBillingAddressChange("countryName", country?.name +" - " + country?.code);

                    }}
                    showSearch={true}
                    maxHeight={270}
                >
                    <p>{localBillingAddressDetails?.countryName || "Select country"}</p>
                    <Image
                        src={icons.drop_down_arrow}
                        // onClick={(e: any) => {
                        //     e.stopPropagation();
                        // }}
                        // src={current_timezone ? icons.circle_cross : icons.drop_down_arrow}
                        width={16} height={12}
                        alt='dropdown-arrow'
                    />
                </Select>
                {
                    getErrorMessagesByKey(validationErrors, "country")?.length ? (
                        <div  className="error-messages">
                            {
                                getErrorMessagesByKey(validationErrors, "country")?.map((error: any, idx: number) => {
                                    return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                })
                            }
                        </div>
                    ) : null
                }
                {
                    getErrorMessagesByKey(validationErrors, "countryName")?.length ? (
                        <div  className="error-messages">
                            {
                                getErrorMessagesByKey(validationErrors, "countryName")?.map((error: any, idx: number) => {
                                    return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                })
                            }
                        </div>
                    ) : null
                }
            </div>

            <div className="input-container">
                <div className="header">State</div>
                <input
                    suppressHydrationWarning
                    type="text"
                    className={getErrorMessagesByKey(validationErrors, "state")?.length ? "error-field" : ""}
                    value={localBillingAddressDetails?.state || ""}
                    min={0}
                    onChange={(e: any) => {
                        handleBillingAddressChange("state", e.target.value);
                    }}
                />
                {
                    getErrorMessagesByKey(validationErrors, "state")?.length ? (
                        <div  className="error-messages">
                            {
                                getErrorMessagesByKey(validationErrors, "state")?.map((error: any, idx: number) => {
                                    return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                })
                            }
                        </div>
                    ) : null
                }
            </div>

            <div className="input-container">
                <div className="header">City</div>
                <input
                    suppressHydrationWarning
                    type="text"
                    className={getErrorMessagesByKey(validationErrors, "city")?.length ? "error-field" : ""}
                    value={localBillingAddressDetails?.city || ""}
                    onChange={(e: any) => handleBillingAddressChange("city", e.target.value)}
                />
                {
                    getErrorMessagesByKey(validationErrors, "city")?.length ? (
                        <div  className="error-messages">
                            {
                                getErrorMessagesByKey(validationErrors, "city")?.map((error: any, idx: number) => {
                                    return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                })
                            }
                        </div>
                    ) : null
                }
            </div>

            <div className="input-container">
                <div className="header">Street</div>
                <input
                    suppressHydrationWarning
                    type="text"
                    className={getErrorMessagesByKey(validationErrors, "street")?.length ? "error-field" : ""}
                    value={localBillingAddressDetails?.street || ""}
                    onChange={(e: any) => handleBillingAddressChange("street", e.target.value)}
                />
                {
                    getErrorMessagesByKey(validationErrors, "street")?.length ? (
                        <div  className="error-messages">
                            {
                                getErrorMessagesByKey(validationErrors, "street")?.map((error: any, idx: number) => {
                                    return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                })
                            }
                        </div>
                    ) : null
                }
            </div>
            
            <div className="input-container">
                <div className="header">Zip Code</div>
                <input
                    suppressHydrationWarning
                    type="number"
                    className={`no-up-down-arrow ${getErrorMessagesByKey(validationErrors, "zipCode")?.length ? "error-field" : ""}`}
                    value={localBillingAddressDetails?.zipCode || ""}
                    onChange={(e: any) => handleBillingAddressChange("zipCode", e.target.value)}
                />
                {
                    getErrorMessagesByKey(validationErrors, "zipCode")?.length ? (
                        <div  className="error-messages">
                            {
                                getErrorMessagesByKey(validationErrors, "zipCode")?.map((error: any, idx: number) => {
                                    return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                })
                            }
                        </div>
                    ) : null
                }
            </div>
        </div>
    )
}

export default BillingAddressForm;
