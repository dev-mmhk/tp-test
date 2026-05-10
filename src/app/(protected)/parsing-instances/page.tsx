import React from "react";
import CustomInnerLayout from "@/components/Layout/CustomInnerLayout/CustomInnerLayout";
import icons from "@/constants/icons";
import { cookies, headers } from "next/headers";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import AccessDenied from "@/components/AccessDenied/AccessDenied";
import ParsingInstance from "@/components/ParsingInstances/ParsingInstances";
// import { redirect } from "next/navigation";

type Props = {
    // children?: any;
    // device?: string;
};

export const metadata = {
  title: "Parsing Instances", // This sets the tab title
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
    let parsing_instance_data = null;
    if (tenant_name) {      
      const { data: parsing_instance_data_details } = await TrueParserApi({
        method: 'GET',
        url: `/api/app/parsing-instance`, // ?skipCount=${0}&maxResultCount=${14}`, // Replace with actual endpoint
        headers: headers,
      });
      parsing_instance_data = parsing_instance_data_details;      
    } 
    console.log({ parsing_instance_data, headers });
    
    return (
      <React.Fragment>
        <CustomInnerLayout
          parent_data={{ title: "Parsing Instances", route: "/parsers" }}
          // permission_key={"ControlPlane.ApplicationManagement.Create"}
          rightButton={{title: "Add Instance", value: "Add Instance", btn_icon: icons.add_btn_plus}}
        >
          <ParsingInstance parsing_instance_data={parsing_instance_data} />
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log(`=== ERROR DEBUG in Parsing Instance List page === ${referer}`);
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
    return <AccessDenied
      route={referer?.includes("/parsing-instances") ? "/" : referer} // Redirect to /parsers if the error occurs on the parsers page, otherwise redirect back to the referer
      title={""}
      message={message || ""}
    />
  }
}

export default Main;