'use client';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import styles from "@/styles/auth.module.scss";
import Image from 'next/image';
import icons from '@/constants/icons';
import Link from 'next/link';
import Divider from '@/components/Customs/Divider/Divider';
import AppTitleLogo from '@/components/Customs/AppTitleLogo/AppTitleLogo';
import { useAuthForm } from '@/utils/hooks/auth/useAuthForm';
import PasswordRule from '../../Common/PasswordRule';
const SetupTenantAccount: React.FC<any> = ({ tenantId, email, companyName }) => {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const {
        fields, errors, password_errors,
        validatePassword, updateErrorField, updateField, handleSubmit
    } = useAuthForm(async (body) => {
        // console.log({ payload_body: body });
        // return;
        try {
            const payload = {
                companyName: body?.companyName,
                email: body?.email,
                password: body?.password,
                flag: "set up"
            };
            
            const { data, status } = await axios.post("/api/auth/signup/tenant", {payload});

            console.log("Signup successful:", data);
            router.push("/signup/tenant/setup-account");
        } catch (error: any) {
            console.error("Signup failed:", {data: error?.response?.data, message: error?.message, status: error?.response?.status});
            const { isInvalidEmail, isInvalidCompanyName, isInValidPassword, error_message } = error?.response?.data || {};
            
            if (isInvalidCompanyName) {
                updateErrorField("isInvalidCompanyName", true);
            }
            
            if (isInvalidEmail) {
                updateErrorField("isInvalidEmail", true);
            }
            
            if (isInValidPassword) {
                updateErrorField("isInValidPassword", true);
            }
        }
    });

    useEffect(() => {
        if (email) {
            updateField("email", email);
        }
    }, [email]);
    
    const handleGoogleSignup = () => {
        // Handle Google signup logic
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
                <h3>Create Tenant Account</h3>

                <input
                    suppressHydrationWarning
                    name='userName' type="text" placeholder="Enter user name"
                    className={errors?.isInvalidUserName ? styles["invalid"] : ""}
                    value={fields?.userName}
                    onChange={e => updateField("userName", e.target.value)}
                    onFocus={() => {
                        updateErrorField("isInvalidUserName", false);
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
                    name='email' type="email" placeholder="Enter business email"
                    className={errors?.isInvalidEmail ? styles["invalid"] : ""}
                    value={fields?.email}
                    disabled
                    // onChange={e => updateField("email", e.target.value)}
                    // onFocus={() => {
                    //     updateErrorField("isInvalidEmail", false);
                    // }}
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
                    }}
                    onChange={(e: any) => {
                        const value = e.target.value;
                        updateField("password", value)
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
                    name='companyName' type="text" placeholder="Enter company name"
                    className={errors?.isInvalidCompanyName ? styles["invalid"] : ""}
                    value={fields?.companyName}
                    onFocus={() => {
                        updateErrorField("isInvalidCompanyName", false);
                    }}
                    onChange={(e: any) => {
                        const value = e.target.value;
                        updateField("companyName", value)
                    }}
                    // required
                />
                {
                    errors?.isInvalidCompanyName ? (
                        <div className="error-messages"><p>{errors?.isInvalidCompanyName}</p></div>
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

export default SetupTenantAccount;
