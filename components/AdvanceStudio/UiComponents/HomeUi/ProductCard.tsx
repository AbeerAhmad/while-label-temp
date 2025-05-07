import Image from "next/image";
import React from "react";

import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";
export default function ProductCard() {
  const { i18n } = useAdvanceLayout();

  return (
    <div className="flex h-[104px] rounded-[14px] p-4 shadow-sm">
      <Image
        src={"/product.png"}
        alt="eye icon"
        width={72}
        height={72}
        style={{
          cursor: "pointer",
        }}
        loading="lazy"
      />
      <div className="ml-[10px]">
        <p className="text-sm font-normal leading-6 text-[#0171EA]">
          {i18n("Subscribe & save")}
        </p>
        <p className="text-sm font-medium leading-6 text-[#1B1F2A]">
          Unlimited Coffee Bag
        </p>
        <p className="text-base font-normal leading-6 text-[#1B1F2A]">$24.00</p>
      </div>
    </div>
  );
}
