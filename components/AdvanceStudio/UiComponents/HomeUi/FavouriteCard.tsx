import getConfig from "next/config";
import React from "react";

import sessionConfig from "@/config/session";
import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";
import { Product } from "@/types";
import { getFromLocalStorage } from "@/utils";

export default function FavouriteCard() {
  const { theme } = useAdvanceLayout();
  const products = getFromLocalStorage<Product[]>(sessionConfig.products) ?? [];
  const product = products?.find((item) => item?.image?.url);
  const { PLACEHOLDER_IMG } = getConfig().publicRuntimeConfig;

  return (
    <div>
      <div className="font-medium">{theme?.components?.favorites?.title}</div>
      <div
        className={`"w-full mt-3 flex min-h-[226px] flex-col gap-3 rounded-lg bg-white p-3 shadow-sm`}
      >
        <img
          src={product?.image?.url ?? PLACEHOLDER_IMG}
          alt={product?.name}
          className={`h-[299px] w-full rounded`}
        />
        <div>
          <p className={`text-left font-medium text-[#1B1F2A]`}>
            {product?.name}
          </p>
          <p className={`text-left text-base font-normal text-[#1B1F2A]`}>
            ${product?.price}
          </p>
        </div>
      </div>
    </div>
  );
}
