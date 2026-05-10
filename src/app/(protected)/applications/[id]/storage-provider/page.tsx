import React from "react";
import CustomInnerLayout from "@/components/Layout/CustomInnerLayout/CustomInnerLayout";
import icons from "@/constants/icons";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import ApplicationDetailsWrapper from "@/components/Applications/ApplicationDetails/ApplicationDetailsWrapper";
import { cookies, headers } from "next/headers";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import AccessDenied from "@/components/AccessDenied/AccessDenied";

type Props = {
    params?: { id: string };
    // device?: string;
};

export const metadata = {
    title: "Application | TrueParser", // This sets the tab title
};

const Main: React.FC<Props> = async ({ params }: any) => {
  const headersList = await headers();
  const referer = headersList.get("referer") || "/applications";
  try { 
    // const userAgent = (await headers()).get("user-agent") || "";
    // const isMobile = /iPhone|iPad|iPod|Android|Mobile|BlackBerry|Opera Mini|IEMobile/i.test(userAgent);
    // const isTablet = /Tablet|iPad/i.test(userAgent);
    // const isDesktop = !isMobile && !isTablet;
    const { id } = (await params);
    if (!id) {
      redirect(referer);
    }
    
    const cookieStore = cookies();
    const accessToken = (await cookieStore).get("accessToken")?.value;
    const tenant_name = (await cookieStore).get('tenantName')?.value;
    const headers: any = {
      "Content-Type": "application/json",
      'Authorization': `Bearer ${accessToken}`,
    };
    if(tenant_name){
      headers["__tenant"] = tenant_name;
    }

    // console.log({
    //   urls: [
    //     `/api/app/tenant-application/{id}/application`,
    //     `/api/app/tenant-application/available-plans/{applicationId}`,
    //     `/api/app/tenant-key/key-history-for-application`
    //   ],
    //   method: "GET",
    //   headers
    // });
    // // ❤️ For getting application details by {id}
    let application_data = null;
    let storage_provider_data = null;
    let credential_data = null;
    if (tenant_name) {
      const { data: app_data_details } = await TrueParserApi({
        method: 'GET',
        url: `/api/app/tenant-application/${id}/application`, // Replace with actual endpoint
        headers: headers,
      });
      application_data = app_data_details;
      const { data: storage_provider_data_details } = await TrueParserApi({
        method: 'GET',
        url: `/api/app/application-s3Config/by-application-id/${id}`, // Replace with actual endpoint
        headers: headers,
      });
      storage_provider_data = storage_provider_data_details;
      
      // const { data: credential_data_details } = await TrueParserApi({
      //   method: 'GET',
      //   url: `/api/app/application-s3config/credentials/${id}`, // Replace with actual endpoint
      //   headers: headers,
      // });
      // credential_data = credential_data_details;
    } else {
      // application type will be selected tag list
      const { data: app_data_details } = await TrueParserApi({
        method: 'GET',
        url: `/api/app/host-application/${id}/host-application`, // Replace with actual endpoint
        headers: headers,
      });
      application_data = app_data_details;
    }
    
    
    console.log({ application_data, storage_provider_data, credential_data });
    
    // But Next.js 13 doesn't support dynamic metadata in server components yet
    // So, as a workaround, we can set it here, but it won't reflect in the tab title dynamically
    if (application_data?.displayName) {
      metadata.title = `General Settings for ${application_data.displayName} | TrueParser`;
    }

    return (
      <React.Fragment>
        <CustomInnerLayout
          parent_data={{
            title: <div className="inner-header-title">
              <Link href={"/applications"}>Applications</Link>
              <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
              <h2>{application_data?.displayName || "Application"}</h2>
            </div>,
          }}
          // rightButton={{title: "Add", value: "Create", btn_icon: icons.add_btn_plus}}
        >
          <ApplicationDetailsWrapper
            app_tab_title="Storage"
            app_wise_permissions={[]}
            app_plan_data={null}
            application_data={application_data}
            storage_provider_data={storage_provider_data}
            credential_data={credential_data}
          />
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in Applications Management page ===');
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
    return <AccessDenied route={referer} title={""} message={message || ""} />
    // const { message } = error?.response?.data?.error;
    // if (error?.response?.status === 403) {
    //   return <AccessDenied route={referer} title={""} message={message || ""} />
    // }
    // // redirect("/applications");
    // // return (
    // //   <CustomInnerLayout
    // //     parent_data={{
    // //       title: <div className="inner-header-title">
    // //         <Link href={"/applications"}>Applications</Link>
    // //         <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
    // //         <h2>{"Application Name"}</h2>
    // //       </div>,
    // //     }}
    // //   // rightButton={{title: "Add", value: "Create", btn_icon: icons.add_btn_plus}}
    // //   >
    // //     <ApplicationDetailsWrapper app_wise_permissions={[]} app_key_data={{}} application_data={{}} />
    // //   </CustomInnerLayout>
    // // );
  }
}

export default Main;