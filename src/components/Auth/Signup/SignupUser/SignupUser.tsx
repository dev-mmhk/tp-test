'use client';
import React, { useState } from 'react';
import styles from "@/styles/auth.module.scss";
import Image from 'next/image';
import icons from '@/constants/icons';
import Link from 'next/link';
import Divider from '@/components/Customs/Divider/Divider';
import { useRouter } from 'next/navigation';
import axios from 'axios';
// import { getCompanyNameErrorMessage, getEmailErrorMessage, getUserNameErrorMessage, validatePassword, validatePasswordAtLeast_6_Characters, validatePasswordAtLeast_One_Special_Character, validatePasswordRequired } from '@/utils/services/auth/accountService';
import AppTitleLogo from '@/components/Customs/AppTitleLogo/AppTitleLogo';
import { useAuthForm } from '@/utils/hooks/auth/useAuthForm';
import PasswordRule from '../../Common/PasswordRule';
const SignupUser: React.FC = () => {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const {
        fields, errors, password_errors,
        validatePassword, updateErrorField, updateField, handleSubmit
    } = useAuthForm(async (body) => {
        console.log({ payload_body: body });
        return;
        try {
            const payload = {
                userName: body?.userName,
                companyName: body?.companyName,
                email: body?.email,
                password: body?.password,
            };
            
            const { data, status } = await axios.post("/api/auth/signup/user", {payload});

            console.log("Signup successful:", data);
            router.push("/signup/user/setup-account");
        } catch (error: any) {
            console.error("Signup failed:", {data: error?.response?.data, message: error?.message, status: error?.response?.status});
            const { isInvalidUserName, isInvalidEmail, isInvalidCompanyName, isInValidPassword, error_message } = error?.response?.data || {};
            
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
        }
    });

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
                    name='userName' type="text" placeholder="Enter your name"
                    className={errors?.isInvalidUserName ? styles["invalid"] : ""}
                    value={fields?.userName}
                    onChange={e => updateField("userName", e.target.value)}
                    onFocus={() => {
                        updateErrorField("isInvalidUserName", false);
                    }}
                    required
                />
                <input
                    suppressHydrationWarning
                    name='email' type="email" placeholder="Enter your email"
                    className={errors?.isInvalidEmail ? styles["invalid"] : ""}
                    value={fields?.email}
                    onChange={e => updateField("email", e.target.value)}
                    onFocus={() => {
                        updateErrorField("isInvalidEmail", false);
                    }}
                    required
                />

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
                    required
                />

                <PasswordRule styles={styles} password_errors={password_errors}/>

                <button suppressHydrationWarning type="submit" className={styles["submit-btn"]}>Sign up</button>
                <div className={styles["auth-extras"]}>
                    <label onClick={() => setShowPassword(!showPassword)}>
                        <Image src={showPassword ? icons.check_active_icon : icons.check_inactive_icon} alt="checkbox" width={14} height={14} />
                        <div>Show password</div>
                    </label>
                    {/* <label onClick={() => navigate("/forgot-password")}><span>Forgot password</span></label> */}
                </div>

                <div className={styles["divider"]}><Divider /></div>

                <button onClick={handleGoogleSignup} type="button" className={styles["google-btn"]}>
                    <Image
                        src={icons.google}
                        alt="Google"
                        width={20}
                        height={20}
                    />
                    <span>Sign up with Google</span>
                </button>

            </form>
            <p className={styles["footer-description"]}>
                Already have account? <Link href="/signin">Sign in</Link>
            </p>
        </div>
    )
}

export default SignupUser;