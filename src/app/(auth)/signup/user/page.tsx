import React from "react";
import { redirect } from "next/navigation";
import SignupUser from "@/components/Auth/Signup/SignupUser/SignupUser";
import { cookies } from "next/headers";

type SignupUserPageProps = {
    // children?: any;
    // device?: string;
};

export const metadata = {
  title: "Signup User | TrueParser", // This sets the tab title
  description: "Developed by Sreekanth & MMHK",
  icons: {
    icon: "/app-logo.svg",
  },

};


const Main: React.FC<SignupUserPageProps> = async ({ }: any) => {
  
  try { 
    // const cookieStore = cookies();
    // const accessToken = (await cookieStore).get("accessToken")?.value;
    // const refreshToken = (await cookieStore).get("refreshToken")?.value;
  
    // if (accessToken || refreshToken) {
    //   redirect("/");
    // }

    return (<SignupUser />);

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
