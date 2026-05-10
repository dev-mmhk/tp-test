"use client";

import React from "react";
import dynamic from "next/dynamic";

const Profile = dynamic(
  () =>
    import(
      "@/components/Profile/Profile"
    ),
  { ssr: true }
);

const ProfileWrapper: React.FC<any> = (props) => {
  return <Profile {...props} />;
};

export default ProfileWrapper;

