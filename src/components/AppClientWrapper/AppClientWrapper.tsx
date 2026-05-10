"use client";

import React from "react";
import dynamic from "next/dynamic";

const WrapperChildren = dynamic(
  () =>
    import(
      "@/components/AppClientWrapper/WrapperChildren"
    ),
  { ssr: true }
);

const AppClientWrapper: React.FC<any> = (props) => {
  return <WrapperChildren {...props} />;
};

export default AppClientWrapper;