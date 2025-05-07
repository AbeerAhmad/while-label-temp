import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { Category } from "@/types/Category";
import { getFromLocalStorage } from "@/utils";
interface Props {
  searchQuery?: string;
  categoryType?: string[];
  visibility?: string[];
  page?: number;
}
const getCategories = async ({
  searchQuery,
  categoryType,
  visibility,
  page,
}: Props) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: page,
    sort_by: "ui_order",
  };

  if (searchQuery?.length) {
    params.name = searchQuery;
  }
  if (categoryType?.length === 1) {
    params.square_categories_only = categoryType[0] === "square";
  }
  if (visibility?.length === 1) {
    params.visible = visibility[0] === "visible";
  }
  const {
    data: { categories, total_categories },
  }: { data: { categories: Category[]; total_categories: number } } =
    await serverApi.get(`/stores/${String(storeId)}/categories`, { params });
  return {
    categories: categories.sort((a, b) => +a.ui_order - +b.ui_order),
    total_categories,
  };
};

const useGetCategories = ({
  searchQuery = "",
  categoryType = [],
  visibility = [],
  page = 0,
}: Props) => {
  return useQuery({
    queryKey: ["categories", { searchQuery, categoryType, visibility, page }],
    queryFn: () => {
      return getCategories({ searchQuery, categoryType, visibility, page });
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000, //5 minutes
  });
};

export default useGetCategories;
