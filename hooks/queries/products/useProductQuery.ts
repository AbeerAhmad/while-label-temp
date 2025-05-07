import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { Product } from "@/types";
import { getFromLocalStorage } from "@/utils";

const getProducts = async (
  name: string,
  page = 0,
  visibility: string[],
  locationIds: string[],
  categoryIds: string[],
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: page ?? 0,
  };
  if (visibility.length === 0 || visibility?.length === 4) {
    params.visible = "all";
  }
  if (visibility.length === 1 && visibility[0] === "promoted") {
    params.promoted = true;
  }
  if (
    visibility.length === 1 &&
    (visibility[0] === "visible" || visibility[0] === "hidden")
  ) {
    params.visible = visibility[0] === "visible";
  }
  if (visibility.length === 1 && visibility[0] === "upsell") {
    params.upsell = true;
  }
  if (categoryIds?.length) {
    params.category_ids = categoryIds;
  }
  if (locationIds?.length) {
    params.location_ids = locationIds;
  }
  if (name) {
    params.name = name;
  }
  const {
    data: { products, total_products },
  }: { data: { products: Product[]; total_products: number } } =
    await serverApi.get(`/stores/${String(storeId)}/products/get-all`, {
      params,
    });
  return { products, total_products };
};
const getProductsTags = async () => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: string[] } = await serverApi.get(
    `/stores/${String(storeId)}/products/tags`,
  );
  return data;
};

const useGetProducts = (
  name: string,
  page = 0,
  visibility: string[],
  locationIds: string[] = [],
  categoryIds: string[] = [],
) => {
  return useQuery({
    queryKey: [
      "products",
      page,
      { name, visibility, locationIds, categoryIds },
    ],
    queryFn: () => {
      return getProducts(name, page, visibility, locationIds, categoryIds);
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000, //5 minutes
  });
};

const useGetProductsTags = () => {
  return useQuery({
    queryKey: ["products_tags"],
    queryFn: () => {
      return getProductsTags();
    },
    staleTime: 60 * 5000, //5 minutes
  });
};

export { useGetProducts, useGetProductsTags };
