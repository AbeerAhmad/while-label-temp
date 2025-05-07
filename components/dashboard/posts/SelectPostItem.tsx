import { Image } from "@nextui-org/react";
import React, { useState } from "react";

import FilterableSelect from "@/components/v2/FilterableSelect";
import { DEBOUNCE_TIME } from "@/config/constants";
import { useGetProducts } from "@/hooks/queries/products/useProductQuery";
import useDebounce from "@/hooks/useDebounce";
import { Product } from "@/types";
import { getItemImageUrl } from "@/utils";
type Props = {
  onSelectProduct: (product: Product) => void;
  product_id: string;
  errorMessage: string | null;
};
export default function SelectPostItem({
  product_id,
  onSelectProduct,
  errorMessage,
}: Props) {
  const [search, setSearch] = useState("");
  const debouncedProductSearch = useDebounce(search, DEBOUNCE_TIME);
  const { data: storeProducts, isLoading } = useGetProducts(
    debouncedProductSearch,
    0,
    [],
  );
  const productList = storeProducts?.products ?? [];
  if (isLoading) return <div>Loading...</div>;
  return (
    <div className="items-edit-modal-categories w-full">
      <FilterableSelect
        useSelectStyle
        data={productList?.map((item) => ({
          value: item?.name,
          label: item?.name,
          key: item?.product_id,
          image: getItemImageUrl(item),
        }))}
        triggerType="listbox"
        selectStyleLabel={"Select an item"}
        buttonLabel={"Select an item"}
        aria-label="Select an item"
        triggerScaleOnOpen={false}
        disallowEmptySelection={true}
        placement="bottom"
        selectionMode="single"
        listboxItemIcon={""}
        listBoxClass="!mx-0 pt-1"
        defaultSelectedKeys={product_id ? [product_id] : []}
        setSearchValue={(value) => setSearch(value)}
        containerPadding={0}
        onSelectionChange={(keys: string[]) => {
          const productId = keys[0];
          const product = productList?.find(
            (item) => item.product_id === productId,
          );
          if (product) {
            onSelectProduct(product);
          }
        }}
        allowCustomStartContent
        getCustomStartContent={(item) => {
          return (
            <Image
              src={item?.image}
              width={40}
              height={40}
              alt="product image"
            />
          );
        }}
        closeOnSelect
      />
      {errorMessage && <p className="text-red-500">{errorMessage}</p>}
    </div>
  );
}
