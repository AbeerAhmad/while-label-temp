import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT, ORDER_TYPES } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { OrderCustomerType, OrderRiskLevel } from "@/types/Order";
import { Plan } from "@/types/Plan";
import { getFromLocalStorage } from "@/utils";

const getAllStoreCreditPlans = async () => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: 0,
  };

  const { data }: { data: { plans: Plan[]; total: number } } =
    await serverApi.get(`/stores/${String(storeId)}/plans`, { params });

  const plans =
    data.plans
      .filter((p) => p?.active)
      ?.sort((a, b) => a?.ui_order - b?.ui_order) ?? [];
  return plans;
};

const getStoreCreditTransactions = async (
  page = 0,
  orderBy: string,
  startDate?: Date | null,
  endDate?: Date | null,
  riskFilter?: OrderRiskLevel | null,
) => {
  const storeId = getFromLocalStorage<string>(
    sessionConfig.activeStore,
  ) as string;

  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: page,
    order_by: orderBy,
  };

  if (riskFilter !== null) {
    params.risk_level = riskFilter;
  }

  if (startDate && endDate) {
    params.start_date = startDate;
    params.end_date = endDate;
  }
  params.order_type = [ORDER_TYPES.STORE_CREDIT_RELOAD];

  const {
    data,
  }: { data: { orders: OrderCustomerType[]; total_orders: number } } =
    await serverApi.get(`/stores/${storeId}/orders`, { params });

  return data;
};

export const useGetAllStoreCreditPlans = () => {
  return useQuery({
    queryKey: ["store_credit_plans"],
    queryFn: () => getAllStoreCreditPlans(),
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000, // 5mins
  });
};

export const useGetStoreCreditTransactions = (
  page = 0,
  orderBy: string,
  startDate: Date | null,
  endDate: Date | null,
  riskFilter?: OrderRiskLevel | null,
) => {
  return useQuery({
    queryKey: [
      "store_credit_transactions",
      page,
      { orderBy, startDate, endDate, riskFilter },
    ],
    queryFn: () =>
      getStoreCreditTransactions(page, orderBy, startDate, endDate, riskFilter),
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000, // 5mins
  });
};
