import React from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import SetupTenantAccount from "@/components/Auth/Signup/SignupTenant/SetupTenantAccount";

type SignupTenantPageProps = {
    // children?: any;
    // device?: string;
};

export const metadata = {
  title: "Setup Tenant Account | TrueParser", // This sets the tab title
  description: "Developed by Sreekanth & MMHK",
  icons: {
    icon: "/app-logo.svg",
  },

};


const Main: React.FC<SignupTenantPageProps> = async ({ }: any) => {
  const cookieStore = cookies();
  const tenantId = (await cookieStore).get("tenantId")?.value;
  
  // if (!tenantId) {
  //   redirect("/signup/tenant");
  // }
  try { 
    const accessToken = (await cookieStore).get("accessToken")?.value;
    const refreshToken = (await cookieStore).get("refreshToken")?.value;
    if (accessToken || refreshToken) {
      redirect("/");
    }

    return (
      <SetupTenantAccount tenantId={tenantId} email={"example@sycient.com"} companyName={"companyName"} />
    );

  } catch (err: any) {
    console.error("Error in Signup Tenant page:", { err });
    if (err?.response?.status === 401) {
      redirect("/signin");
    }

    return (
      <div className={'failed-to-load'}>
        <h1>Failed to load</h1>
      </div>
    );
  }
}

export default Main;
