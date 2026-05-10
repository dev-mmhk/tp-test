"use client";
import React from "react";
import dynamic from "next/dynamic";
import { useAppConfig } from "@/app/context/AppConfigContext";

const SettingsLayout = dynamic(
  () =>
    import(
      "@/components/Settings/SettingsLayout"
    ),
  { ssr: true }
);

const SettingsWrapper: React.FC<any> = (props) => {
  const { app_config_data, auth_user } = useAppConfig();
  // const canAccessRoles = app_config_data?.auth?.grantedPolicies?.["AbpIdentity.Roles"];
  return <SettingsLayout auth_user={auth_user} app_config_data={app_config_data} {...props} />;
};

export default SettingsWrapper;

