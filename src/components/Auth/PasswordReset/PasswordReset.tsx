'use client';
import React, { useState } from 'react';
import axios from 'axios';
import styles from "@/styles/auth.module.scss";
import Image from 'next/image';
import icons from '@/constants/icons';
import Link from 'next/link';
import AppTitleLogo from '@/components/Customs/AppTitleLogo/AppTitleLogo';
import { useAuthForm } from '@/utils/hooks/auth/useAuthForm';
import PasswordRule from '../Common/PasswordRule';
import { useGlobalStore } from '@/stores/useGlobalState';
import { useRouter } from 'next/navigation';

const PasswordReset: React.FC<any> = ({ resetting_params }: any) => {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const { setAutomaticErrorData, setAutomaticSuccessData } = useGlobalStore();
    
    const {
        fields, errors, password_errors,
        // validatePassword,
        updateErrorField, updateField, handleSubmit
    } = useAuthForm(async (body) => {
        try {
            const payload = {
                ...resetting_params,
                password: body?.password,
                tenantName: resetting_params?.companyName,
            };
            
            const { status } = await axios.put("/api/auth/reset-password", payload);

            // console.log("Password reset successful:", data);
            if (status === 200 || status === 204) {
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: `Your password has been reset successfully. You will be redirected to the login page shortly.`,
                });
                setTimeout(() => {
                    setAutomaticSuccessData(null);
                    router.push("/signin");
                }, 3000);
            }
        } catch (error: any) {
            
            const { isInValidPassword, title, message, status } = error?.response?.data || {};
            
            if (isInValidPassword) {
                updateErrorField("isInValidPassword", true);
            }

            setTimeout(() => {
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
                //         message: message || "Failed to reset password.",
                //     });
                // }
            }, 500);
        }
    });

    return (
        <div className={styles["user-auth-form"]}>
            <AppTitleLogo/>
            <form
                onSubmit={handleSubmit}
                onFocus={() => {
                    updateErrorField("isInvalidPassword", false);
                }}
            >
                <h3>Password Reset</h3>
                
                <input
                    suppressHydrationWarning
                    name='text'
                    placeholder="Enter password"
                    className={errors?.isInvalidPassword ? styles["invalid"] : ""}
                    onFocus={() => {
                        updateErrorField("isInvalidPassword", false);
                        setAutomaticErrorData(null);
                    }}
                    value={showPassword ? fields?.password : '•'.repeat(fields?.password.length)}
                    onChange={(e: any) => {
                        const newValue = e.target.value;
                        setAutomaticErrorData(null);
                        if (showPassword) {
                            updateField("password", newValue);
                        } else {
                            // prevent editing while masked
                            const delta: any = newValue.length - fields?.password.length;
                            if (delta > 0) {
                                // setPassword((prev) => prev + newValue.slice(-delta));
                                updateField("password", fields?.password + newValue.slice(-delta));
                            } else if (delta < 0) {
                                // setPassword((prev) => prev.slice(0, delta));
                                updateField("password", fields?.password.slice(0, delta));
                            }
                        }
                    }}
                    required
                />
                {
                    errors?.isInvalidPassword ? (
                        <div className="error-messages"><p>{errors?.isInvalidPassword}</p></div>
                    ) : null
                }
                <PasswordRule styles={styles} password_errors={password_errors}/>

                {/* <button type="submit" className={styles["submit-btn"]}>Send Password Reset Link</button> */}
                <button suppressHydrationWarning type="submit" className={styles["submit-btn"]}>Reset Password</button>
                <div className={styles["auth-extras"]}>
                    <label onClick={() => setShowPassword(!showPassword)}>
                        <Image src={showPassword ? icons.check_active_icon : icons.check_inactive_icon} alt="checkbox" width={14} height={14} />
                        <div>Show password</div>
                    </label>
                </div>
            </form>
            <p className={styles["footer-description"]}>
                Don’t want to reset password? <Link href={`/signin`}>Sign in</Link>
            </p>
        </div>
    )
}

export default PasswordReset;
