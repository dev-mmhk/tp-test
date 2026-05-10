"use client";
import React, { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import styles from "@/styles/auth.module.scss";
import Image from 'next/image';
import icons from '@/constants/icons';
import Link from 'next/link';
import Divider from '@/components/Customs/Divider/Divider';
import AppTitleLogo from '@/components/Customs/AppTitleLogo/AppTitleLogo';
import { useAuthForm } from '@/utils/hooks/auth/useAuthForm';
import { useGlobalStore } from '@/stores/useGlobalState';

const Signin: React.FC = () => {
    const router = useRouter();
    const { setAutomaticErrorData } = useGlobalStore();
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const {
        fields, errors,
        // password_errors, validatePassword,
        updateErrorField, updateField, handleSubmit
    } = useAuthForm(async (body) => {
        // console.log({ payload_body: body });
        // return;
        try {
            const payload = {
                companyName: body?.companyName,
                username_or_email: body?.username_or_email,
                password: body?.sign_in_password,
            };

            const {
                // data,
                status } = await axios.post("/api/auth/signin", { payload });

            // console.log("Signin successful:", data);
            if (status === 200) {
                // setAuthUser(data?.user_info);
                router.push("/");
            }
            // router.push("/signup/tenant/setup-account");
        } catch (error: any) {
            // console.log("Signin failed:", {data: error?.response?.data, message: error?.message, status: error?.response?.status});
            const { isInvalidCompanyName, status, title, message } = error?.response?.data || {};
            
            if (isInvalidCompanyName) {
                updateErrorField("isInvalidCompanyName", true);
            }
            
            // if (isInvalidEmail) {
            //     updateErrorField("isInvalidEmail", true);
            // }
            
            // if (isInValidPassword) {
            //     updateErrorField("isInValidPassword", true);
            // }

            // console.log({error_message: message, status});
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
            //         message: message || "Signin failed!",
            //     });
            // }
        }
    });

    const handleGoogleSignin = () => {
        // Handle Google signup logic
        // set time out function
        router.push('/signup/tenant/setup-account');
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
                <h3>Sign in to your account</h3>
                
                <input
                    suppressHydrationWarning
                    name='email'
                    type="text"
                    placeholder="Enter your username or email"
                    // className={errors?.isInvalidEmail ? styles["invalid"] : ""}
                    value={fields?.username_or_email}
                    onChange={e => updateField("username_or_email", e.target.value)}
                    onFocus={() => {
                        updateErrorField("isInvalidEmail", false);
                        setAutomaticErrorData(null);
                    }}
                    // autoFocus
                    required
                />
                
                <input
                    suppressHydrationWarning
                    name='password'
                    type="text"
                    placeholder="Enter password"
                    // className={errors?.isInvalidPassword ? styles["invalid"] : ""}
                    onFocus={() => {
                        updateErrorField("isInvalidPassword", false);
                        setAutomaticErrorData(null);
                    }}
                    value={showPassword ? fields?.sign_in_password : '•'.repeat(fields?.sign_in_password.length)}
                    onChange={(e: any) => {
                        const newValue = e.target.value;
                        setAutomaticErrorData(null);
                        if (showPassword) {
                            updateField("sign_in_password", newValue);
                        } else {
                            // prevent editing while masked
                            const delta: any = newValue.length - fields?.sign_in_password.length;
                            if (delta > 0) {
                                // setPassword((prev) => prev + newValue.slice(-delta));
                                updateField("sign_in_password", fields?.sign_in_password + newValue.slice(-delta));
                            } else if (delta < 0) {
                                // setPassword((prev) => prev.slice(0, delta));
                                updateField("sign_in_password", fields?.sign_in_password.slice(0, delta));
                            }
                        }
                    }}
                    required
                />

                <input
                    suppressHydrationWarning
                    name='companyName' type="text" placeholder="Enter company name"
                    className={errors?.isInvalidCompanyName ? styles["invalid"] : ""}
                    value={fields?.companyName}
                    onFocus={() => {
                        updateErrorField("isInvalidCompanyName", false);
                        setAutomaticErrorData(null);
                    }}
                    onChange={(e: any) => {
                        const value = e.target.value;
                        updateField("companyName", value);
                        setAutomaticErrorData(null);
                    }}
                    // required
                />

                <button suppressHydrationWarning type="submit" className={styles["submit-btn"]}>Sign in</button>
                <div className={styles["auth-extras"]}>
                    <label onClick={() => {
                        setShowPassword(!showPassword);
                        setAutomaticErrorData(null);
                    }}>
                        <Image src={showPassword ? icons.check_active_icon : icons.check_inactive_icon} alt="checkbox" width={14} height={14} />
                        <div>Show password</div>
                    </label>
                    <label onClick={() => router.push("/forgot-password-send-email")}><span>Forgot password</span></label>
                </div>

                <div className={styles["divider"]}><Divider /></div>

                {/* <button onClick={handleGoogleSignin} type="button" className={styles["google-btn"]}>
                    <Image
                        src={icons.google}
                        alt="Google"
                        width={20}
                        height={20}
                    />
                    <span>Sign in with Google</span>
                </button> */}

            </form>
            <p className={styles["footer-description"]}>
                Don’t have an account?  <Link href="/signup/tenant">Sign up</Link>
            </p>
        </div>
    )
}

export default Signin;
