import getConfig from "next/config";
import React from "react";

import { Product } from "@/types";

const { PLACEHOLDER_IMG } = getConfig().publicRuntimeConfig;
interface ModalTitleProps {
  product?: Product;
  showImage?: boolean;
  title: string;
  name?: string;
}
const ModalTitle = ({
  product,
  title,
  name,
  showImage = true,
}: ModalTitleProps) => {
  return (
    <div className="flex gap-5">
      {showImage && (
        <img
          src={
            product?.images?.find((img) => img.primary)?.url ||
            product?.images?.[0]?.url ||
            product?.image?.url ||
            PLACEHOLDER_IMG
          }
          alt={product?.name || ""}
          className="size-[60px] rounded-[4px] object-cover"
        />
      )}

      <div>
        <p className="text-lg font-medium text-[#202223]">{title}</p>
        <p className="text-medium font-normal text-[#6D7175]">
          {name ? name : product?.name}
        </p>
      </div>
    </div>
  );
};

export default ModalTitle;
