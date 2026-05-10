import { getPasswordDigitError, getPasswordLengthError, getPasswordLowercaseError, getPasswordSpecialCharError, getPasswordUppercaseError } from '@/utils/hooks/auth/usePasswordValidation';
import freeEmailDomains from 'free-email-domains';

const getUserNameErrorMessage = (userName?: any): any => {
    if (!userName || userName?.trim() === "") return "Username is required";
    if (userName && userName.length < 3) {
        return "Company name must be minimum 3 characters";
    }
    if (userName && userName?.length > 50) {
        return "Name must be less than 50 characters";
    }
    if (/\s/.test(userName)) {
        return "Username cannot contain spaces";
    }
    // if (name && !/^[A-Za-z0-9_ ]+$/.test(name)) {
    //     return "Name must be alphanumeric";
    // }
    return null;
};

const getEmailErrorMessage = (email?: any): any => {
    if (!email) return "Email is required";
    // if (email && email.length > 50) {
    //     return "Email must be less than 50 characters";
    // }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return "Enter a valid email address";
    }
    // // // disallow free email domains
    // const domain = email.toLowerCase().trim().split("@")[1];
    // const is_free_email = freeEmailDomains.includes(domain);
    // // console.log({ free_email: is_free_email });
    // if (is_free_email) return "Personal email addresses are not allowed";

    return null;
};

const getCompanyNameErrorMessage = (companyName?: any): any => {
    if (!companyName || companyName?.trim() === "") return "Company name is required";
    if (companyName && companyName.length < 3) {
        return "Company name must be minimum 3 characters";
    }
    if (companyName && companyName.length > 50) {
        return "Company name must be less than 50 characters";
    }
    // if (companyName && !/^[A-Za-z0-9_ ]+$/.test(companyName)) {
    //     return "Company name must be alphanumeric";
    // }
    return null;
};

const getPasswordErrorMessage = (password?: string): string | null => {
    return (
        getPasswordLengthError(password) ||
        getPasswordSpecialCharError(password) ||
        getPasswordLowercaseError(password) ||
        getPasswordUppercaseError(password) ||
        getPasswordDigitError(password)
    );
};

const validatePasswordRequired = (password: string) => {
    const isValid = password?.trim();
    return isValid;
};

const validatePasswordAtLeast_6_Characters = (password: string) => {
    // true if password has at least 8 characters
    const isAtLeast6Characters = password.length >= 6;

    const isValid = isAtLeast6Characters;

    return isValid;
};

const validatePasswordAtLeast_One_Special_Character = (password: string) => {
    const hasSpecialCharacter = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    const isValid = hasSpecialCharacter;

    return isValid;
};

const validatePassword = (password: string) => {
    // // true if password has at least 8 characters
    const isAtLeast6Characters = password.length >= 6;
    // // true if password contains at least one uppercase letter
    const hasCapitalLetter = /[A-Z]/.test(password); // newly added
    // // true if password contains at least one digit
    const hasNumber = /\d/.test(password); // newly added

    // // true if password contains at least one special character
    const hasSpecialCharacter = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    const isValid = password?.trim() && isAtLeast6Characters && hasCapitalLetter && hasNumber && hasSpecialCharacter;

    return isValid;
};

const getGrantedPolicies = (appConfig: any, key: string) => {
    // console.log({ [key]: appConfig?.auth?.grantedPolicies?.[`${key}`] });

    return appConfig?.auth?.grantedPolicies?.[`${key}`];
}

export {
    getGrantedPolicies,
    getUserNameErrorMessage,
    getEmailErrorMessage,
    getPasswordErrorMessage,
    getCompanyNameErrorMessage,
    validatePasswordRequired,
    validatePasswordAtLeast_6_Characters,
    validatePasswordAtLeast_One_Special_Character,
    // all in one
    validatePassword,
};