import getConfig from "next/config";
import React, { ChangeEvent, FC, useEffect, useState } from "react";

import Checkbox from "@/components/v2/Checkbox";
import InputWithSelect from "@/components/v2/InputWithSelect";

import {
  DISCOUNT_SELECT_TYPE_DATA,
  DISCOUNT_TYPE,
  DISCOUNT_VALUES_SELECT_DATA,
} from "../../../config/constants";
import { Product } from "../../../types";
import { Item, Items } from "../../../types/SubscriptionPlan";
import { centsToDollars } from "../../../utils";
const { PLACEHOLDER_IMG } = getConfig().publicRuntimeConfig;

const selectData = DISCOUNT_VALUES_SELECT_DATA;

type Props = {
  dataCy?: string;
  product: Product;
  selectedItems: Items;
  setSelectedItems: React.Dispatch<React.SetStateAction<Items>>;
  setHasErrors: React.Dispatch<React.SetStateAction<boolean>>;
  showDiscount: boolean;
};

const ProductItemComponent: FC<Props> = ({
  product,
  selectedItems,
  setSelectedItems,
  setHasErrors,
  showDiscount,
  dataCy,
}) => {
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (Object.entries(errors).length) {
      setHasErrors(true);
    } else {
      setHasErrors(false);
    }
  }, [errors]);

  const computeErrors = (
    selectedItem: Item,
    value: string,
    product: Product,
  ) => {
    if (+value < 0) {
      setErrors((prev) => {
        const temp = { ...prev };
        temp[selectedItem?.product_id] = "Discount value cannot be less than 0";
        prev = temp;
        return prev;
      });

      return true;
    }

    if (selectedItem?.discount?.type === DISCOUNT_TYPE.PERCENTAGE) {
      if (+value > 100) {
        setErrors((prev) => {
          const temp = { ...prev };
          temp[selectedItem?.product_id] =
            "Discount value cannot be greater than 100";
          prev = temp;
          return prev;
        });
        return true;
      }

      if (+value < 0) {
        setErrors((prev) => {
          const temp = { ...prev };
          temp[selectedItem?.product_id] =
            "Discount value cannot be less than 0";
          prev = temp;
          return prev;
        });
        return true;
      }
    }

    if (
      +value > Math.max(...product.variations.map((p) => p.price)) / 100 &&
      selectedItem?.discount?.type === DISCOUNT_TYPE.FIXED
    ) {
      setErrors((prev) => {
        const temp = { ...prev };
        temp[selectedItem?.product_id] =
          "Discount value cannot be greater than product price";
        prev = temp;
        return prev;
      });
      return true;
    }

    setErrors((prev) => {
      const temp = { ...prev };
      delete temp[selectedItem?.product_id];
      prev = temp;
      return prev;
    });

    return false;
  };

  const handleSelectChange = (
    evt: ChangeEvent<HTMLSelectElement>,
    product: Product,
  ) => {
    const selectedItem = selectedItems.find(
      (item) => item.product_id === product.product_id,
    );
    if (selectedItem) {
      computeErrors(
        selectedItem,
        String(selectedItem?.discount?.amount),
        product,
      );
    }
    setSelectedItems((prev) => {
      const temp = [...prev];
      const itemIndex = temp.findIndex(
        (item) => item.product_id === product.product_id,
      );
      (
        temp[itemIndex].discount as {
          type: string;
          amount: string | number;
        }
      ).type = evt.target.value;
      prev = temp;

      return prev;
    });
  };

  const handleInputChange = (
    evt: ChangeEvent<HTMLInputElement>,
    product: Product,
  ) => {
    const selectedItem = selectedItems.find(
      (item) => item.product_id === product.product_id,
    );
    if (selectedItem) {
      computeErrors(selectedItem, evt.target.value, product);
    }

    setSelectedItems((prev) => {
      const temp = [...prev];
      const itemIndex = temp.findIndex(
        (item) => item.product_id === product.product_id,
      );
      (
        temp[itemIndex].discount as {
          type: string;
          amount: string | number;
        }
      ).amount = evt.target.value;
      prev = temp;

      return prev;
    });
  };

  return (
    <div
      role="presentation"
      className={`grid w-full grid-cols-5 items-center gap-12 px-3 py-5 ${
        selectedItems.find((item) => item.product_id === product.product_id)
          ? `bg-[#F2F7FE] `
          : ""
      }`}
    >
      <div
        role="presentation"
        className={`col-span-3 cursor-pointer ${
          showDiscount ? "md:col-span-2 " : "md:col-span-4"
        } `}
      >
        <Checkbox
          data-cy={dataCy ?? ""}
          isSelected={
            !!selectedItems.find(
              (item) => item.product_id === product.product_id,
            )
          }
          onValueChange={() => {
            if (
              selectedItems.find(
                (item) => item.product_id === product.product_id,
              )
            ) {
              setSelectedItems(
                selectedItems.filter(
                  (i) => i.product_id !== product.product_id,
                ),
              );
              return;
            }

            setSelectedItems((prev) => {
              const temp = [...prev];
              return [
                ...temp,
                {
                  name: product.name,
                  product_id: product.product_id,
                  external_product_id: product.external_id,
                  discount: {
                    type: selectData[0].value,
                    amount: showDiscount ? "" : "100",
                  },
                  image:
                    product?.images?.find((image) => image?.primary)?.url ||
                    product?.images?.[0]?.url,
                },
              ];
            });
          }}
        >
          <div className="flex items-center gap-4">
            <img
              src={
                product?.images?.find((img) => img.primary)?.url ||
                product?.images?.[0]?.url ||
                product?.image?.url ||
                PLACEHOLDER_IMG
              }
              alt={product?.name || ""}
              className="size-10 rounded object-cover"
            />
            <div className="pl-3 text-sm">
              <p>{product?.name || ""}</p>
              <div className="col-span-2 flex items-center text-pd-gray-700 md:hidden">
                {centsToDollars(
                  Math.max(...product.variations.map((p) => p.price)),
                )}
              </div>
            </div>
          </div>
        </Checkbox>
      </div>
      <div className="hidden text-sm md:block">
        {centsToDollars(Math.max(...product.variations.map((p) => p.price)))}
      </div>

      {showDiscount && (
        <div className="col-span-2 pr-4 text-sm">
          <div className="w-full">
            <InputWithSelect
              type="number"
              name="price"
              id="price"
              inputWrapperClass="bg-white"
              placeholder="0"
              data-cy={`${dataCy ?? ""}_input`}
              isDisabled={
                !selectedItems.find(
                  (item) => item.product_id === product.product_id,
                )
              }
              value={String(
                selectedItems.find(
                  (item) => item.product_id === product.product_id,
                )?.discount?.amount,
              )}
              data={DISCOUNT_SELECT_TYPE_DATA}
              selectedKeys={
                selectedItems.find(
                  (item) => item.product_id === product.product_id,
                )?.discount?.type ?? DISCOUNT_SELECT_TYPE_DATA[1].key
              }
              onSelectChange={(evt) => handleSelectChange(evt, product)}
              onChange={(evt: ChangeEvent<HTMLInputElement>) =>
                handleInputChange(evt, product)
              }
              errorMessage={
                errors[product.product_id] ? errors[product.product_id] : ""
              }
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductItemComponent;
