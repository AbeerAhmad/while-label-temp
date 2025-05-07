import React from "react";

import DiscountLogo from "../svgs/DiscountLogo";

export default function Discount() {
  return (
    <div className="flex h-[82px] items-center gap-3 rounded-[14px] pl-4 shadow-sm">
      <DiscountLogo color="#0171EA" />
      <div>
        <p className="text-base">
          <b>15%</b> discount on your next order
        </p>
        <p className="text-base font-medium">Use Code: 15OFF22</p>
      </div>
    </div>
  );
}
