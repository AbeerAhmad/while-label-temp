import React, { FC } from "react";

import { Product } from "@/types";
import { Items } from "@/types/SubscriptionPlan";

import ProductItemComponent from "./productItem";

type Props = {
  products: Product[];
  selectedItems: Items;
  setSelectedItems: React.Dispatch<React.SetStateAction<Items>>;
  setHasErrors: React.Dispatch<React.SetStateAction<boolean>>;
  showDiscount: boolean;
};

const SubscriptionPlansProductList: FC<Props> = ({
  products,
  selectedItems,
  setSelectedItems,
  setHasErrors,
  showDiscount,
}) => {
  return (
    <div className="">
      {products.length === 0 ? (
        <div className="flex min-h-[30dvh] w-full flex-col items-center justify-center text-pd-gray-550">
          No products to display
        </div>
      ) : (
        products.map((product, index) => {
          return (
            <div
              key={index.toString()}
              className={` ${
                index === 0 ? "border-y md:border-b" : "border-b"
              } ${index % 2 === 0 ? "bg-white" : "bg-[#FAFBFB]"}`}
            >
              <ProductItemComponent
                dataCy={`product_item_${index}`}
                product={product}
                showDiscount={showDiscount}
                selectedItems={selectedItems}
                setSelectedItems={setSelectedItems}
                setHasErrors={setHasErrors}
              />
            </div>
          );
        })
      )}
    </div>
  );
};

export default SubscriptionPlansProductList;
