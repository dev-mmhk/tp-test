import React from "react";
import CustomInnerLayout from "@/components/Layout/CustomInnerLayout/CustomInnerLayout";
import icons from "@/constants/icons";
import ProfileWrapper from "@/components/Profile/ProfileWrapper";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { cookies } from "next/headers";
import AccessDenied from "@/components/AccessDenied/AccessDenied";

type Props = {
    // children?: any;
    // device?: string;
};

export const metadata = {
    title: "User Profile", // This sets the tab title
};

const Main: React.FC<Props> = async ({ }: any) => {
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

    return (
      <React.Fragment>
        <CustomInnerLayout
          parent_data={{title: "User Profile", route: "/profile"}}
          // rightButton={{title: "Add", value: "Add", btn_icon: icons.add_btn_plus}}
        >
          <ProfileWrapper />
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in Profile settings page ===');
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
    if (error?.response?.status === 403) {
      return <AccessDenied route="/" title={""} message={""} />
    }
    return (
      <React.Fragment>
        <CustomInnerLayout
          parent_data={{title: "User Profile", route: "/profile"}}
          error_data={{
            status: error?.response?.status,
            title: "Error!",
            message: error?.response?.data?.error?.message || error?.message
          }}
        >
          <ProfileWrapper/>
        </CustomInnerLayout>
      </React.Fragment>
    );
  }
}

export default Main;