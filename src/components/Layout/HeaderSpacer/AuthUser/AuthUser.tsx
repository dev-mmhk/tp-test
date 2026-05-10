'use client';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { getImageByName } from '@/utils/services/image/image-service';
import Dropdown from '@/components/Customs/Dropdown/Dropdown';
import './AuthUser.scss';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { overlay_auth_profile_menu } from '@/constants/menu';
// import { decodeJwt } from 'jose/jwt/decode';
import { useAppConfig } from '@/app/context/AppConfigContext';
import { useAuthStore } from '@/stores/useAuthState';
import { generalizeData } from '@/utils/services/generalization/generalizeData';
import { matchRoute } from '@/utils/server';

const AuthUser: React.FC<any> = ({ }: any) => {
    const { auth_user } = useAppConfig();
    const { auth_user: user_info } = useAuthStore();
    const [showDropdown, setShowDropdown] = useState(false);
    const router = useRouter();
    const pathname = usePathname();
    // useEffect(() => {
    //     console.log({ auth_user, user_info });
    // }, [auth_user, user_info]);

    const handleSignOut = async() => {
        // write your code here
        try{
            const { status } = await axios.post("/api/auth/signout", {});
            if (status === 200) {
                setShowDropdown(false);
                router.push("/signin");
            }
        } catch(err: any){
            console.log("Failed signout");
        }

    };

    const handlePageChange = (route: any) => {        
        if (route !== "/signout") {
            setShowDropdown(false);
            router.push(route);
        } else {
            handleSignOut();
        }
    };

    // const matchRoute = (pathname: string, pattern: string) => {
    //     // Direct match (no params)
    //     if (!pattern.includes(":")) return pathname === pattern;

    //     // Dynamic matching
    //     const regex = new RegExp("^" + pattern.replace(/:\w+/g, "[^/]+") + "$");
    //     return regex.test(pathname);
    // };

    const overlay_content = (
        <div className='overlay-dropdown-container'>
            <div className="user-info">
                <Image src={getImageByName(generalizeData(auth_user, "preferred_username"))} height={42} width={42} alt='User Avatar' />
                <div className="user-details">
                    <h1 style={{textTransform: 'capitalize'}}>{generalizeData(auth_user, "preferred_username")}</h1>
                    <p title={user_info?.email}>{user_info?.email}</p>
                </div>
            </div>
            {
                overlay_auth_profile_menu?.map((item: any, idx: number) => {
                    const isActive = item.key.some((pattern: string) =>
                        matchRoute(pathname, pattern)
                    );
                    
                    return (
                        <div key={idx} className={`menu-item ${isActive ? "active" : ""}`}
                            onClick={() => handlePageChange(item?.key[0])}
                        >
                            <Image
                                src={item?.icon}
                                height={20}
                                width={20}
                                alt={item?.title}
                            />
                            <p>{item?.title}</p>
                        </div>
                    )
                })
            }
        </div>
    );

    // console.log({auth_user});
    
    return (
        <Dropdown
            isOpen={showDropdown}
            onToggle={setShowDropdown}
            showArrow
            arrowIcon={null}
            maxHeight={400}   // enable scroll after 400px
            // width={275}
            position="right-bottom"
            className=''
            triggerClassName=""
            overlay={overlay_content}
        >
            <div className='auth-user'>
                <Image src={getImageByName(auth_user?.preferred_username)} height={40} width={40} alt='User Avatar' />
                {/* <Image src={getImageByName(auth_user?.userName)} height={40} width={40} alt='User Avatar' /> */}
            </div>
        </Dropdown>
    )
}

export default AuthUser;
