import React from "react";
import { cookies, headers } from "next/headers";
import CustomInnerLayout from "@/components/Layout/CustomInnerLayout/CustomInnerLayout";
import icons from "@/constants/icons";
import LicenseRegions from "@/components/LicenseRegions/LicenseRegions";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import AccessDenied from "@/components/AccessDenied/AccessDenied";
import { license_regions_metadata } from "@/constants/metadata/license-regions";

type LicenseRegionsPageProps = {
    // children?: any;
    // device?: string;
};

export const metadata = license_regions_metadata;


const Main: React.FC<LicenseRegionsPageProps> = async ({ }: any) => {
  const headersList = await headers();
  const referer = headersList.get("referer") || "/";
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
    //   endpoint: `/api/app/license-region/active-regions`,
    //   method: "GET",
    //   // headers
    // });

    const { data: license_region_data } = await TrueParserApi({
      method: 'GET',
      url: `/api/app/license-region?skipCount=${0}&maxResultCount=${14}`, // Replace with actual endpoint
      headers: headers,
    });
    // console.log({license_region_data});
    return (
      <React.Fragment>
        <CustomInnerLayout
          parent_data={{ title: "License Regions", route: "/" }}
          is_only_for_host={true}
          rightButton={{title: "Add Region", value: "Add Region", btn_icon: icons.add_btn_plus}}
        >
          <LicenseRegions license_region_data={license_region_data || []} />
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in License Regions page ===');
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
  }
}

export default Main;

