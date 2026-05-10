'use client'
import React from 'react';
import icons from '@/constants/icons';
import Image from 'next/image';
import "./AppTitleLogo.scss";
// import app from '@/constants/app.details';
const ProtectedLogo: React.FC<any> = ({}: any) => {
    return (
        <Image
            src={icons.app_logo}
            alt="Logo"
            width={153}
            height={30}
        />
    )
}

export default ProtectedLogo;
