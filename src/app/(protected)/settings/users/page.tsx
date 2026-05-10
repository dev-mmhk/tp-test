import React from "react";
import CustomInnerLayout from "@/components/Layout/CustomInnerLayout/CustomInnerLayout";
import icons from "@/constants/icons";
import UserSettings from "@/components/Settings/TabComponents/Users/UserSettings";
import SettingsWrapper from "@/components/Settings/SettingsWrapper";
import Link from "next/link";
import Image from "next/image";
import { cookies, headers } from "next/headers";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import AccessDenied from "@/components/AccessDenied/AccessDenied";

type UserSettingsPageProps = {
    // children?: any;
    // device?: string;
};

export const metadata = {
  title: "User Settings | TrueParser", // This sets the tab title
};


const Main: React.FC<UserSettingsPageProps> = async ({ }: any) => {
  const headersList = await headers();
  const referer = headersList.get("referer") || "/settings";
  try { 
    const cookieStore = cookies();
    const accessToken = (await cookieStore).get('accessToken')?.value;
    // const userAgent = (await headers()).get('user-agent') || '';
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
    // // You can add any additional logic here if needed
    const { data } = await TrueParserApi({
      method: 'GET',
      url: `/api/app/custom-account/users-with-roles?skipCount=${0}&maxResultCount=${14}`, // Replace with actual endpoint
      headers: headers,
    });

    // console.log({user_data: data?.items});
    
    // // some records are required in other's screen 
    // as: role_list is required in user-settings dropdown role-list
    // ========= getting role_list ==========
    // const { data: role_list } = await TrueParserApi({
    //   method: 'GET',
    //   url: `/api/identity/roles/all?skipCount=${0}&maxResultCount=${100000}`, // Replace with actual endpoint
    //   headers: headers,
    // });
    // console.log({ role_list });
    // ========= getting role_list ==========
    
    // console.log({
    //   method: 'GET',
    //   endpoint: `/api/app/custom-account/users-with-roles?skipCount=${0}&maxResultCount=${14}`,
    //   // headers
    // });
    
    return (
      <React.Fragment>
        <CustomInnerLayout
          parent_data={{
            title: <div className="inner-header-title">
              <Link href={"/settings"}>Settings</Link>
              <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
              <h2>{`Users`}</h2>
            </div>,
          }}
          // permission_key={"ControlPlane.UserInvitations.Create"}
          rightButton={{title: "Invite User", value: "Invite User", btn_icon: icons.add_btn_plus}}
        >
          <SettingsWrapper>
            <UserSettings user_data={data}
              // role_list={role_list?.items}
            />
          </SettingsWrapper>
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in User settings page ===');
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
    const { message } = error?.response?.data?.error || {};
    return <AccessDenied route={referer} title={""} message={message || ""} />
    // if (error?.response?.status === 403) {
    // }
    // return (
    //   <React.Fragment>
    //     <CustomInnerLayout
    //       parent_data={{
    //         title: <div className="inner-header-title">
    //           <Link href={"/settings"}>Settings</Link>
    //           <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
    //           <h2>{`Users`}</h2>
    //         </div>,
    //       }}
    //       // rightButton={{title: "Invite User", value: "Invite User", btn_icon: icons.add_btn_plus}}
    //       error_data={{
    //         status: error?.response?.status,
    //         title: "Error!",
    //         message: error?.response?.data?.error?.message || error?.message
    //       }}
    //     >
    //       <SettingsWrapper>
    //         <div className={'failed-to-load'} style={{height: '100%'}}>
    //           <h1>Failed to load user data</h1>
    //         </div>
    //       </SettingsWrapper>
    //     </CustomInnerLayout>
    //   </React.Fragment>
    // );
  }
}

export default Main;

