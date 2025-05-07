import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { Coupon } from "@/types";
import { getFromLocalStorage } from "@/utils";
interface CouponDetail {
  coupons: Coupon;
  customers_count: number;
  revenue: string;
  total_discount: string;
  usage_count: number;
}
const getCoupons = async (
  filter: string,
  orderBy: string,
  statusFilter: "active" | "deactivated" | "expired" | undefined,
  typeFilter: "birthday" | "regular" | undefined,
  offset_value = 0,
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: offset_value,
    order_by: orderBy,
  };

  if (filter) {
    params.q = filter;
  }

  if (statusFilter === "active") {
    params.active = true;
  }

  if (statusFilter === "deactivated") {
    params.active = false;
  }

  if (statusFilter === "expired") {
    params.expired = true;
  }
  if (typeFilter) {
    params.is_birthday = typeFilter === "birthday";
  }
  const { data }: { data: { coupons: Coupon[]; total: number } } =
    await serverApi.get(`/stores/${String(storeId)}/coupons`, {
      params,
    });
  return data;
};
const getSingleCoupon = async (couponId: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: CouponDetail } = await serverApi.get(
    `/stores/${String(storeId)}/coupons/${String(couponId)}`,
  );
  return data;
};

export const useGetCoupons = (
  filter: string,
  orderBy: string,
  statusFilter: "active" | "deactivated" | "expired" | undefined,
  typeFilter: "birthday" | "regular" | undefined,
  page?: number,
) => {
  return useQuery({
    queryKey: ["coupons", { filter, orderBy, statusFilter, typeFilter, page }],
    queryFn: () => {
      return getCoupons(filter, orderBy, statusFilter, typeFilter, page);
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};

export const useGetSingleCoupon = (couponId: string) => {
  return useQuery({
    queryKey: ["coupons", couponId],
    queryFn: () => {
      return getSingleCoupon(couponId);
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};
