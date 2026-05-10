import React from "react";
import { redirect } from "next/navigation";
import SendEmail from "@/components/Auth/PasswordReset/SendEmail";
// import { cookies } from "next/headers";

type SignupTenantPageProps = {
    // children?: any;
    // device?: string;
};

export const metadata = {
  title: "Password Reset | TrueParser", // This sets the tab title
  description: "Developed by Sreekanth & MMHK",
  icons: {
    icon: "/app-logo.svg",
  },
};

const Main: React.FC<SignupTenantPageProps> = async ({ }: any) => {
  try { 
    // // You can add any additional logic here if needed
    return <SendEmail />;

  } catch (error: any) {
    console.log('=== ERROR DEBUG in send-email page ===');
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
