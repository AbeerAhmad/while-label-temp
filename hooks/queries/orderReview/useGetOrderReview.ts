import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { Order, Review } from "@/types";
import { getFromLocalStorage } from "@/utils";

type DataType = Review &
  Order & {
    first_name: string;
    last_name: string;
    email: string | null;
    phone: string;
    order_created_at: string;
  };
const getOrderReview = async (rank: string[], offset_value = 0) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: offset_value,
    rank: rank,
    orders: true,
  };
  const { data }: { data: { reviews: DataType[]; total_reviews: number } } =
    await serverApi.get(`/stores/${String(storeId)}/reviews`, {
      params,
    });
  return data;
};

const useGetOrderReview = (rank: string[], page?: number) => {
  return useQuery({
    queryKey: ["orderReview", { rank, page }],
    queryFn: () => {
      return getOrderReview(rank, page);
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};

export default useGetOrderReview;
