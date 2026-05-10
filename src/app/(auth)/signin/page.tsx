import React from "react";
import Signin from "@/components/Auth/Signin/Signin";
// import { redirect } from "next/navigation";
// import { cookies } from "next/headers";

type SigninUserPageProps = {
    // children?: any;
    // device?: string;
};

export const metadata = {
  title: "Signin | TrueParser", // This sets the tab title
  description: "Developed by Sreekanth & MMHK",
  icons: {
    icon: "/app-logo.svg",
  },

};

const Main: React.FC<SigninUserPageProps> = async ({ }: any) => {
  return <Signin />;
  // try { 
  // } catch (error: any) {
  //   console.log('=== ERROR DEBUG in Signin page ===');
  //   console.log('Error type:', error?.constructor?.name);
  //   console.log('Error message:', error?.message);
  //   if (error?.response) {
  //       console.log('Response status:', error?.response?.status);
  //       console.log('Response headers:', error?.response?.headers);
  //       console.log('Response data:', error?.response?.data);
  //       console.log('Response config:', {
  //           url: error?.response.config.url, method: error?.response.config.method, headers: error?.response.config.headers, data: error?.response.config.data
  //       });
  //   }
  //   console.log('==================');
  //   return (
  //     <Signin />
  //   );
  // }
}

export default Main;
