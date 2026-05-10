"use client";

import React from "react";
import dynamic from "next/dynamic";

const ApplicationDetails = dynamic(
  () =>
    import(
      "@/components/Applications/ApplicationDetails/ApplicationDetails"
    ),
  { ssr: true }
);

const ApplicationDetailsWrapper: React.FC<any> = (props) => {
  return <ApplicationDetails {...props} />;
};

export default ApplicationDetailsWrapper;

