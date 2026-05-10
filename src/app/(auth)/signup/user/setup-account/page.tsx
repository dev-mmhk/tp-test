import React from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import SetupUserAccount from "@/components/Auth/Signup/SignupUser/SetupUserAccount";

type SignupTenantPageProps = {
    // children?: any;
    // device?: string;
};

export const metadata = {
  title: "Setup Tenant Account | TrueParser", // ✅ This sets the tab title
  description: "Developed by Sreekanth & MMHK",
  icons: {
    icon: "/app-logo.svg",
  },

};


const Main: React.FC<SignupTenantPageProps> = async ({ }: any) => {
  const cookieStore = cookies();
  const tenantId = (await cookieStore).get("tenantId")?.value;
  
  
  // if (!tenantId) {
  //   redirect("/signup/user");
  // }
  
  try { 
    const accessToken = (await cookieStore).get("accessToken")?.value;
    const refreshToken = (await cookieStore).get("refreshToken")?.value;
    if (accessToken || refreshToken) {
      redirect("/");
    }
    // // You can add any additional logic here if needed
    // const {data, status} = await axios({
    //   method: 'GET',
    //   url: `${process.env.NEXT_API_URL}/some-endpoint`, // Replace with actual endpoint
    //   headers: {
    //     'Authorization': `Bearer ${accessToken}`,
    //   },
    // });

    return (
      <SetupUserAccount tenantId={tenantId} userName={"User Name"} email={"example@sycient.com"} companyName={"companyName"} />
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
