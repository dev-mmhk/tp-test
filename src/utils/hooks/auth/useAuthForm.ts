// src/hooks/useAuthForm.ts
import { useState } from "react";
import { usePasswordValidation } from "./usePasswordValidation";
import { getCompanyNameErrorMessage, getEmailErrorMessage, getPasswordErrorMessage, getUserNameErrorMessage } from "@/utils/services/auth/accountService";

export function useAuthForm(onSubmit: (data: any) => Promise<void>) {
    const [fields, setFields] = useState({
        invited_token: "",
        userName: "",
        email: "",
        password: "",
        confirmPassword: "",
        companyName: "",
        username_or_email: "",
        sign_in_password: "",
    });

    const [errors, setErrors] = useState({
        isInvalidUserName: null,
        isInvalidCompanyName: null,
        isInvalidEmail: null,
        isInvalidPassword: null,
        isInvalidConfirmPassword: null,
    });

    const {
        password_errors: password_errors,
        validate: validatePassword
    } = usePasswordValidation();

    function updateField(key: string, value: string) {
        if (key === "password") {
            validatePassword(value);
        } if (key === "confirmPassword") {
            if (fields?.password !== value) {
                updateErrorField("isInvalidConfirmPassword", true);
            } else {
                updateErrorField("isInvalidConfirmPassword", false);
            }
        }
        setFields(prev => ({ ...prev, [key]: value }));
    }

    function updateErrorField(key: string, value: any) {
        setErrors(prev => ({ ...prev, [key]: value }));
    }

    async function handleSubmit(e: any) {
        e.preventDefault();

        // simple validations
        const localErrors: any = {
            isInvalidUserName: null,
            isInvalidEmail: null,
            isInvalidCompanyName: null,
        };

        if (fields?.userName) {
            localErrors["isInvalidUserName"] = getUserNameErrorMessage(fields?.userName) || null;
        }
        if (fields?.email) {
            localErrors["isInvalidEmail"] = getEmailErrorMessage(fields?.email) || null;
        }
        if (fields?.companyName) {
            localErrors["isInvalidCompanyName"] = getCompanyNameErrorMessage(fields?.companyName) || null;
        }
        if (fields?.password) {
            localErrors["isInvalidPassword"] = getPasswordErrorMessage(fields?.password) || null;
        }
        if (fields?.confirmPassword) {
            localErrors["isInvalidConfirmPassword"] = fields?.password !== fields?.confirmPassword ? "Password and Confirmed password are not matched!" : null;
        }
        // console.log({ fields, localErrors });
        setErrors(localErrors);
        // if (Object.values(localErrors).includes(true)) return;
        if (Object.values(localErrors).some((err: any) => err !== null)) return;
        await onSubmit(fields);
    }

    return {
        fields,
        errors,
        password_errors,
        updateField,
        validatePassword,
        updateErrorField,
        handleSubmit,
    };
}
