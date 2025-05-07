import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import serverApi from "@/lib/apiInstances/serverApi";
import { Gift } from "@/types";

type GiftType = Gift & {
  code: string;
};

const getAllGiftCards = async (
  offSet = 0,
  selectedStoreFilter: string,
  selectedGiftTypeFilter: string,
) => {
  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: offSet,
  };

  if (selectedStoreFilter) {
    params.store_id = selectedStoreFilter;
  }
  if (selectedGiftTypeFilter) {
    params.redeemed = selectedGiftTypeFilter;
  }

  const { data }: { data: { gifts: GiftType[]; total_gifts: number } } =
    await serverApi.get(`/admin/gift-cards`, { params });

  return data;
};

export const useGetAllAdminGiftCards = (
  offSet: number,
  selectedStoreFilter: string,
  selectedGiftTypeFilter: string,
) => {
  return useQuery({
    queryKey: [
      "gift_cards_admin",
      { offSet, selectedStoreFilter, selectedGiftTypeFilter },
    ],
    queryFn: () =>
      getAllGiftCards(offSet, selectedStoreFilter, selectedGiftTypeFilter),

    placeholderData: keepPreviousData,
    staleTime: 60 * 5000, // 5mins
  });
};
