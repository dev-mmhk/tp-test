'use client';
import React, { useState } from 'react';
import './MobileMenuBar.scss';
import Image from 'next/image';
import icons from '@/constants/icons';
import Drawer from '@/components/Customs/Drawer/Drawer';
import { layout_left_side_menu } from '@/constants/menu';
import { usePathname, useRouter } from 'next/navigation';
import { useAppConfig } from '@/app/context/AppConfigContext';
// import { getGrantedPolicies } from '@/utils/services/auth/accountService';
// import { generalizeData } from '@/utils/services/generalization/generalizeData';
import PermissionCheckWrapper from '@/components/PermissionCheckWrapper/PermissionCheckWrapper';
import { matchRoute } from '@/utils/server';
import ProtectedLogo from '@/components/Customs/AppTitleLogo/ProtectedLogo';
import { getPermittedMenu } from '@/utils/services/commonServices';

const MobileMenuBar: React.FC<any> = () => {
    const { app_config_data, auth_user } = useAppConfig();
    const [openDrawer, setOpenDrawer] = useState(false);
    const activePath = usePathname();
    const menu: any[] = getPermittedMenu(app_config_data, auth_user);
    
    const [openMenu, setOpenMenu] = useState<number | null>(null);
    const toggleMenu = (item: any, hasTabs: boolean) => {
        if (!hasTabs) {
            handlePageRoute(item?.key[0]);
            return;
        };
        setOpenMenu(openMenu === item?.id ? null : item?.id);
    };
    const router = useRouter();
    const handlePageRoute = (route: any) => {
        router.push(route);
        handleClose();
    };

    const handleClose = () => {
        // setOpenMenu(null);
        setOpenDrawer(false)
    };

    // const matchRoute = (pathname: string, pattern: string) => {
    //     // Direct match (no params)
    //     if (!pattern.includes(":")) return pathname === pattern;

    //     // Dynamic matching
    //     const regex = new RegExp("^" + pattern.replace(/:\w+/g, "[^/]+") + "$");
    //     return regex.test(pathname);
    // };

    return (
        <React.Fragment>
            <Image
                src={icons.hamburger}
                onClick={() => setOpenDrawer(true)}
                alt='notification'
                height={24}
                width={20}
            />

            <Drawer
                isOpen={openDrawer}
                onClose={() => handleClose()}
                width="300px"
                maxWidth="95%"
                position="left"
            >
                <div className='mobile-menu-container'>
                    <div className="header">
                        <ProtectedLogo/>
                        <div className={"close"}>
                            <Image
                                onClick={() => handleClose()}
                                src={icons.circle_fill_cross}
                                alt="cross"
                                width={22}
                                height={22}
                            />
                        </div>
                    </div>
                    <div className="body">
                        <div className="sidebar">
                            {
                                menu.map((item: any) => {
                                    const isOpen = openMenu === item.id;
                                    const hasTabs = item?.tabs.length > 0;

                                    const isActive = item.key.some((pattern: string) =>
                                        matchRoute(activePath, pattern)
                                    );

                                    const isActiveParent =
                                        isActive ||
                                        item.tabs.some((t: any) => t.path === activePath);

                                    return (
                                        <div key={item.id} className="sidebar-item">
                                            
                                            {/* PARENT MENU */}
                                            <div
                                                className={`menu-parent`}
                                                onClick={() => toggleMenu(item, hasTabs)}
                                            >
                                                <div className={`menu-icon ${isActiveParent ? "active" : ""}`}>
                                                    <Image
                                                        src={item.icon}
                                                        alt={`menu-icon`}
                                                        width={22}
                                                        height={22}
                                                    />
                                                </div>

                                                <p className="menu-title">{item.title}</p>

                                                {hasTabs && (
                                                    <Image
                                                        className={`menu-arrow ${isOpen ? "rotate" : ""}`}
                                                        src={icons.drop_down_arrow}
                                                        width={16} height={12}
                                                        alt="dropdown-arrow"
                                                    />

                                                )}
                                            </div>

                                            {/* CHILD TABS */}
                                            {hasTabs && (
                                                <div className={`menu-children ${isOpen ? "open" : ""}`}>
                                                    <div className="menu-child-container">
                                                        {
                                                            item.tabs.map((tab: any) => {
                                                                return (
                                                                    <PermissionCheckWrapper
                                                                        key={tab?.path}
                                                                        auth_user={auth_user}
                                                                        permissionName={tab?.permission_key}
                                                                        from={"MobileMenuBar"}
                                                                    >
                                                                        <div className={`menu-child ${tab.path === activePath ? "active-child" : ""}`}
                                                                            onClick={() => handlePageRoute(tab.path)}
                                                                        >
                                                                            {tab.title}
                                                                        </div>
                                                                    </PermissionCheckWrapper>
                                                                )
                                                            })
                                                        }
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            }
                        </div>
                    </div>
                </div>
            </Drawer>
        </React.Fragment>
    )
}

export default MobileMenuBar;
