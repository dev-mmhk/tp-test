import React from "react";
// import { redirect } from "next/navigation";
import CustomInnerLayout from "@/components/Layout/CustomInnerLayout/CustomInnerLayout";
import icons from "@/constants/icons";
import SettingsWrapper from "@/components/Settings/SettingsWrapper";
import RulesAndPermissions from "@/components/Settings/TabComponents/RolesAndPermissions/RolesAndPermissions";
import Link from "next/link";
import Image from "next/image";
import { cookies, headers } from "next/headers";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import AccessDenied from "@/components/AccessDenied/AccessDenied";

type RolesAndPermissionsPageProps = {
    // children?: any;
    // device?: string;
};

export const metadata = {
  title: "Roles & Permissions Settings | TrueParser", // This sets the tab title
};


const Main: React.FC<RolesAndPermissionsPageProps> = async ({ }: any) => {
  const headersList = await headers();
  const referer = headersList.get("referer") || "/settings";
  try{
    const cookieStore = cookies();
    const accessToken = (await cookieStore).get("accessToken")?.value;
    const tenant_name = (await cookieStore).get('tenantName')?.value;
    // console.log("Access Token:", accessToken); // server-side only
    const headers: any = {
      "Content-Type": "application/json",
      'Authorization': `Bearer ${accessToken}`,
    };
    if(tenant_name){
      headers["__tenant"] = tenant_name;
    }

    // console.log({
    //   endpoint: `/api/identity/roles/all`,
    //   method: "GET",
    //   // headers
    // });
    const { data: role_data } = await TrueParserApi({
      method: 'GET',
      url: `/api/identity/roles/all`, // Replace with actual endpoint
      headers: headers,
    });

    // console.log({ role_data, headers });
    // ====== getting app config ============
    // const { data: app_config_data } = await TrueParserApi({
    //   method: "GET",
    //   url: "/api/abp/application-configuration",
    //   headers: headers
    // });
    // console.log({ role_permission: app_config_data?.auth?.grantedPolicies?.["AbpIdentity.Roles"] });
    // if (!app_config_data?.auth?.grantedPolicies?.["AbpIdentity.Roles"]) {
    //   // console.log({line: 56, role_permission: app_config_data?.auth?.grantedPolicies?.["AbpIdentity.Roles"] });
    //   throw Error("403");
    // }
    // ====== getting app config ============
     
    return (
      <React.Fragment>
        <CustomInnerLayout
          title="Settings"
          parent_data={{
            title: <div className="inner-header-title">
              <Link href={"/settings"}>Settings</Link>
              <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
              <h2>{`Roles & Permissions`}</h2>
            </div>,
          }}
          // permission_key={"AbpIdentity.Roles.Create"}
          rightButton={{title: "Add Role", value: "Add Role", btn_icon: icons.add_btn_plus}}
        >
          <SettingsWrapper>
            <RulesAndPermissions role_data={role_data} />
          </SettingsWrapper>
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in Settings > Role & Permission > Role settings page === ', referer);
    console.log('Error type:', error?.constructor?.name);
    console.log('Error message:', error?.message);
    if (error.response) {
        console.log('Response status:', error?.response?.status);
        console.log('Response headers:', error?.response?.headers);
        console.log('Response data:', error?.response?.data);
        console.log('Response config:', {
            url: error?.response.config.url, method: error?.response.config.method, headers: error?.response.config.headers, data: error?.response.config.data
        });
    }
    console.log('==================');
    const { message } = error?.response?.data?.error || {};
    // if (error?.response?.status === 403) {
    // }
    return <AccessDenied route={referer} title={""} message={message || ""} />
    // return (
    //   <CustomInnerLayout
    //       title="Settings"
    //       parent_data={{
    //         title: <div className="inner-header-title">
    //           <Link href={"/settings"}>Settings</Link>
    //           <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
    //           <h2>{`Roles & Permissions`}</h2>
    //         </div>,
    //       }}
    //       // rightButton={{title: "Add Role", value: "Add Role", btn_icon: icons.add_btn_plus}}
    //       error_data={{
    //         status: error?.response?.status,
    //         title: "Error!",
    //         message: error?.response?.data?.error?.message || error?.message
    //       }}
    //     >
    //       <SettingsWrapper>
    //         <div className={'failed-to-load'} style={{height: '100%'}}>
    //           <h1>Failed to load role and permission data</h1>
    //         </div>
    //       </SettingsWrapper>
    //     </CustomInnerLayout>
    // );
  }
}

export default Main;