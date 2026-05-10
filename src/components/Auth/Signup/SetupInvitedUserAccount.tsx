'use client';
import React, { useEffect, useState } from 'react';
import styles from "@/styles/auth.module.scss";
import Image from 'next/image';
import icons from '@/constants/icons';
import Link from 'next/link';
import Divider from '@/components/Customs/Divider/Divider';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import AppTitleLogo from '@/components/Customs/AppTitleLogo/AppTitleLogo';
import { useAuthForm } from '@/utils/hooks/auth/useAuthForm';
import PasswordRule from '@/components/Auth/Common/PasswordRule';
import { useGlobalStore } from '@/stores/useGlobalState';
const SetupInvitedUserAccount: React.FC<any> = ({ invited_token, email, companyName }) => {
    const router = useRouter();
    const { setAutomaticSuccessData, setAutomaticErrorData } = useGlobalStore();
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const {
        fields, errors, password_errors,
        updateErrorField, updateField, handleSubmit
    } = useAuthForm(async (body) => {
        // console.log({ payload_body: body });
        // return;
        try {
            const payload = {
                token: body?.invited_token, 
                userName: body?.userName,
                tenantName: body?.companyName,
                email: body?.email,
                password: body?.password,
                confirmPassword: body?.confirmPassword,
            };
            // console.log({localError_payload: payload});
            
            // return;
            const { status } = await axios.post("/api/auth/account-setup", payload);

            // console.log("Signup successful:", data);
            if (status === 200 || status === 204) {
                setAutomaticSuccessData({
                    // title: "Account created successfully",
                    title: "Success!",
                    isClose: true,
                    message: "You can log in as an administrator once your account is activated. We may request additional details for verification and activation, so please keep an eye on your registered email.",
                });
                setTimeout(() => {
                    setAutomaticSuccessData(null);
                    router.push("/signin");
                }, 5000);
            }
            // router.push("/signup/user/setup-account");
        } catch (error: any) {
            console.log("Setup Account of Invited User failed:", {data: error?.response?.data, message: error?.message, status: error?.response?.status});
            const { isInvalidUserName, isInvalidEmail, isInvalidCompanyName, isInValidPassword, isInValidConfirmPassword, title, message } = error?.response?.data || {};
            
            // if (error?.response?.status === 400) {
            //     setAutomaticErrorData({
            //         title: "Account Setup Failed!",
            //         isClose: true,
            //         message: message,
            //     });
            // } else if (error?.response?.status === 403) {
            //     setAutomaticErrorData({
            //         title: "Access Denied!",
            //         isClose: true,
            //         message: message || "You don't have permission to access this item. Please contact your administrator.",
            //     });
            // }
            // else {
            // }
            if (isInvalidUserName) {
                updateErrorField("isInvalidUserName", true);
            }
        
            if (isInvalidCompanyName) {
                updateErrorField("isInvalidCompanyName", true);
            }
        
            if (isInvalidEmail) {
                updateErrorField("isInvalidEmail", true);
            }
        
            if (isInValidPassword) {
                updateErrorField("isInValidPassword", true);
            }
            if (isInValidConfirmPassword) {
                updateErrorField("isInValidConfirmPassword", true);
            }
            setTimeout(() => {
                setAutomaticErrorData({
                    title: title || "Error!",
                    isClose: true,
                    message: message || "Account setup failed!",
                });
            }, 500);
        }
    });

    // console.log({fields});
    
    useEffect(() => {
        updateField("invited_token", invited_token);
        updateField("email", email);
        updateField("companyName", (companyName || ""));
    }, [invited_token, email, companyName]);

    const handleGoogleSignup = () => {
        // Handle Google signup logic
        router.push('/signup/user/setup-account');
        console.log("Google signup clicked");
    };


    return (
        <div className={styles["user-auth-form"]}>
            <AppTitleLogo/>
            <form
                onSubmit={handleSubmit}
                onFocus={() => {
                    updateErrorField("isInvalidPassword", false);
                }}
            >
                <h3>Create User Account</h3>

                <input
                    suppressHydrationWarning
                    name='userName' type="text" placeholder="Enter user name"
                    className={errors?.isInvalidUserName ? styles["invalid"] : ""}
                    autoComplete='off'
                    autoSave='off'
                    defaultValue={fields?.userName || ""}
                    onChange={e => updateField("userName", e.target.value)}
                    onFocus={() => {
                        updateErrorField("isInvalidUserName", false);
                        setAutomaticErrorData(null);
                    }}
                    required
                />
                {
                    errors?.isInvalidUserName ? (
                        <div className="error-messages"><p>{errors?.isInvalidUserName}</p></div>
                    ) : null
                }

                <input
                    suppressHydrationWarning
                    name='email' type="email" placeholder="Enter email"
                    className={errors?.isInvalidEmail ? styles["invalid"] : ""}
                    value={email}
                    disabled
                    required
                />
                {
                    errors?.isInvalidEmail ? (
                        <div className="error-messages"><p>{errors?.isInvalidEmail}</p></div>
                    ) : null
                }

                <input
                    suppressHydrationWarning
                    name='password'
                    placeholder="Enter password"
                    type={showPassword ? "text" : "password"} 
                    className={errors?.isInvalidPassword ? styles["invalid"] : ""}
                    value={fields?.password || ""}
                    onFocus={() => {
                        updateErrorField("isInvalidPassword", false);
                        setAutomaticErrorData(null);
                    }}
                    onChange={(e: any) => {
                        const value = e.target.value;
                        updateField("password", value);
                        setAutomaticErrorData(null);
                    }}
                    required
                />
                {
                    errors?.isInvalidPassword ? (
                        <div className="error-messages"><p>{errors?.isInvalidPassword}</p></div>
                    ) : null
                }
                
                <input
                    suppressHydrationWarning
                    name='confirmPassword'
                    placeholder="Confirm password"
                    type={showPassword ? "text" : "password"} 
                    // defaultValue=""
                    className={errors?.isInvalidConfirmPassword ? styles["invalid"] : ""}
                    value={fields?.confirmPassword}
                    onFocus={() => {
                        updateErrorField("isInvalidConfirmPassword", false);
                        setAutomaticErrorData(null);
                    }}
                    onChange={(e: any) => {
                        const value = e.target.value;
                        updateField("confirmPassword", value);
                        setAutomaticErrorData(null);
                    }}
                    required
                />
                {
                    errors?.isInvalidConfirmPassword ? (
                        <div className="error-messages"><p>{errors?.isInvalidConfirmPassword}</p></div>
                    ) : null
                }

                {
                    companyName ? (
                        <>
                            <input
                                suppressHydrationWarning
                                name='companyName' type="text" placeholder="Enter company name"
                                className={errors?.isInvalidCompanyName ? styles["invalid"] : ""}
                                value={companyName || ""}
                                disabled
                                required
                            />
                            {
                                errors?.isInvalidCompanyName ? (
                                    <div className="error-messages"><p>{errors?.isInvalidCompanyName}</p></div>
                                ) : null
                            }
                        </>
                    ) : null
                }

                <PasswordRule styles={styles} password_errors={password_errors}/>

                <button suppressHydrationWarning type="submit" className={styles["submit-btn"]}>Finish Account Setup</button>
                <div className={styles["auth-extras"]}>
                    <label onClick={() => setShowPassword(!showPassword)}>
                        <Image src={showPassword ? icons.check_active_icon : icons.check_inactive_icon} alt="checkbox" width={14} height={14} />
                        <div>Show password</div>
                    </label>
                    {/* <label onClick={() => navigate("/forgot-password")}><span>Forgot password</span></label> */}
                </div>

                <div className={styles["divider"]}><Divider /></div>

                {/* <button onClick={handleGoogleSignup} type="button" className={styles["google-btn"]}>
                    <Image
                        src={icons.google}
                        alt="Google"
                        width={20}
                        height={20}
                    />
                    <span>Sign up with Google</span>
                </button> */}

            </form>
            <p className={styles["footer-description"]}>
                Already have account? <Link href="/signin">Sign in</Link>
            </p>
        </div>
    )
}

export default SetupInvitedUserAccount;
