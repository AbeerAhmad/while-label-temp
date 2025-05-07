import { Image } from "@nextui-org/react";
import NextImage from "next/image";
import React, { FC } from "react";
import { BsStarFill } from "react-icons/bs";

import { Product } from "@/types";

type Props = {
  product: Product;
};
const ItemImages: FC<Props> = ({ product }) => {
  return (
    <div className="items-edit-modal-images flex w-full flex-col gap-3">
      <h1 className="font-medium">Images</h1>

      <div className="flex flex-wrap items-center gap-3">
        {(product.images || [])?.map((image, index) => {
          return (
            <div key={image.id} className="relative flex flex-col gap-2">
              <Image
                style={{ height: "8rem" }}
                width={160}
                height={80}
                as={NextImage}
                isZoomed
                src={image.url}
                alt={`product-image-${index}`}
              />
              {image.primary ? (
                <div className={`absolute left-2 top-2 z-30`}>
                  <BsStarFill color="#F87A0D" />
                </div>
              ) : (
                ""
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ItemImages;
