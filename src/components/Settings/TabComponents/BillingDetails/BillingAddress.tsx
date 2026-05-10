'use client'
import React, { useEffect, useState } from 'react';
import './BillingAddress.scss';
// import images from '@/constants/image';
// import ComingSoon from '@/components/Customs/ComingSoon/ComingSoon';
// import Image from 'next/image';
// import icons from '@/constants/icons';
// import Select from '@/components/Customs/Select/Select';
import { acceptedCountries } from '@/constants/countries';
import { useBillingAddressSettingStore } from '@/stores/useSettingState';
import { useGlobalStore } from '@/stores/useGlobalState';
import axios from 'axios';
import Modal from '@/components/Customs/Modal/Modal';
import BillingAddressForm from './BillingAddressForm';

const BillingAddress: React.FC<any> = ({ incoming_billing_address_details }: any) => {
    const {
        showModal, setShowModal,
        // setManualSuccessData,
        setAutomaticErrorData, setAutomaticSuccessData,
        validationErrors, setValidationErrors,
    } = useGlobalStore();
    const { billing_address_details, setBillingAddressDetails } = useBillingAddressSettingStore();
    const [local_billing_address_details, setLocalBillingAddressDetails ] = useState<any>(null);
    useEffect(() => {
        if (incoming_billing_address_details) {
            const country_info = acceptedCountries?.find((country: any) => country?.code === incoming_billing_address_details?.country);
            const local_billing_address_details = {
                ...incoming_billing_address_details,
                countryName: country_info?.name + " - " + country_info?.code,
            };
            // console.log({incoming_billing_address_details, country_info});
            setLocalBillingAddressDetails(local_billing_address_details);
            setBillingAddressDetails(local_billing_address_details);
        }
        return () => { 
            setBillingAddressDetails({
                country: "",
                countryName: "",
                state: "",
                city: "",
                street: "",
                zipCode: ""
            });
        };
    }, [incoming_billing_address_details, setBillingAddressDetails]);

    const handleUpdateBillingAddress = async() => {
        // Here you would typically make an API call to update the billing address on the server
        try {
            const current_billing_address_details = {
                country: local_billing_address_details.countryName ? local_billing_address_details?.countryName?.split(" - ")[1] : "",
                countryName: local_billing_address_details.countryName || "",
                state: local_billing_address_details?.state || "",
                city: local_billing_address_details.city || "",
                street: local_billing_address_details.street || "",
                zipCode: local_billing_address_details.zipCode || ""
            };
            const payload: any = {
                ...current_billing_address_details
            };
            // console.log({local_billing_address_details, current_billing_address_details});
            // return;
            delete payload.countryName; // we don't need to send countryName to backend, as it's just for display purpose
            const { status } = await axios.put(`/api/backend/settings/identity-billing-address`, payload);
            if (status === 200 || status === 204) {
                setBillingAddressDetails(current_billing_address_details);
                setAutomaticSuccessData({
                    // title: "Billing Address Updated!",
                    title: "Success!",
                    isClose: true,
                    message: `Your billing address has been updated successfully`,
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
            setTimeout(() => {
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
                //         message: message || "Updating failed!",
                //     });
                // }
            }, 500);
        }
    };

    const handleBillingAddressChange = (key: string, value: any) => {
        const updatedDetails = { ...local_billing_address_details, [key]: value };
        // console.log({ key, value, updatedDetails });
        setLocalBillingAddressDetails(updatedDetails);
        
        if (key === "countryName") {
            return;
        }
        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        
        setValidationErrors(filteredValidationErrors);
    };

    const handleCancel = () => {
        setShowModal(null);
        // setLocalBillingAddressDetails(billing_address_details);
    };
    return (
        <React.Fragment>
            {/* <div className="billings-and-subscriptions-settings">
                <ComingSoon/>
            </div> */}
            <Modal
                open={showModal === "Update Billing Address"}
                title={`${billing_address_details?.country ? "Update" : "Add"} Billing Address`}
                contentClassName='billing-address-details-container'
                width={680}
                maxHeight="100vh"
                showCloseIcon={true}
                showHeader={true}
                showFooter={true}
                closeOnOutsideClick={true}
                onClose={() => handleCancel()}
                onCancel={() => handleCancel()}
                onConfirm={() => handleUpdateBillingAddress()}
                cancelText='Cancel'
                confirmText={`${billing_address_details?.country ? "Update" : "Add"}`}
            >
                <BillingAddressForm
                    handleBillingAddressChange={handleBillingAddressChange}
                    localBillingAddressDetails={local_billing_address_details}
                />
            </Modal>
        
            <div className="billing-details-settings-container">
                <div className="billing-details-settings-form">
                    <div className="input-title-description">
                        <div className="title">
                            Country
                        </div>
                        <div className="description">
                            Select your country from the available list. If your country is not listed, we currently do not provide service there.
                        </div>
                    </div>
                    <div className="input-container">
                        <input
                            suppressHydrationWarning
                            type="text"
                            placeholder={"Not Available"}
                            value={billing_address_details?.countryName || ""}
                            readOnly
                        />
                    </div>
                </div>

                <div className="billing-details-settings-form">
                    <div className="input-title-description">
                        <div className="title">
                           State
                        </div>
                        <div className="description">
                            Enter your state, province, or region.
                        </div>
                    </div>
                    <div className="input-container">
                        <input
                            suppressHydrationWarning
                            type="text"
                            placeholder={"Not Available"}
                            value={billing_address_details?.state || ""}
                            // onChange={(e: any) => handleBillingAddressChange("state", e.target.value)}
                            readOnly
                        />
                    </div>
                </div>

                <div className="billing-details-settings-form">
                    <div className="input-title-description">
                        <div className="title">
                           City Name
                        </div>
                        <div className="description">
                            Enter your city.
                        </div>
                    </div>
                    <div className="input-container">
                        <input
                            suppressHydrationWarning
                            type="text"
                            placeholder={"Enter your city name here"}
                            value={billing_address_details?.city || ""}
                            // onChange={(e: any) => handleBillingAddressChange("city", e.target.value)}
                            readOnly
                        />
                    </div>
                </div>

                <div className="billing-details-settings-form">
                    <div className="input-title-description">
                        <div className="title">
                           Street Name
                        </div>
                        <div className="description">
                            Enter your street name here.
                        </div>
                    </div>
                    <div className="input-container">
                        <input
                            suppressHydrationWarning
                            type="text"
                            placeholder={"Enter your street name here"}
                            value={billing_address_details?.street || ""}
                            // onChange={(e: any) => handleBillingAddressChange("street", e.target.value)}
                            readOnly
                        />
                    </div>
                </div>

                <div className="billing-details-settings-form">
                    <div className="input-title-description">
                        <div className="title">
                           ZIP Code
                        </div>
                        <div className="description">
                            Enter your ZIP or postal code.
                        </div>
                    </div>
                    <div className="input-container">
                        <input
                            suppressHydrationWarning
                            type="text"
                            placeholder={"Enter your zip code here"}
                            value={billing_address_details?.zipCode || ""}
                            onChange={(e: any) => handleBillingAddressChange("zipCode", e.target.value)}
                            readOnly
                        />
                    </div>
                </div>
            </div>
        </React.Fragment>
    )
}

export default BillingAddress;
