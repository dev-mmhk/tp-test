import React from "react";
import CustomInnerLayout from "@/components/Layout/CustomInnerLayout/CustomInnerLayout";
import icons from "@/constants/icons";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { cookies, headers } from "next/headers";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import AccessDenied from "@/components/AccessDenied/AccessDenied";
import PlanManagement from "@/components/Settings/TabComponents/Plans/PlanManagement/PlanManagement";
import PlanTitle from "@/components/Settings/TabComponents/Plans/PlanManagement/PlanTitle";

type Props = {
    params?: { id: string };
    // device?: string;
};

export const metadata = {
    title: "Plan Management | TrueParser", // This sets the tab title
};

const Main: React.FC<Props> = async ({ params }: any) => {
  const headersList = await headers();
  const referer = headersList.get("referer") || "/plans";
  try { 
    // const userAgent = (await headers()).get("user-agent") || "";
    // const isMobile = /iPhone|iPad|iPod|Android|Mobile|BlackBerry|Opera Mini|IEMobile/i.test(userAgent);
    // const isTablet = /Tablet|iPad/i.test(userAgent);
    // const isDesktop = !isMobile && !isTablet;
    const { id } = (await params);
    if (!id) {
      redirect("/plans");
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
    //     `/api/app/plan/{id}`,
    //   ],
    //   method: "GET",
    //   // headers
    // });
    
    // // ❤️ For getting role_data by role_id 
    const { data: plan_data } = await TrueParserApi({
      method: 'GET',
      url: `/api/app/plan/${id}`, // Replace with actual endpoint
      headers: headers,
    });
    console.log({plan_data, headers});
    
    // // But Next.js 13 doesn't support dynamic metadata in server components yet
    // // So, as a workaround, we can set it here, but it won't reflect in the tab title dynamically
    if (plan_data?.name) {
      metadata.title = plan_data.name;
    }

    return (
      <React.Fragment>
        <CustomInnerLayout
          parent_data={{
            title: <div className="inner-header-title">
              <Link href={"/settings"}>Settings</Link>
              <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
              <Link className="h2" href={"/settings/plans"}>{`Plans`}</Link>
              <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
              <h2><PlanTitle/></h2>
            </div>,
          }}
          // rightButton={{title: "Add", value: "Create", btn_icon: icons.add_btn_plus}}
        >
          <PlanManagement
            // plan_wise_features={plan_wise_features}
            plan_data={plan_data}
            // plan_key_data={plan_key_data}
          />
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in Plans Management page ===');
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
    // redirect(referer);
  }
}

export default Main;