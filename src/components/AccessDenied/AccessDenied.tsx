'use client'
import React, { useEffect } from 'react';
import { useAppConfig } from '@/app/context/AppConfigContext';
import { useGlobalStore } from '@/stores/useGlobalState';
import { useRouter } from 'next/navigation';

type AccessDeniedType = {
    route: string;
    title?: any;
    message?: any;
}
 
const AccessDenied: React.FC<AccessDeniedType> = ({ route, title, message }: any) => {
    const { setAutomaticErrorData } = useGlobalStore();
    const router = useRouter();
    useEffect(() => {
        router.push(route);
        // router.back();
        setAutomaticErrorData({
            // title: title || "Access Denied!",
            title: title || "Error!",
            isClose: true,
            message: message || "You don't have permission to access this item. Please contact your administrator.",
        });
    }, [route]);

    return  null;
}

export default AccessDenied;
