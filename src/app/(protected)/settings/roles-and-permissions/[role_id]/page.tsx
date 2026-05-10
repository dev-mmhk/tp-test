import React from "react";
import { redirect } from "next/navigation";
import CustomInnerLayout from "@/components/Layout/CustomInnerLayout/CustomInnerLayout";
import icons from "@/constants/icons";
// import SettingsWrapper from "@/components/Settings/SettingsWrapper";
// import RulesAndPermissions from "@/components/Settings/TabComponents/RulesAndPermissions/RulesAndPermissions";
import Link from "next/link";
import Image from "next/image";
import RuleAndPermissionDetailsWrapper from "@/components/Settings/TabComponents/RolesAndPermissions/RolesAndPermissionDetails/RoleAndPermissionDetailsWrapper";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { cookies, headers } from "next/headers";
import RoleAndPermissionTitle from "@/components/Settings/TabComponents/RolesAndPermissions/RolesAndPermissionDetails/RoleAndPermissionTitle";
import AccessDenied from "@/components/AccessDenied/AccessDenied";

type SettingsPageProps = {
  params?: { role_id: string };
  // children?: any;
  // device?: string;
};

export const metadata = {
  title: "Roles & Permissions Settings | TrueParser", // This sets the tab title
};


const Main: React.FC<SettingsPageProps> = async ({ params }: any) => {
  const headersList = await headers();
  const referer = headersList.get("referer") || "/settings/roles-and-permissions";
  const cookieStore = cookies();
  const accessToken = (await cookieStore).get("accessToken")?.value;
  const { role_id } = (await params);
  try {
    console.log({ role_id });
    const tenant_name = (await cookieStore).get('tenantName')?.value;
    const headers: any = {
      "Content-Type": "application/json",
      'Authorization': `Bearer ${accessToken}`,
    };
    if(tenant_name){
      headers["__tenant"] = tenant_name;
    }

    // console.log({
    //   endpoint: `/api/identity/roles/{role_id}`,
    //   method: "GET",
    //   // headers
    // });
    // // ❤️ For getting role_data by role_id 
    const { data: role_data } = await TrueParserApi({
      method: 'GET',
      url: `/api/identity/roles/${role_id}`, // Replace with actual endpoint
      headers: headers,
    });

    // console.log({ role_data });
    
    // console.log({
    //   endpoint: `/api/permission-management/permissions?providerName=R&providerKey={role_name}`,
    //   method: "GET",
    //   // headers
    // });
    
    const { data: role_wise_permissions } = await TrueParserApi({
      method: 'GET',
      url: `/api/permission-management/permissions?providerName=R&providerKey=${role_data?.name}`, // Replace with actual endpoint
      headers: headers,
    });
    
    // console.log({role_wise_permissions});

    return (
      <React.Fragment>
        <CustomInnerLayout
          title="Settings"
          parent_data={{
            title: <div className="inner-header-title">
              <Link href={"/settings"}>Settings</Link>
              <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
              <Link className="h2" href={"/settings/roles-and-permissions"}>{`Roles & Permissions`}</Link>
              <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
              <h2><RoleAndPermissionTitle/></h2>
            </div>,
          }}
          // rightButton={{title: "Add Role", value: "Add Role", btn_icon: icons.add_btn_plus}}
        >
          <RuleAndPermissionDetailsWrapper role_data={role_data} role_wise_permissions={role_wise_permissions} />
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in Settings > Role & Permission > Role settings page ===');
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
    // if (error?.response?.status === 403) {
    // }
    return <AccessDenied route={ role_id && referer?.includes("/settings/roles-and-permissions/") ? "/settings" : referer} title={""} message={message || ""} />
    // redirect(role_id ? "/settings/roles-and-permissions" : referer);
  }
}

export default Main;