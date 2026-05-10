import React from 'react';
import icons from '@/constants/icons';
import Image from 'next/image';
// import { useAuthForm } from '@/utils/hooks/auth/useAuthForm';
interface PasswordRuleType { 
    styles: any;
    password_errors: any;
};

const PasswordRule: React.FC<PasswordRuleType> = ({styles, password_errors}: any) => {
    return (
        <ul className={styles["password-rules"]}>
            <li>
                {
                    password_errors?.isInvalidPasswordAtLeast6Characters ? (
                        <Image
                            src={icons.password_error_icon}
                            alt="Error"
                            width={14}
                            height={14}
                        />
                    ) : (
                        <Image
                            src={icons.required_match_icon}
                            alt="Required Match"
                            width={14}
                            height={14}
                        />
                    ) 
                }
                <span style={{color: password_errors?.isInvalidPasswordAtLeast6Characters ? "#d51616ff" : "#4E5869"}}>Must be at least 6 characters</span>
            </li>
            <li>
                {
                    password_errors?.isInvalidPasswordAtLeastOneSpecialCharacter ? (
                        <Image
                            src={icons.password_error_icon}
                            alt="Error"
                            width={14}
                            height={14}
                        />
                    ) : (
                        <Image
                            src={icons.required_match_icon}
                            alt="Required Match"
                            width={14}
                            height={14}
                        />
                    ) 
                }
                <span style={{color: password_errors?.isInvalidPasswordAtLeastOneSpecialCharacter ? "#d51616ff" : "#4E5869"}}>Must contain one special character</span>
            </li>
        </ul>
    )
}

export default PasswordRule;
