import React from "react";

import sessionConfig from "../../../../config/session";
import { Product } from "../../../../types";
import { centsToDollars, getFromLocalStorage } from "../../../../utils";
import Title from "../../../PageHeader";

export default function ProductImage() {
  const products = getFromLocalStorage<Product[]>(sessionConfig.products) ?? [];
  const singleProduct = products?.find((item) => item?.image?.url);
  return (
    <div className="rounded-[14px] p-4 shadow-sm">
      <div className="flex h-[299px] items-center  justify-center">
        <img
          src={singleProduct?.image?.url ?? ""}
          alt={singleProduct?.name}
          className={`size-[299px] rounded-sm`}
        />
      </div>
      <Title
        content={singleProduct?.name ?? ""}
        className="mt-4 text-center text-sm font-medium text-[#1B1F2A]"
      />
      <Title
        content={centsToDollars(singleProduct?.price ?? 0)}
        className="text-center text-base font-normal text-[#1B1F2A]"
      />
    </div>
  );
}
