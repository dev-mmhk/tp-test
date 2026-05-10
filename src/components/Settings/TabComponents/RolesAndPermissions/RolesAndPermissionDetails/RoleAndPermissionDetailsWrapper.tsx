"use client";

import React from "react";
import dynamic from "next/dynamic";

const RoleAndPermissionDetails = dynamic(
  () =>
    import(
      "@/components/Settings/TabComponents/RolesAndPermissions/RolesAndPermissionDetails/RolesAndPermissionsDetails"
    ),
  { ssr: true }
);

const RoleAndPermissionDetailsWrapper: React.FC<any> = (props) => {
  return <RoleAndPermissionDetails {...props} />;
};

export default RoleAndPermissionDetailsWrapper;

