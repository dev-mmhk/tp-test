import React from "react";
import { redirect } from "next/navigation";
import CustomInnerLayout from "@/components/Layout/CustomInnerLayout/CustomInnerLayout";
import icons from "@/constants/icons";
import SettingsWrapper from "@/components/Settings/SettingsWrapper";
import Link from "next/link";
import Image from "next/image";
import AccessDenied from "@/components/AccessDenied/AccessDenied";
import BillingAddress from "@/components/Settings/TabComponents/BillingDetails/BillingAddress";
import { cookies, headers } from "next/headers";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { decodeJwt } from "jose";
import { generalizeData } from "@/utils/services/generalization/generalizeData";
import BillingAddressButtonTitle from "@/components/Settings/TabComponents/BillingDetails/BillingAddressButtonTitle";

type BillingDetailsPageProps = {
    // children?: any;
    // device?: string;
};

export const metadata = {
  title: "Billing Address Settings | TrueParser", // This sets the tab title
};


const Main: React.FC<BillingDetailsPageProps> = async ({ }: any) => {
  const headersList = await headers();
  const referer = headersList.get("referer") || "/settings";
  try { 
    const cookieStore = cookies();
    // const userAgent = (await headers()).get('user-agent') || '';
    const accessToken = (await cookieStore).get('accessToken')?.value;
    // const isMobile = /Mobile|Android|iPhone|iPod/i.test(userAgent);
    // const isTablet = /iPad|Tablet/i.test(userAgent);
    let user_info: any = null;
    if (accessToken) {
      user_info = decodeJwt(accessToken);
    }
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
    //   endpoint: [`/api/app/custom-tenant/billing-address/${generalizeData(user_info, "tenant_id")}`],
    //   method: "GET",
    //   // headers
    // });

    const { data: incoming_billing_address_details } = await TrueParserApi({
      method: 'GET',
      url: `/api/app/custom-tenant/billing-address/${generalizeData(user_info, "tenant_id")}`, // Replace with actual endpoint
      headers: headers,
    });
    // // You can add any additional logic here if needed
    // console.log({incoming_billing_address_details});

    return (
      <React.Fragment>
        <CustomInnerLayout
          parent_data={{
            title: <div className="inner-header-title">
              <Link href={"/settings"}>Settings</Link>
              <Image src={icons?.breadcrumb_next} width={8} height={15} alt="next" />
              <h2>{`Billing Address`}</h2>
            </div>,
          }}
          rightButton={{title: <BillingAddressButtonTitle/>, value: "Update Billing Address", btn_icon: icons.add_btn_plus}}
        >
          <SettingsWrapper>
            <BillingAddress incoming_billing_address_details={incoming_billing_address_details}/>
          </SettingsWrapper>
        </CustomInnerLayout>
      </React.Fragment>
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in Billing Address settings page ===');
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
    // // redirect(referer);
    // return (
    //   <div className={'failed-to-load'}>
    //     <h1>Failed to load</h1>
    //   </div>
    // );
  }
}

export default Main;