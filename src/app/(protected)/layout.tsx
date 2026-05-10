import React from "react";
import styles from "@/styles/protected.module.scss";
import Image from "next/image";
import HeaderSpacer from "@/components/Layout/HeaderSpacer/HeaderSpacer";
import MobileMenuBar from "@/components/Layout/MobileMenuBar/MobileMenuBar";
import LeftSideBar from "@/components/Layout/LeftSideBar/LeftSideBar";
import icons from "@/constants/icons";
import { cookies } from "next/headers";
import { decodeJwt } from "jose";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { AppConfigProvider } from "../context/AppConfigContext";
import ProtectedLogo from "@/components/Customs/AppTitleLogo/ProtectedLogo";
import MotionPagination from "@/components/Customs/MotionPagination/MotionPagination";
export const dynamic = "force-dynamic";          // ❤️ enables dynamic rendering
export const revalidate = 0;                     // ❤️ no ISR at all
export const fetchCache = "force-no-store";      // ❤️ no fetch caching either
export const metadata = {
  title: "TrueParser",
  description: "Developed by Sreekanth & MMHK",
  icons: {
    icon: icons.fav_icon, // Path to your icon in /public
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = cookies();
  const accessToken = (await cookieStore).get("accessToken")?.value;
  let user_info: any = null;
  if (accessToken) {
    user_info = decodeJwt(accessToken)
  }
  try {
    const tenant_name = (await cookieStore).get('tenantName')?.value;
    // console.log("Access Token:", accessToken); // server-side only
    const headers: any = {
      "Content-Type": "application/json",
      'Authorization': `Bearer ${accessToken}`,
    };
    if(tenant_name){
      headers["__tenant"] = tenant_name;
    }

    // // some records are required in other's screen 
    // ====== getting app config ============
    const { data: app_config_data } = await TrueParserApi.get("/api/app/user-config", { headers: headers });
    // console.log({ app_config_data });
    // ====== getting app config ============
    const { data: profile_data } = await TrueParserApi({
      method: 'GET',
      url: `/api/account/my-profile`, // Replace with actual endpoint
      headers: headers,
    });
    // console.log({
    //   user_info, profile_data,
    //   // headers
    // });
    
    // console.log({
    //   route: "/protected/layout",
    //   endpoints: [
    //     "/api/account/my-profile",
    //     "/api/abp/application-configuration",
    //     `/api/permission-management/permissions?providerName=U&providerKey=${user_info?.sub}`
    //   ],
    //   // profile_data,
    //   // user_info,
    // });
    
    return (
      <AppConfigProvider app_config_data={app_config_data} profile_data={profile_data} user_info={user_info}> 
        <main className={styles["protected-layout"]}>
          <div className={styles["layout-header"]}>
            <div className={styles["logo-container"]}>
              <div className={styles["mobile-menu-bar"]}>
                <MobileMenuBar />
              </div>
              <div className={styles["logo-title-container"]}>
                <ProtectedLogo/>
              </div>
            </div>
            <div className={styles["header-spacers"]}><HeaderSpacer/></div>
          </div>
          <div className={styles["layout-container"]}>
            <div className={styles["layout-sidebar"]}>
              <LeftSideBar/>
            </div>
            <div className={styles["layout-content"]}>
              {children}
            </div>
          </div>
        </main>
      </AppConfigProvider>
      
    );
  } catch (error: any) {
    console.log('=== ERROR DEBUG in Protected Layout ===');
    // console.log('Error type:', error?.constructor?.name);
    // console.log('Error message:', error?.message);
    // if (error.response) {
    //     console.log('Response status:', error?.response?.status);
    //     console.log('Response headers:', error?.response?.headers);
    //     console.log('Response data:', error?.response?.data);
    //     console.log('Response config:', {
    //         url: error?.response.config.url, method: error?.response.config.method, headers: error?.response.config.headers, data: error?.response.config.data
    //     });
    // }
    // console.log('==================');
    return (
      <AppConfigProvider user_info={user_info}>
        <main className={styles["protected-layout"]}>
          <div className={styles["layout-header"]}>
            <div className={styles["logo-container"]}>
              <div className={styles["mobile-menu-bar"]}>
                <MobileMenuBar/>
              </div>
              <div className={styles["logo-title"]}>
                <Image
                  className={styles["logo-image"]}
                  src={icons.app_logo}
                  alt="TrueParser Logo"
                  width={16}
                  height={16}
                />
                <h1>TrueParser</h1>
              </div>
            </div>
            <div className={styles["header-spacers"]}><HeaderSpacer/></div>
          </div>
          <div className={styles["layout-container"]}>
            <div className={styles["layout-sidebar"]}>
              <LeftSideBar/>
            </div>
            <div className={styles["layout-content"]}>
              {children}
            </div>
          </div>
        </main>
      </AppConfigProvider>
    );
  }
}
