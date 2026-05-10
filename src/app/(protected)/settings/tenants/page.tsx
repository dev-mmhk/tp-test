import React from "react";
import CustomInnerLayout from "@/components/Layout/CustomInnerLayout/CustomInnerLayout";
import icons from "@/constants/icons";
import SettingsWrapper from "@/components/Settings/SettingsWrapper";
import Link from "next/link";
import Image from "next/image";
import TenantSettings from "@/components/Settings/TabComponents/Tenants/TenantSettings";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { cookies, headers } from "next/headers";
import AccessDenied from "@/components/AccessDenied/AccessDenied";

type TenantSettingsPageProps = {
    // children?: any;
    // device?: string;
};

export const metadata = {
  title: "Tenant Settings | TrueParser", // This sets the tab title
};


const Main: React.FC<TenantSettingsPageProps> = async ({ }: any) => {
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

    // console.log({ 
    //   endpoint: "/api/app/custom-tenant/tenants-with-status?skipCount={0}&maxResultCount={10}",
    //   method: "GET",
    //   // headers
    // });
    
    // // You can add any additional logic here if needed
    const { data } = await TrueParserApi({
      method: 'GET',
      url: `/api/app/custom-tenant/tenants-with-status?skipCount=${0}&maxResultCount=${14}`, // Replace with actual endpoint
      headers: headers,
    });
    // console.log({ tenant_list: data });
    
    return (
      <React.Fragment>
        <CustomInnerLayout
          parent_data={{
            title: <div className="inner-header-title">
              <Link href={"/settings"}>Settings</Link>
              <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
              <h2>{`Tenants`}</h2>
            </div>,
          }}
          // rightButton={null}
          // rightButton={{title: "Add", value: "Add", btn_icon: icons.add_btn_plus}}
        >
          <SettingsWrapper>
            <TenantSettings tenant_user_data={data} />
          </SettingsWrapper>
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in Tenant settings page ===', {referer});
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
    // const { message } = error?.response?.data?.error;
    // if (error?.response?.status === 403) {
    //   return <AccessDenied route={referer} title={""} message={message || ""} />
    // }
    // return (
    //   <React.Fragment>
    //       <CustomInnerLayout
    //         parent_data={{
    //           title: <div className="inner-header-title">
    //             <Link href={"/settings"}>Settings</Link>
    //             <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
    //             <h2>{`Tenants`}</h2>
    //           </div>,
    //         }}
    //         // rightButton={{title: "Add", value: "Add", btn_icon: icons.add_btn_plus}}
    //         error_data={{
    //           status: error?.response?.status,
    //           title: "Error!",
    //           message: error?.response?.data?.error?.message || error?.message
    //         }}
    //       >
    //         <SettingsWrapper>
    //           <div className={'failed-to-load'} style={{height: '100%'}}>
    //             <h1>Failed to load tenant data</h1>
    //           </div>
    //         </SettingsWrapper>
    //       </CustomInnerLayout>
    //     </React.Fragment>
    // );
  }
}

export default Main;


