import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { LoyaltyEvent, Order as SquareOrderType } from "square";

import { LIMIT, ORDER_TYPES } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { Customer, Order } from "@/types";
import { OrderRiskLevel } from "@/types/Order";
import { getFromLocalStorage } from "@/utils";

interface DataType extends Order, Customer {
  name?: string;
}

type OrderDeliveryType = {
  delivery_status: string;
  cancellation_reason: string;
  tracking_url: string;
};

const getAllOrders = async (
  filter: string | undefined,
  orderBy: string,
  sortBy: string,
  page = 0,
  locationId?: string | null,
  customerId?: string | null,
  startDate?: Date | null,
  endDate?: Date | null,
  riskFilter?: OrderRiskLevel | null,
  fulfillmentType?: string,
) => {
  const storeId = getFromLocalStorage<string>(
    sessionConfig.activeStore,
  ) as string;

  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: page,
    order_by: orderBy,
    sort_by: sortBy,
  };

  if (riskFilter !== null) {
    params.risk_level = riskFilter;
  }
  if (fulfillmentType && fulfillmentType !== "all") {
    params.fulfillment_type = fulfillmentType;
  }

  if (filter) {
    params.q = filter;
  }

  if (locationId !== "All locations") {
    params.location_id = locationId;
  }

  if (customerId) {
    params.customer_id = customerId;
  }
  if (startDate && endDate) {
    params.start_date = startDate;
    params.end_date = endDate;
  }
  params.order_type = [
    ORDER_TYPES.REGULAR_CHECKOUT,
    ORDER_TYPES.SUBSCRIPTION_PURCHASE,
  ];

  const { data }: { data: { orders: DataType[]; total_orders: number } } =
    await serverApi.get(`/stores/${storeId}/orders`, { params });

  return data;
};

const getOrderDetails = async (externalOrderId: string) => {
  const storeId = getFromLocalStorage<string>(
    sessionConfig.activeStore,
  ) as string;

  const {
    data,
  }: {
    data: { order: SquareOrderType; loyaltyEvents: LoyaltyEvent[] | undefined };
  } = await serverApi.get(
    `/stores/${storeId}/orders/${externalOrderId}/external`,
    {},
  );
  return data;
};

const getOrdersByCustomerId = async (customerId: string) => {
  const storeId = getFromLocalStorage<string>(
    sessionConfig.activeStore,
  ) as string;

  const params: { [key: string]: any } = {
    customer_id: customerId,
  };

  const { data }: { data: { orders: DataType[]; total_orders: number } } =
    await serverApi.get(`/stores/${storeId}/orders`, { params });

  return data;
};

const getOrderDeliveryStatus = async (externalOrderId: string) => {
  const storeId = getFromLocalStorage<string>(
    sessionConfig.activeStore,
  ) as string;

  const { data }: { data: OrderDeliveryType } = await serverApi.get(
    `/stores/${storeId}/orders/${externalOrderId}/delivery-status`,
    {},
  );
  return data;
};

export const useGetAllOrders = (
  orderBy: string,
  sortBy = "created_at",
  page?: number,
  filter?: string,
  locationId?: string | null,
  startDate?: Date | null,
  endDate?: Date | null,
  riskFilter?: OrderRiskLevel | null,
  fulfillmentType?: string,
) => {
  const searchParams = useSearchParams();
  const customerId = searchParams.get("customer_id");

  return useQuery({
    queryKey: [
      "orders",
      page,
      {
        filter,
        orderBy,
        sortBy,
        locationId,
        customerId,
        startDate,
        endDate,
        riskFilter,
        fulfillmentType,
      },
    ],
    queryFn: () => {
      return getAllOrders(
        filter,
        orderBy,
        sortBy,
        page,
        locationId,
        customerId,
        startDate,
        endDate,
        riskFilter,
        fulfillmentType,
      );
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};

export const useGetOrderDetails = (externalOrderId: string) => {
  return useQuery({
    queryKey: ["orders", externalOrderId],
    queryFn: () => {
      return getOrderDetails(externalOrderId);
    },
    enabled: !!externalOrderId,
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};

export const useGetOrderDeliveryStatus = (
  externalOrderId: string,
  orderType: string,
) => {
  return useQuery({
    queryKey: ["order_delivery_status", externalOrderId],
    queryFn: () => {
      return getOrderDeliveryStatus(externalOrderId);
    },
    retry: false,
    enabled: !!externalOrderId && orderType === "delivery",
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};

export const useGetOrdersByCustomerId = (customerId: string) => {
  return useQuery({
    queryKey: ["orders", customerId],
    queryFn: () => {
      return getOrdersByCustomerId(customerId);
    },
    enabled: !!customerId,
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};
