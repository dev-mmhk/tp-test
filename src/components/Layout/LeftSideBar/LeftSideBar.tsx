'use client'
import React, { useEffect } from 'react';
import './LeftSideBar.scss';
import { layout_left_side_menu } from '@/constants/menu';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { matchRoute } from '@/utils/server';
import { getGrantedPolicies } from '@/utils/services/auth/accountService';
import { useAppConfig } from '@/app/context/AppConfigContext';
import { getPermittedMenu } from '@/utils/services/commonServices';

const LeftSideBar: React.FC = () => {
    const { app_config_data, auth_user } = useAppConfig();
    // const menu: any[] = layout_left_side_menu;
    const menu: any[] = getPermittedMenu(app_config_data, auth_user);

    const pathname = usePathname();
    const router = useRouter();
    const handlePageRoute = (route: any) => {
        router.push(route);
    };

    // const matchRoute = (pathname: string, pattern: string) => {
    //     // Direct match (no params)
        
    //     if (!pattern.includes(":")) return pathname === pattern;

    //     // Dynamic matching
    //     const regex = new RegExp("^" + pattern.replace(/:\w+/g, "[^/]+") + "$");
    //     return regex.test(pathname);
    // };

    return (
        <div className="side-bar-container">
            <div className="main-menu">
                {
                    menu?.map((item: any) => {
                        const isActive = item.key.some((pattern: string) =>
                            matchRoute(pathname, pattern)
                        );
                        // const isActive = item.key.includes(pathname);   // 👈 match route
                        return (
                            <div key={item.id}
                                onClick={() => { handlePageRoute(item?.key[0]) }}
                                className={`menu-item ${isActive ? "active" : ""}`}
                                title={item?.title}
                            >
                                <Image
                                    src={item?.icon}
                                    alt={item?.title}
                                    width={18}
                                    height={18}
                                />
                            </div>
                        )
                    })
                }
            </div>
        </div>
    )
}

export default LeftSideBar;
