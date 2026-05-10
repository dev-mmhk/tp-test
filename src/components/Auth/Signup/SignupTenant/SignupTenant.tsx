'use client';
import React, { useState } from 'react';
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

const SignupTenant: React.FC = () => {
    const router = useRouter();
    const { setAutomaticSuccessData, setAutomaticErrorData } = useGlobalStore();
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const {
        fields, errors, password_errors,
        // validatePassword,
        updateErrorField, updateField, handleSubmit
    } = useAuthForm(async (body) => {

        try {
            const objectPayload = {
                companyName: body?.companyName,
                email: body?.email,
                password: body?.password,
            };

            const { status } = await axios.post("/api/auth/signup/tenant", { objectPayload });

            // console.log("Signup successful:", { data });
            if (status === 200 || status === 204) {
                setAutomaticSuccessData({
                    // title: "Signup successful!",
                    title: "Success!",
                    isClose: true,
                    message: "You can log in as an administrator once your account is activated. We may request additional details for verification and activation, so please keep an eye on your registered email.",
                });
                setTimeout(() => {
                    setAutomaticSuccessData(null);
                    router.push("/signin");
                }, 5000);
            }
        } catch (error: any) {
            // console.log("Tenant creation failed: ", { data: error.response?.data, status: error?.response?.status });
            const {
                isInvalidEmail, isInvalidCompanyName,
                isInValidPassword, title, message,
                status,
            } = error?.response?.data || {};
            
            if (isInvalidCompanyName) {
                updateErrorField("isInvalidCompanyName", true);
            }
            
            if (isInvalidEmail) {
                updateErrorField("isInvalidEmail", true);
            }
            
            if (isInValidPassword) {
                updateErrorField("isInValidPassword", true);
            }
            setAutomaticErrorData({
                title: title || "Error!",
                isClose: true,
                message: message || "Tenant signup failed",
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
            //         message: message || "Tenant signup failed",
            //     });
            // }
        }
    });

    const handleGoogleSignup = () => {
        // Handle Google signup logic
        // router.push('/signup/tenant/setup-account');
        router.push("/signup/tenant/setup-account");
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
                <h3>Create Tenant Account</h3>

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
                    required
                />
                {
                    errors?.isInvalidCompanyName ? (
                        <div className="error-messages"><p>{errors?.isInvalidCompanyName}</p></div>
                    ) : null
                }

                <input
                    suppressHydrationWarning
                    name='email' type="email" placeholder="Enter your email"
                    className={errors?.isInvalidEmail ? styles["invalid"] : ""}
                    value={fields?.email}
                    onChange={e => {
                        updateField("email", e.target.value);
                        setAutomaticErrorData(null);
                    }}
                    onFocus={() => {
                        updateErrorField("isInvalidEmail", false);
                        setAutomaticErrorData(null);
                    }}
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
                    // defaultValue=""
                    className={errors?.isInvalidPassword ? styles["invalid"] : ""}
                    value={fields?.password}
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

                <PasswordRule styles={styles} password_errors={password_errors}/>

                <button suppressHydrationWarning type="submit" className={styles["submit-btn"]}>Sign up</button>
                <div className={styles["auth-extras"]}>
                    <label onClick={() => setShowPassword(!showPassword)}>
                        <Image src={showPassword ? icons.check_active_icon : icons.check_inactive_icon} alt="checkbox" width={14} height={14} />
                        <div>Show password</div>
                    </label>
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

export default SignupTenant;
