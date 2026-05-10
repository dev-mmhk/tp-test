"use client";

import React from "react";
import dynamic from "next/dynamic";

const ParserDocuments = dynamic(
  () =>
    import(
      "@/components/ParsingInstances/ParsingInstanceDetails/ParsingInstanceDocuments"
    ),
  { ssr: true }
);

const ParserApplicationDetailsWrapper: React.FC<any> = (props) => {
  return <ParserDocuments {...props} />;
};

export default ParserApplicationDetailsWrapper;

