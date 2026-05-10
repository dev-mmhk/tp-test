import React from "react";
import { redirect } from "next/navigation";
import SetupInvitedUserAccount from "@/components/Auth/Signup/SetupInvitedUserAccount";
// import { cookies } from "next/headers";


export const metadata = {
  title: "Setup Account | TrueParser", // ✅ This sets the tab title
  description: "Developed by Sreekanth & MMHK",
  icons: {
    icon: "/app-logo.svg",
  },

};

type PageProps = {
  searchParams: {
    token?: string;
    email?: string;
    tenant?: string;
  };
};

const Main: React.FC<PageProps> = async ({ searchParams }: PageProps) => {
  
  try {
    // I have to extract token, email, companyName and userName from the invite token in query params
    // ✅ extract from query params
    const params = await searchParams;
    const token = params?.token;
    const email = params?.email;
    const companyName = params?.tenant;
    // console.log({ params });

    if(!token || !email){
      redirect("/signin");
    }

    
    return (
      <SetupInvitedUserAccount
        invited_token={token}
        email={email || ""}
        companyName={companyName || ""}
      />
    );

  } catch (error: any) {
    console.log('=== ERROR DEBUG in invited account setup page ===');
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
    redirect("/signin");
  }
}

export default Main;