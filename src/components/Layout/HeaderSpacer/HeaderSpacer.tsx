"use client"
import React, { useEffect } from 'react';
import AuthUser from './AuthUser/AuthUser';
import Notification from './Notification/Notification';
// import Development from './Development/Development';
// import { useGlobalStore } from '@/stores/useGlobalState';

const HeaderSpacer: React.FC<any> = ({ }: any) => {
    return (
        <React.Fragment>
            {/* <Development/> */}
            <Notification/>
            <AuthUser/>
        </React.Fragment>
    )
}

export default HeaderSpacer;
