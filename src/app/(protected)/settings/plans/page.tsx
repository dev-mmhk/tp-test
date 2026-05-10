import React from "react";
// import { redirect } from "next/navigation";
import CustomInnerLayout from "@/components/Layout/CustomInnerLayout/CustomInnerLayout";
import icons from "@/constants/icons";
import SettingsWrapper from "@/components/Settings/SettingsWrapper";
import Link from "next/link";
import Image from "next/image";
import { cookies, headers } from "next/headers";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import AccessDenied from "@/components/AccessDenied/AccessDenied";
import Plans from "@/components/Settings/TabComponents/Plans/Plans";

type PlanSettingsPageProps = {
    // children?: any;
    // device?: string;
};

export const metadata = {
  title: "Plan Settings | TrueParser", // This sets the tab title
};


const Main: React.FC<PlanSettingsPageProps> = async ({ }: any) => {
  const headersList = await headers();
  const referer = headersList.get("referer") || "/settings";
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

    
    // // You can add any additional logic here if needed
    // console.log({
    //   endpoint: [`/api/app/plan`, `/api/app/tenant-key/key-history`],
    //   method: "GET",
    //   // headers
    // });

    const { data: plan_data } = await TrueParserApi({
      method: 'GET',
      url: `/api/app/plan?skipCount=${0}&maxResultCount=${13}`, // Replace with actual endpoint
      headers: headers,
    });
    
    // console.log({ plan_data });

    return (
      <React.Fragment>
        <CustomInnerLayout
          parent_data={{
            title: <div className="inner-header-title">
              <Link href={"/settings"}>Settings</Link>
              <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
              <h2>{`Plans`}</h2>
            </div>,
          }}
          // permission_key={"ControlPlanePermissions.Plans.Create"}
          rightButton={{title: "Add Plan", value: "Add Plan", btn_icon: icons.add_btn_plus}}
        >
          <SettingsWrapper>
            <Plans plan_data={plan_data || []} />
          </SettingsWrapper>
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in Plan settings page ===');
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
    //     <CustomInnerLayout
    //       parent_data={{
    //         title: <div className="inner-header-title">
    //           <Link href={"/settings"}>Settings</Link>
    //           <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
    //           <h2>{`Plans`}</h2>
    //         </div>,
    //       }}
    //       // rightButton={{title: "Add Plan", value: "Add Plan", btn_icon: icons.add_btn_plus}}
    //       error_data={{
    //         status: error?.response?.status,
    //         title: "Error!",
    //         message: error?.response?.data?.error?.message || error?.message
    //       }}
    //     >
    //       <SettingsWrapper>
    //         <div className={'failed-to-load'} style={{height: '100%'}}>
    //           <h1>Failed to load plan data</h1>
    //         </div>
    //       </SettingsWrapper>
    //     </CustomInnerLayout>
    //   </React.Fragment>
    // );
  }
}

export default Main;