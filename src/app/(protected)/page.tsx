import React from "react";
// import Image from "next/image";
// import styles from "@/styles/protected.module.scss";
// import Link from "next/link";
import {
  cookies,
  // headers
} from "next/headers";
// import { redirect } from "next/navigation";
import CustomInnerLayout from "@/components/Layout/CustomInnerLayout/CustomInnerLayout";
import icons from "@/constants/icons";
import Dashboard from "@/components/Dashboard/Dashboard";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { generalizeData } from "@/utils/services/generalization/generalizeData";

type DashboardPageProps = {
    // children?: any;
    // device?: string;
};

export const metadata = {
  title: "Dashboard | TrueParser", // This sets the tab title
};

const Main: React.FC<DashboardPageProps> = async ({ }: any) => {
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
    //   endpoint: [
      // `/api/app/tenant-application/application-lookup`,
      // `${process.env.NEXT_PARSER_API_URL}/api/v1/usage/dashboard`,
    // ],
    //   method: "GET",
    //   // headers
    // });
    // ===== X ======
    // let app_data = null;
    // let recent_jobs = [];
    // if (tenant_name) {      
    //   const { data: app_data_details } = await TrueParserApi({
    //     method: 'GET',
    //     url: `/api/app/tenant-application/application-lookup`, // Replace with actual endpoint
    //     headers: headers,
    //   });
    //   app_data = app_data_details;
      
      
    //   if (app_data_details?.length) {
    //     const { data: recent_jobs_data } = await TrueParserApi({
    //       method: 'GET',
    //       url: `${process.env.NEXT_PARSER_API_URL}/api/v1/usage/dashboard`, // Replace with actual endpoint
    //       headers: headers,
    //     });
    //     recent_jobs = recent_jobs_data?.apps?.map((job: any) => {
    //         const found_app = app_data_details?.find((app: any) => app?.id === job?.appId);                        
    //         return {
    //             appName: generalizeData(found_app, "displayName"),
    //             ...job,
    //         }
    //     });
    //     // console.log({ app_data_details, recent_jobs });
    //   }
    //   // select_tag_list = license_region_data?.items;
    // }
    
    // console.log({recent_jobs, accessToken});
    
    return (
      <React.Fragment>
        <CustomInnerLayout
          parent_data={{title: "Dashboard", route: "/"}}
          rightButton={null}
        >
          <Dashboard
            tenantName={tenant_name}
            // all_recent_jobs={recent_jobs}
            // availableTenantAppList={app_data}
          />
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in Dashboard page ===');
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
    return (
      <React.Fragment>
        <CustomInnerLayout
          parent_data={{title: "Dashboard", route: "/"}}
          rightButton={null}
        >
          <Dashboard/>
        </CustomInnerLayout>
      </React.Fragment>
    );
  }
}

export default Main;
