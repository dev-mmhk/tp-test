import React from "react";
import { redirect } from "next/navigation";
import PasswordReset from "@/components/Auth/PasswordReset/PasswordReset";
// import { cookies } from "next/headers";

type PageProps = {
  searchParams: {
    token?: string;
    email?: string;
    tenantId?: string;
    companyName?: string;
    userId?: string;
  };
};

export const metadata = {
  title: "Password Reset | TrueParser",
  description: "Developed by Sreekanth & MMHK",
  icons: {
    icon: "/app-logo.svg",
  },

};


const Main: React.FC<PageProps> = async ({ searchParams }: PageProps) => {
  
  try {   
    // ✅ extract from query params
    const params = await searchParams;
    const { token, userId, companyName, email } = params;
    // const token = params?.token;
    // const email = params?.email;
    // const tenantId = params?.tenantId;
    // const userId = params?.userId;
    // const companyName = params?.tenantId;
    // console.log({ params });
    if (!userId || !token || !companyName) {
      redirect("/signin");
    }

    return (
      <PasswordReset resetting_params={params} />
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in Reset Password page ===');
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
    if (error?.response?.status === 401) {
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
