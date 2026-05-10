// app/context/AppConfigContext.tsx
"use client";
import { useAuthStore } from "@/stores/useAuthState";
import { useParsingInstanceStore } from "@/stores/useParsingInstanceState";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import axios from "axios";
import React, { createContext, useContext, useEffect } from "react";

const AppConfigContext = createContext<any>(null);
type ConfigType = {
    app_config_data?: any;
    permissions?: any;
    user_info?: any;
    profile_data?: any;
    children?: React.ReactNode;
}

export const AppConfigProvider = ({ app_config_data, permissions, user_info, profile_data, children }: ConfigType) => {
    // console.log({app_config_data});
    const { setAuthUser } = useAuthStore();
    const { setPendingMetadata } = useParsingInstanceStore();
    // Decode and store auth user info from JWT token
    useEffect(() => {
        // console.log({profile_data, permissions, user_info});
        (async() => {
            try {
                if (profile_data) {
                    setAuthUser(profile_data);
                    // const id_token_cookie = document.cookie
                    //     .split('; ')
                    //     .find(row => row.startsWith('idToken'));
                    // const id_token = id_token_cookie ? id_token_cookie.split('=')[1] : "";
                    
                    // if (!id_token) return;
                    // const user_info = decodeJwt(accessToken); // decode the JWT token
                    // console.log({
                    //     user_info,
                    //     // token
                    // });
                    // const { data: profile_data } = await TrueParserApi.get("/api/backend/identity-profile");
                    // setAuthUser(profile_data);
                }
            } catch(err) {
                console.log("Failed to get profile data");
            }
        })();
    }, [profile_data?.concurrencyStamp]);

    // Pending Metadata from failed parsing ingest will be stored in local storage 
    // and can be used in other screens to show relevant info or for retrying the failed action. 
    // This is especially useful when the parsing ingest fails 
    // due to token expiration or network issues, allowing users to retry without losing their data.
    useEffect(() => {
        // console.log({profile_data, permissions, user_info});
        (async() => {
            try {
                const pending_metadata = localStorage.getItem("pending_metadata_parsing_instance_document");
                if (pending_metadata) {
                    const payload = JSON.parse(pending_metadata);
                    const { data, status } = await axios.post(
                        `/api/backend/identity-parsing-instance/failed-document-retry`,
                        payload
                    );
                    if (status === 200) {
                        // console.log({"pending_metadata_parsing_instance_document": data});
                        setPendingMetadata(data);
                        localStorage.removeItem("pending_metadata_parsing_instance_document");
                    }
                }
            } catch(err: any) {
                console.log("Failed to get profile data");
                localStorage.removeItem("pending_metadata");
                localStorage.removeItem("pending_metadata_parsing_instance_document");
            }
        })();
    }, [profile_data?.concurrencyStamp]);
    

    return (
        <AppConfigContext.Provider value={{app_config_data, permissions, auth_user: user_info}}>
            {children}
        </AppConfigContext.Provider>
    );
};

export const useAppConfig = () => {
  const ctx = useContext(AppConfigContext);
  if (!ctx) {
    throw new Error("useAppConfig must be used inside AppConfigProvider");
  }
  return ctx;
};
