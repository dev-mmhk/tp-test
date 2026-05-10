'use client'
import React, { useEffect } from 'react';
import AppClientWrapper from '../../AppClientWrapper/AppClientWrapper';
import { validatePassword } from '@/utils/services/auth/accountService';
import axios from 'axios';
import { useGlobalStore } from '@/stores/useGlobalState';
import Image from 'next/image';
import icons from '@/constants/icons';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import { useAuthStore } from '@/stores/useAuthState';
import { getErrorMessagesByKey } from '@/utils/services/generalization/generalizeError';
const ProfileGeneralSettings: React.FC<any> = ({ }: any) => {
    const { auth_user, setAuthUser } = useAuthStore();
    const { setAutomaticSuccessData, setAutomaticErrorData, validationErrors, setValidationErrors } = useGlobalStore();
    const [firstName, setFirstName] = React.useState<string>("");
    const [lastName, setLastName] = React.useState<string>("");
    const [email, setEmail] = React.useState<string>("");
    const [currentPassword, setCurrentPassword] = React.useState<string>("");
    const [isCurrentPasswordError, setIsCurrentPasswordError] = React.useState<boolean>(false);
    const [newPassword, setNewPassword] = React.useState<string>("");
    const [confirmPassword, setConfirmPassword] = React.useState<string>("");
    const [isPasswordMismatch, setIsPasswordMismatch] = React.useState<boolean>(false);
    useEffect(() => { 
        if (auth_user) {
            setFirstName(generalizeData(auth_user, "name") || "");
            setLastName(generalizeData(auth_user, "surname") || "");
            setEmail(generalizeData(auth_user, "email") || "");
        }
        return () => {
            handleValidationError(null);
        }
    }, [auth_user]);

    const handleValidationError = (validationErrors: any) => {
        const errors = validationErrors?.length ? 
            validationErrors.reduce((acc: any, current: any) => {
            const key = `${current.message}-${JSON.stringify(current.members)}`;

            if (!acc.seen.has(key)) {
                acc.seen.add(key);
                acc.result.push(current);
            }

            return acc;
            }, { seen: new Set<string>(), result: [] as typeof validationErrors }).result
        : validationErrors;
        // console.log({errors});
        setValidationErrors(errors);
    };

    const handleUpdate = async (key: string, value: string) => {
        try {
            const payload: any = {
                userName: generalizeData(auth_user, "userName"),
                name: firstName,
                surname: lastName,
                email: email,
                [key]: value,
                key: key
            };
            const { data, status } = await axios.put(`/api/backend/identity-profile`, payload);
            // console.log({ status, data });
            if (status === 200 || status === 204) {
                setAuthUser({
                    ...auth_user,
                    [key]: value
                });
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: "Profile updated successfully.",
                });
            }
        } catch (err: any) {
            const { data, title, message, status } = err?.response?.data || {};
            const { validationErrors: incoming_errors } = data?.error || {};
            // console.log({response: incoming_errors});
            if (incoming_errors?.length) {
                if (validationErrors?.length) {
                    handleValidationError([...validationErrors, ...incoming_errors]);
                } else {
                    handleValidationError([...incoming_errors]);
                }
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
            //         message: message || "Update profile failed!",
            //     });
            // }
        }
    };

    const ABP_PASSWORD_ERRORS: Record<any, any> = {
        'Volo.Abp.Identity:PasswordRequiresNonAlphanumeric': [{message: 'Password must have at least one special character (e.g. @, #, !).', members: ["newPassword"]}],
        'Volo.Abp.Identity:PasswordRequiresDigit': [{message: 'Password must have at least one number.', members: ["newPassword"]}],
        'Volo.Abp.Identity:PasswordRequiresUpper': [{message: 'Password must have at least one uppercase letter.', members: ["newPassword"]}],
        'Volo.Abp.Identity:PasswordRequiresLower': [{message: 'Password must have at least one lowercase letter.', members: ["newPassword"]}],
        'Volo.Abp.Identity:PasswordTooShort': [{message: 'Password is too short.', members: ["newPassword"]}],
        'Volo.Abp.Identity:PasswordConfirmationFailed': [{message: 'Passwords do not match.', members: ["newPassword"]}],
        'Volo.Abp.Identity:PasswordMismatch': [{message: 'Current password is incorrect.', members: ["currentPassword"]}],
    };

    const handleChangePassword = async() => {
        try { 
            if (currentPassword.trim() === "") {
                setIsCurrentPasswordError(true);
                if (validationErrors?.length) {
                    handleValidationError([...validationErrors, {message: "Current password is required.", members: ["currentPassword"]}]);
                } else {
                    handleValidationError([{message: "Current password is required.", members: ["currentPassword"]}]);
                }
                return;
            }

            if (newPassword !== confirmPassword) {
                setIsPasswordMismatch(true);
                if (validationErrors?.length) {
                    handleValidationError([...validationErrors, {message: "New password and Confirm password are not matched.", members: ["newPassword"]}]);
                } else {
                    handleValidationError([{message: "New password and Confirm password are not matched.", members: ["newPassword"]}]);
                }
                return;
            }
            // if(validatePassword(newPassword) === false){
            //     setIsPasswordMismatch(true);
            //     return;
            // }
            // // Proceed with password change logic
            const payload = {
                currentPassword: currentPassword,
                newPassword: newPassword
            };

            const { status } = await axios.post("/api/backend/identity-profile", payload);

            if (status === 200 || status === 204) {
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: "Password changed successfully!",
                });
                setIsCurrentPasswordError(false);
                setIsPasswordMismatch(false);
                setCurrentPassword(newPassword);
                setNewPassword("");
                setConfirmPassword("");
            }
        } catch (err: any) {
            const { data, title, message, status } = err?.response?.data || {};
            // const { validationErrors, code: errorCode } = data?.error || {};
            const { validationErrors: incoming_errors, code: errorCode } = data?.error || {};
            if (incoming_errors?.length) {
                if (validationErrors?.length) {
                    handleValidationError([...validationErrors, ...incoming_errors]);
                } else {
                    handleValidationError([...incoming_errors]);
                }
                return;
            }
            
            // // ✅ Handle ABP Identity business rule errors (password policy etc.)
            if (errorCode && ABP_PASSWORD_ERRORS[errorCode]?.length) {
                if (validationErrors?.length) {
                    handleValidationError([...validationErrors, ...ABP_PASSWORD_ERRORS[errorCode]]);
                } else {
                    handleValidationError([...ABP_PASSWORD_ERRORS[errorCode]]);
                }
                return;
            }
            
            setIsCurrentPasswordError(true);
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
            //         message: message || "Password change failed!",
            //     });
            // }
        }
    }

    const handleStateUpdate = (key: string, value: any, setState: any) => {
        setState(value);

        const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== key?.toLowerCase());
        // console.log({filteredValidationErrors, key});
        
        setValidationErrors(filteredValidationErrors);
    };
    
    return (
        <div className="profile-general-settings">
            <div className="profile-form">
                <div className="input-title-description">
                    <div className="title">
                        User Name
                    </div>
                    <div className="description">
                        This is your username. System doesn’t allow change of user name. 
                    </div>
                </div>
                <div className="input-container">
                    <AppClientWrapper>
                        <input
                            suppressHydrationWarning
                            type="text"
                            style={{textTransform: 'capitalize'}}
                            placeholder={"User Name"}
                            defaultValue={generalizeData(auth_user, "userName") || ""}
                            disabled
                        />
                    </AppClientWrapper>
                </div>
            </div>

            <div className="profile-form">
                <div className="input-title-description">
                    <div className="title">
                        First Name
                    </div>
                </div>
                <div className="input-container">
                    <AppClientWrapper>
                        <input
                            suppressHydrationWarning
                            type="text"
                            defaultValue={firstName || ""}
                            className={getErrorMessagesByKey(validationErrors, "name")?.length ? "error-field" : ""}
                            placeholder={"Enter first name"}
                            onChange={(e: any) => {
                                const value = e.target.value;
                                // setFirstName(value);
                                handleStateUpdate("name", value, setFirstName);
                            }}
                        />
                        <Image
                            className='tik-img'
                            src={icons.circle_fill_success_tik}
                            onClick={() => handleUpdate("name", firstName)}
                            width={18} height={18}
                            alt='success-fill-tik'
                        />
                    </AppClientWrapper>
                    {
                        getErrorMessagesByKey(validationErrors, "name")?.length ? (
                            <div  className="error-messages">
                                {
                                    getErrorMessagesByKey(validationErrors, "name")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>
            </div>

            <div className="profile-form">
                <div className="input-title-description">
                    <div className="title">
                        Last Name
                    </div>
                </div>
                <div className="input-container">
                    <AppClientWrapper>
                        <input
                            suppressHydrationWarning
                            type="text"
                            className={getErrorMessagesByKey(validationErrors, "surname")?.length ? "error-field" : ""}
                            defaultValue={lastName || ""}
                            placeholder={"Enter last name"}
                            onChange={(e: any) => {
                                const value = e.target.value;
                                handleStateUpdate("surname", value, setLastName);
                            }}
                        />
                        <Image
                            className='tik-img'
                            src={icons.circle_fill_success_tik}
                            onClick={() => handleUpdate("surname", lastName)}
                            width={18} height={18}
                            alt='success-fill-tik'
                        />
                    </AppClientWrapper>
                    {
                        getErrorMessagesByKey(validationErrors, "surname")?.length ? (
                            <div  className="error-messages">
                                {
                                    getErrorMessagesByKey(validationErrors, "surname")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>
            </div>
            
            <div className="profile-form">
                <div className="input-title-description">
                    <div className="title">
                        Email
                    </div>
                </div>
                <div className="input-container">
                    <AppClientWrapper>
                        <input
                            suppressHydrationWarning
                            type="text"
                            className={getErrorMessagesByKey(validationErrors, "email")?.length ? "error-field" : ""}
                            defaultValue={email || ""}
                            placeholder={"Enter email"}
                            onChange={(e: any) => {
                                const value = e.target.value;
                                handleStateUpdate("email", value, setEmail);
                            }}
                        />
                        <Image
                            className='tik-img'
                            src={icons.circle_fill_success_tik}
                            onClick={() => handleUpdate("email", email)}
                            width={18} height={18}
                            alt='success-fill-tik'
                        />
                    </AppClientWrapper>
                    {
                        getErrorMessagesByKey(validationErrors, "email")?.length ? (
                            <div  className="error-messages">
                                {
                                    getErrorMessagesByKey(validationErrors, "email")?.map((error: any, idx: number) => {
                                        return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                    })
                                }
                            </div>
                        ) : null
                    }
                </div>
            </div>

            <div className="profile-form">
                <div className="input-title-description">
                    <div className="title">
                        Password Reset
                    </div>
                </div>
                <div className="input-container">
                    <AppClientWrapper>
                        <input
                            suppressHydrationWarning
                            type="text"
                            className={isCurrentPasswordError ? "invalid" : ""}
                            placeholder='Current password'
                            value={currentPassword}
                            onFocus={() => setIsCurrentPasswordError(false)}
                            onChange={(e) => {
                                setCurrentPassword(e.target.value);
                                setIsCurrentPasswordError(false);
                                const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== "currentPassword"?.toLowerCase());
                                // console.log({filteredValidationErrors, key});
                                
                                setValidationErrors(filteredValidationErrors);
                            }}
                        />
                        {
                            getErrorMessagesByKey(validationErrors, "currentPassword")?.length ? (
                                <div  className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "currentPassword")?.map((error: any, idx: number) => {
                                            return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                        })
                                    }
                                </div>
                            ) : null
                        }

                        <input
                            suppressHydrationWarning
                            type="text"
                            className={isPasswordMismatch ? "invalid" : ""}
                            placeholder='New password'
                            value={newPassword}
                            onFocus={() => setIsPasswordMismatch(false)}
                            onChange={(e) => {
                                setNewPassword(e.target.value);
                                setIsPasswordMismatch(false);
                                const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== "newPassword"?.toLowerCase());
                                // console.log({filteredValidationErrors, key});
                                
                                setValidationErrors(filteredValidationErrors);
                            }}
                        />
                        <input
                            suppressHydrationWarning
                            type="text"
                            className={isPasswordMismatch ? "invalid" : ""}
                            placeholder='Confirm password'
                            value={confirmPassword}
                            onFocus={() => setIsPasswordMismatch(false)}
                            onChange={(e) => {
                                setConfirmPassword(e.target.value);
                                setIsPasswordMismatch(false);
                                const filteredValidationErrors = validationErrors?.filter((err: any) => err?.members?.[0]?.toLowerCase() !== "newPassword"?.toLowerCase());
                                // console.log({filteredValidationErrors, key});
                                
                                setValidationErrors(filteredValidationErrors);
                            }}
                        />
                        {
                            getErrorMessagesByKey(validationErrors, "newPassword")?.length ? (
                                <div  className="error-messages">
                                    {
                                        getErrorMessagesByKey(validationErrors, "newPassword")?.map((error: any, idx: number) => {
                                            return (<p key={idx}>{error?.fieldErrorMessage}</p>)
                                        })
                                    }
                                </div>
                            ) : null
                        }
                        <div className='label' onClick={() => handleChangePassword()}>Reset Password</div>
                    </AppClientWrapper>
                    
                </div>
            </div>
        </div>
    )
}

export default ProfileGeneralSettings;
