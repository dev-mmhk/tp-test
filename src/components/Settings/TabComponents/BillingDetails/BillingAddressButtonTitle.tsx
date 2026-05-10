"use client";

import React from "react";
import { useBillingAddressSettingStore } from "@/stores/useSettingState";

const BillingAddressButtonTitle: React.FC<any> = (props) => {
  const { billing_address_details } = useBillingAddressSettingStore();
  
  return billing_address_details?.country ? "Update Billing Address" : "Add Billing Address";
};

export default BillingAddressButtonTitle;