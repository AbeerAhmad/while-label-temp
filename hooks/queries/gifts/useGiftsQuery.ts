import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { GiftCountType, GiftRecipientInfo } from "@/types/Gift";
import { getFromLocalStorage } from "@/utils";

export type GiftCardBySenderType = {
  gift_id: string;
  sender_id: string;
  recipient_id: string;
  store_id: string;
  amount_in_cents: string;
  message: string;
  created_at: string;
  recipient_info: GiftRecipientInfo;
  external_order_id: string;
  risk_level: number;
  redeemed: boolean;
  code: string;
};

const getAllGiftsByCount = async (
  offset: number,
  orderBy: string,
  filter: string,
  startDate?: Date | null,
  endDate?: Date | null,
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: offset,
    order_by: orderBy,
  };

  if (startDate && endDate) {
    params.start_date = startDate;
    params.end_date = endDate;
  }

  if (filter) {
    params.q = filter;
  }

  const { data }: { data: { gifts: GiftCountType[]; total_gifts: number } } =
    await serverApi.get(`/stores/${String(storeId)}/gifts/count`, { params });
  return data;
};

const getAllGiftsBySenderId = async (senderId: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const params: { [key: string]: any } = {
    sender_id: senderId,
  };

  const {
    data,
  }: { data: { gifts: GiftCardBySenderType[]; total_gifts: number } } =
    await serverApi.get(`/stores/${String(storeId)}/gifts`, { params });
  return data;
};

export const useGetAllGiftsByCount = (
  offset = 0,
  orderBy: string,
  debouncedCustomerSearch: string,
  startDate?: Date | null,
  endDate?: Date | null,
) => {
  return useQuery({
    queryKey: [
      "gifts_count",
      { offset, orderBy, debouncedCustomerSearch, startDate, endDate },
    ],
    queryFn: () =>
      getAllGiftsByCount(
        offset,
        orderBy,
        debouncedCustomerSearch,
        startDate,
        endDate,
      ),
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000, // 5mins
  });
};

export const useGetAllGiftsBySenderId = (senderId: string) => {
  return useQuery({
    queryKey: ["gift_cards_by_sender_id", senderId],
    queryFn: () => getAllGiftsBySenderId(senderId),
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000, // 5mins
  });
};
