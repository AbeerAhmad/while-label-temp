import getConfig from "next/config";
import React, { useEffect, useState } from "react";

import sessionConfig from "../../../../config/session";
import { useAdvanceLayout } from "../../../../hooks/useAdvanceLayout";
import useToast from "../../../../hooks/v2/useToast";
import { Product } from "../../../../types";
import { Category } from "../../../../types/Category";
import { getErrorMessage, getFromLocalStorage } from "../../../../utils";
import { getOrderCategories, groupByCategory } from "../../Operation";

export default function ProductWithCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCat, setActiveCat] = useState<string>("All");
  const products = groupByCategory(
    getFromLocalStorage<Product[]>(sessionConfig.products) ?? [],
  );
  const { theme } = useAdvanceLayout();
  const layoutType = theme?.product_layout;
  const toast = useToast();
  useEffect(() => {
    getOrderCategories()
      .then((response) => {
        setCategories(response);
      })
      .catch((error) => {
        setCategories([]);
        toast.error(getErrorMessage(error));
      });
  }, []);
  const { PLACEHOLDER_IMG } = getConfig().publicRuntimeConfig;
  const filterByCategory = (item: [string, Product[]]) => {
    const [key] = item;
    return key === activeCat || activeCat === "All";
  };
  const double_layout = layoutType === "double_column" ? true : false;

  return (
    <>
      <div className="hideScrollBar flex w-[300px] gap-3 overflow-x-auto">
        <div
          className={`rounded-[20px] px-4 py-2`}
          onClick={() => setActiveCat("All")}
          role="presentation"
          style={{
            backgroundColor: activeCat === "All" ? "#1B1F2A" : "#F7F7F7",
            color: activeCat === "All" ? "#FFFFFF" : "#8F8F8F",
          }}
        >
          All
        </div>
        {categories?.map((cat) => {
          const isActiveCat = activeCat === cat.name;
          return (
            <div
              key={cat.category_id}
              style={{
                backgroundColor: isActiveCat ? "#1B1F2A" : "#F7F7F7",
              }}
              className={`text-[${
                isActiveCat ? "#FFFFFF" : "#8F8F8F"
              }] whitespace-nowrap rounded-[20px] px-4 py-2`}
              onClick={() => {
                setActiveCat(cat?.name);
              }}
              role="presentation"
            >
              {cat?.name}
            </div>
          );
        })}
      </div>
      {Object.entries(products)
        .filter(filterByCategory)
        .map(([key, products]) => {
          return (
            <div className="mt-3" key={key}>
              <p className="text-base font-medium text-[#1B1F2A]">{key}</p>
              <p className="text-sm font-normal text-[#858F9C]">
                Having coffee is the best way to start your day
              </p>
              <div
                className={`${
                  double_layout ? "flex flex-wrap" : ""
                } mt-2 gap-3`}
              >
                {products.map((product) => {
                  return (
                    <div
                      key={product?.id}
                      className={`${
                        double_layout ? "w-[155px]" : "w-full"
                      }  mt-3 flex min-h-[226px] flex-col gap-3 rounded-lg bg-white p-3 shadow-sm`}
                    >
                      <img
                        src={product?.image?.url ?? PLACEHOLDER_IMG}
                        alt={product?.name}
                        className={`${
                          double_layout ? "size-[155px]" : "h-[299px] w-full"
                        } rounded`}
                      />
                      <div>
                        <p
                          className={`${
                            double_layout ? "text-left" : "text-center"
                          } font-medium text-[#1B1F2A]`}
                        >
                          {product?.name}
                        </p>
                        <p
                          className={`${
                            double_layout ? "text-left" : "text-center"
                          } text-base font-normal text-[#1B1F2A]`}
                        >
                          ${product?.price}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
    </>
  );
}
