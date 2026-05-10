'use client'
// src/utils/hooks/auth/usePasswordValidation.ts
import { validatePassword, validatePasswordAtLeast_6_Characters, validatePasswordAtLeast_One_Special_Character } from "@/utils/services/auth/accountService";
import { useState } from "react";
export function usePasswordValidation() {
    const [errors, setErrors] = useState({
        required: false,
        isInvalidPasswordAtLeast6Characters: false,
        isInvalidPasswordAtLeastOneSpecialCharacter: false,
    });

    function validate(password: string) {
        const newErrors = {
            required: !validatePassword(password),
            isInvalidPasswordAtLeast6Characters: !validatePasswordAtLeast_6_Characters(password),
            isInvalidPasswordAtLeastOneSpecialCharacter: !validatePasswordAtLeast_One_Special_Character(password),
        };

        setErrors(newErrors);

        // return true only if all rules pass
        return !Object.values(newErrors).includes(true);
    }

    return { password_errors: errors, validate };
}


// 1️⃣ Minimum length
export const getPasswordLengthError = (password?: string): string | null => {
    if (!password || password.length < 6) {
        return "Password must be at least 6 characters long";
    }
    return null;
};

// 2️⃣ At least one special character
export const getPasswordSpecialCharError = (password?: string): string | null => {
    if (!password || !/[^A-Za-z0-9]/.test(password)) {
        return "Password must contain at least one special character";
    }
    return null;
};

// 3️⃣ At least one lowercase letter
export const getPasswordLowercaseError = (password?: string): string | null => {
    if (!password || !/[a-z]/.test(password)) {
        return "Password must contain at least one lowercase letter";
    }
    return null;
};

// 4️⃣ At least one uppercase letter
export const getPasswordUppercaseError = (password?: string): string | null => {
    if (!password || !/[A-Z]/.test(password)) {
        return "Password must contain at least one uppercase letter";
    }
    return null;
};

// 5️⃣ At least one digit
export const getPasswordDigitError = (password?: string): string | null => {
    if (!password || !/[0-9]/.test(password)) {
        return "Password must contain at least one digit";
    }
    return null;
};
