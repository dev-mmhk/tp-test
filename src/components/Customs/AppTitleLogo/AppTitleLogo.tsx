'use client'
import React from 'react';
import icons from '@/constants/icons';
import Image from 'next/image';
import "./AppTitleLogo.scss";
// import app from '@/constants/app.details';
const AppTitleLogo: React.FC<any> = ({app_icon}: any) => {
    return (
        <div className={"logo-title"}>
            <Image
              className={"logo-image"}
              src={app_icon || icons.auth_app_logo}
              alt="Logo"
              width={203}
              height={40}
            />
            {/* <h1>{app.title}</h1> */}
        </div>
    )
}

export default AppTitleLogo;
