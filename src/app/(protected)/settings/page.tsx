import React from "react";
// import Image from "next/image";
// import styles from "@/styles/protected.module.scss";
// import Link from "next/link";
// import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import CustomInnerLayout from "@/components/Layout/CustomInnerLayout/CustomInnerLayout";
import icons from "@/constants/icons";
// import SettingsLayout from "@/components/Settings/SettingsLayout";
import GeneralSettings from "@/components/Settings/TabComponents/GeneralSettings/GeneralSettings";
import SettingsWrapper from "@/components/Settings/SettingsWrapper";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import Link from "next/link";

type SettingsPageProps = {
    // children?: any;
    // device?: string;
};

export const metadata = {
  title: "Settings | TrueParser", // This sets the tab title
};


const Main: React.FC<SettingsPageProps> = async ({ }: any) => {
  
  try { 
    const cookieStore = cookies();
    // const userAgent = (await headers()).get('user-agent') || '';
    const accessToken = (await cookieStore).get('accessToken')?.value;
    // const isMobile = /Mobile|Android|iPhone|iPod/i.test(userAgent);
    // const isTablet = /iPad|Tablet/i.test(userAgent);

    const tenant_name = (await cookieStore).get('tenantName')?.value;
    // console.log("Access Token:", accessToken); // server-side only
    const headers: any = {
      "Content-Type": "application/json",
      'Authorization': `Bearer ${accessToken}`,
    };
    if(tenant_name){
      headers["__tenant"] = tenant_name;
    }
    
    // console.log({ endpoint: `/api/setting-management/timezone/timezones`, method: "GET" });
    // // You can add any additional logic here if needed
    const { data: all_time_zones } = await TrueParserApi({
      method: 'GET',
      url: `/api/setting-management/timezone/timezones`, // Replace with actual endpoint
      headers: headers,
    });    
    
    // console.log({ endpoint: `/api/setting-management/timezone`, method: "GET" });
    const { data: current_time_zone } = await TrueParserApi({
      method: 'GET',
      url: `/api/setting-management/timezone`, // Replace with actual endpoint
      headers: headers,
    });
    
    // console.log({ endpoint: `/api/setting-management/emailing`, method: "GET" });
    let emailing_settings: any = {};
    if (!tenant_name) {
      const { data: emailing_settings_data } = await TrueParserApi({
        method: 'GET',
        url: `/api/setting-management/emailing`, // Replace with actual endpoint
        headers: headers,
      });
      emailing_settings = emailing_settings_data;
    }
    // console.log("Data fetched successfully:", { all_time_zones, current_time_zone });

    return (
      <React.Fragment>
        <CustomInnerLayout
          // parent_data={{ title: "Settings", route: "/settings" }}
          parent_data={{
            title: <div className="inner-header-title">
              <Link href={"/settings"}>Settings</Link>
            </div>,
          }}
          // rightButton={{title: "Add", value: "Create", btn_icon: icons.add_btn_plus}}
        >
          <SettingsWrapper>
            <GeneralSettings
              all_time_zones={all_time_zones} // all_time_zones
              incoming_time_zone={current_time_zone}
              emailing_settings={emailing_settings}
            />
          </SettingsWrapper>
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in General settings page ===');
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
      <React.Fragment>
        <CustomInnerLayout parent_data={{title: "Settings", route: "/settings"}}>
          <SettingsWrapper>
            <GeneralSettings/>
          </SettingsWrapper>
        </CustomInnerLayout>
      </React.Fragment>
    );
  }
}

export default Main;

