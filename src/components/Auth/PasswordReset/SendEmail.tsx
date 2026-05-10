'use client';
import React from 'react';
import styles from "@/styles/auth.module.scss";
import axios from 'axios';
import AppTitleLogo from '@/components/Customs/AppTitleLogo/AppTitleLogo';
import { useAuthForm } from '@/utils/hooks/auth/useAuthForm';
import { useGlobalStore } from '@/stores/useGlobalState';

const SendEmail: React.FC<any> = () => {
    const { setAutomaticErrorData, setAutomaticSuccessData } = useGlobalStore();
    const {
        fields, errors,
        updateErrorField, updateField, handleSubmit
    } = useAuthForm(async (body) => {
        try {
            const payload = {
                email: body?.email,
                tenantName: body?.companyName?.trim() || null,
            };
            // console.log({payload});
            
            const { status } = await axios.post("/api/auth/reset-password", payload);
            // console.log({ sending_email_to_reset_password_data: data, status });
            if (status === 200 || status === 204) {
                // updateField("email", "");
                // updateField("companyName", "");
                // setTimeout(() => updateErrorField("isInvalidEmail", false), 100);
                setAutomaticSuccessData({
                    title: "Success!",
                    isClose: true,
                    message: `If the email address is registered, you'll receive a password reset email shortly.`,
                });
            }
        } catch (error: any) {
            const { isInvalidEmail, title, message, status } = error?.response?.data || {};
            
            if (isInvalidEmail) {
                updateErrorField("isInvalidEmail", true);
                return;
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
                //         message: message || "Failed to send email.",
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
                    updateErrorField("isInvalidEmail", false);
                    setAutomaticErrorData(null);
                }}
            >
                <h3>Reset Password</h3>
                
                <input
                    suppressHydrationWarning
                    name='companyName' type="text" placeholder="Enter your company name"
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
                    onChange={e => updateField("email", e.target.value)}
                    onFocus={() => {
                        updateErrorField("isInvalidEmail", false);
                    }}
                    required
                />
                {
                    errors?.isInvalidEmail ? (
                        <div className="error-messages"><p>{errors?.isInvalidEmail}</p></div>
                    ) : null
                }

                <button suppressHydrationWarning type="submit" className={styles["submit-btn"]}>Send Password Reset Link</button>

            </form>
            <div className={styles["footer-description"]}>
                <p>A password reset link will be sent to your email to reset your password. If you don't get an email within a few minutes, please retry.</p>
            </div>
        </div>
    )
}

export default SendEmail;
