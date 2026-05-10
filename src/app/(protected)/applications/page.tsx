import React from "react";
import CustomInnerLayout from "@/components/Layout/CustomInnerLayout/CustomInnerLayout";
import icons from "@/constants/icons";
import Applications from "@/components/Applications/Applications";
import { cookies, headers } from "next/headers";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import AccessDenied from "@/components/AccessDenied/AccessDenied";
// import { redirect } from "next/navigation";

type Props = {
    // children?: any;
    // device?: string;
};

export const metadata = {
  title: "Applications", // This sets the tab title
};

const Main: React.FC<Props> = async ({ }: any) => {
  const cookieStore = cookies();
  const headersList = await headers();
  const referer = headersList.get("referer") || "/";

  try { 
    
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
    
    let app_data = null;
    // let select_tag_list = [];
    if (tenant_name) {      
      const { data: app_data_details } = await TrueParserApi({
        method: 'GET',
        url: `/api/app/tenant-application/available-applications?skipCount=${0}&maxResultCount=${14}`, // Replace with actual endpoint
        headers: headers,
      });
      app_data = app_data_details;      
      // const { data: license_region_data } = await TrueParserApi({
      //   method: 'GET',
      //   url: `/api/app/license-region`, // Replace with actual endpoint
      //   // url: `/api/app/license-region?skipCount=${0}&maxResultCount=${14}`, // Replace with actual endpoint
      //   headers: headers,
      // });
      // select_tag_list = license_region_data?.items;
    } else {
      // application type will be selected tag list
      const { data: app_data_details } = await TrueParserApi({
        method: 'GET',
        url: `/api/app/host-application/host-applications?skipCount=${0}&maxResultCount=${14}`, // Replace with actual endpoint
        headers: headers,
      });
      app_data = app_data_details;
    }
    // console.log({ app_data, select_tag_list });
    
    return (
      <React.Fragment>
        <CustomInnerLayout
          parent_data={{ title: "Applications", route: "/application" }}
          // permission_key={"ControlPlane.ApplicationManagement.Create"}
          rightButton={{title: "Add Application", value: "Create Application", btn_icon: icons.add_btn_plus}}
        >
          <Applications app_data={app_data} />
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log(`=== ERROR DEBUG in Applications List page === ${referer}`);
    console.log('Error type:', error?.constructor?.name);
    console.log('Error message:', error?.message);
    if (error?.response) {
        console.log('Response status:', error?.response?.status);
        console.log('Response headers:', error?.response?.headers);
        console.log('Response data:', error?.response?.data);
        console.log('Response config:', {
            url: error?.response.config.url, method: error?.response.config.method, headers: error?.response.config.headers, data: error?.response.config.data
        });
    }
    console.log('==================');
    const { message } = error?.response?.data?.error || {};
    return <AccessDenied route={referer} title={""} message={message || ""} />
    // const { message } = error?.response?.data?.error;
    // if (error?.response?.status === 403) {
    //   return <AccessDenied route={referer} title={""} message={message || ""} />
    // }
    // return (
    //   <React.Fragment>
    //     <CustomInnerLayout
    //       parent_data={{title: "Applications", route: "/application"}}
    //       // permission_key={"ControlPlane.ApplicationManagement.Create"}
    //       is_only_for_host={"host"} // it should be removed
    //       rightButton={{title: "Add Application", value: "Create Application", btn_icon: icons.add_btn_plus}}
    //     >
    //       <Applications
    //         // it is required to show 
    //         // error_data={{
    //         //   status: error?.response?.status,
    //         //   title: "Error!",
    //         //   message: error?.response?.data?.error?.message || error?.message
    //         // }}
    //       />
    //     </CustomInnerLayout>
    //   </React.Fragment>
    // );
  }
}

export default Main;