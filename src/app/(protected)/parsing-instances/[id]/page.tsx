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
import ParserApplicationDetailsWrapper from "@/components/ParsingInstances/ParsingInstanceDetails/ParsingInstanceDetailsWrapper";

type Props = {
    params?: { id: string };
    // device?: string;
};

export const metadata = {
  title: "Application | TrueParser", // This sets the tab title
};

const Main: React.FC<Props> = async ({ params }: any) => {
  const headersList = await headers();
  const referer = headersList.get("referer") || "/parsing-instances";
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

    // console.log({
    //   urls: [
    //     `/api/app/parsing-instance/{id}`,
    //   ],
    //   method: "GET",
    //   headers
    // });

    // ====== Parser Documents Api Testing - START ======
    let parsing_instance_data: any = null;
    let parser_documents: any = [];
    if(tenant_name){
      headers["__tenant"] = tenant_name;
      const { data: parsing_instance_details } = await TrueParserApi({
        method: 'GET',
        url: `/api/app/parsing-instance/${id}`, // Replace with actual endpoint
        headers: headers,
      });
      parsing_instance_data = parsing_instance_details;
      const { data: parser_documents_details } = await TrueParserApi({
        method: 'GET',
        url: `/api/app/parsing-job/for-instance/${id}`, // Replace with actual endpoint
        headers: headers,
      });
      parser_documents = parser_documents_details || [];
    }
    const parsing_document_ids = parser_documents.map((doc: any) => (doc?.status?.toLowerCase() !== "expired" && doc?.status?.toLowerCase() !== "completed" && doc?.status?.toLowerCase() !== "failed") ? doc?.documentId : null).filter((id: any) => id !== null);
    // console.log({
    //   headers,
    //   parsing_instance_data, parser_documents,
    //   // parsing_document_ids
    // });
    
    // But Next.js 13 doesn't support dynamic metadata in server components yet
    // So, as a workaround, we can set it here, but it won't reflect in the tab title dynamically
    if (parsing_instance_data?.displayName) {
      metadata.title = `Parsing Instance Management for ${parsing_instance_data.displayName} | TrueParser`;
    }

    return (
      <React.Fragment>
        <CustomInnerLayout
          parent_data={{
            title: <div className="inner-header-title">
              <Link href={"/parsing-instances"}>Parsing Instances</Link>
              <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
              <h2>{parsing_instance_data?.displayName || "Parsing Instance Name"}</h2>
            </div>,
          }}
          rightButton={{title: "Upload File", value: "Upload File", btn_icon: icons.upper_arrow}}
        >
          <ParserApplicationDetailsWrapper
            // app_tab_title="General Settings"
            parser_documents={parser_documents || []}
            filtered_parsing_document_ids={parsing_document_ids}
            parsing_instance_data={parsing_instance_data}
          />
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in Parser Applications Management page ===');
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