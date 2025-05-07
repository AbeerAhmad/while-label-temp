import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { Posts, PostType } from "@/types/Posts";
import { getFromLocalStorage } from "@/utils";
type Props = {
  order_by: string;
  search: string;
  offset: number;
  type: PostType | "all_type";
};
const getAllPosts = async ({ order_by, offset, search, type }: Props) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset,
    order_by: order_by,
  };
  if (search) {
    params.search = search;
  }
  if (type !== "all_type") {
    params.type = type;
  }
  const {
    data,
  }: {
    data: {
      posts: Posts[];
      total: number;
    };
  } = await serverApi.get(`/stores/${String(storeId)}/posts`, { params });

  return data;
};

export const useGetAllPosts = ({ offset, order_by, search, type }: Props) => {
  return useQuery({
    queryKey: ["posts", offset, { order_by, search, type }],
    queryFn: () => getAllPosts({ offset, order_by, search, type }),
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};
