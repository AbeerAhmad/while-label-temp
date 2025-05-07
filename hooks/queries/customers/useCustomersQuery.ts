import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { Customer } from "@/types";
import { getFromLocalStorage } from "@/utils";

const getCustomers = async (
  filter: string,
  order_by: string,
  sort_by: string,
  offset_value = 0,
  status: string | undefined,
  subscriptionFilter: string | undefined,
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: offset_value,
    order_by: order_by,
    sort_by: sort_by,
  };

  if (filter) {
    params.q = filter;
  }
  if (status === "active") {
    params.blocked = false;
  }

  if (status === "deactivated") {
    params.blocked = true;
  }

  if (subscriptionFilter) {
    params.subscription_status = subscriptionFilter;
  }

  const { data }: { data: { customers: Customer[]; total_customers: number } } =
    await serverApi.get(`/stores/${String(storeId)}/customers`, {
      params,
    });
  return data;
};

const getCustomerByExternalId = async (external_customer_id: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const { data }: { data: { customer: Customer } } = await serverApi.get(
    `/stores/${String(storeId)}/customers/${external_customer_id}/external`,
    {},
  );
  return data;
};

const getCustomerById = async (customer_id: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const { data }: { data: { customer: Customer } } = await serverApi.get(
    `/stores/${String(storeId)}/customers/${customer_id}`,
    {},
  );
  return data;
};

const getCustomerLoyalty = async (customer_id: string) => {
  let balance = "";
  if (customer_id) {
    const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

    const { data } = await serverApi.get(
      `/stores/${String(storeId)}/customers/${customer_id}/loyalty`,
    );
    balance = data?.account?.balance ?? "";
  }
  return balance;
};

export const useGetCustomers = (
  filter: string,
  order_by: string,
  sort_by = "created_at",
  page?: number,
  status = "all_customers",
  subscriptionFilter = "all",
) => {
  return useQuery({
    queryKey: [
      "customers",
      page,
      { filter, order_by, sort_by, status, subscriptionFilter },
    ],
    queryFn: () => {
      return getCustomers(
        filter,
        order_by,
        sort_by,
        page,
        status,
        subscriptionFilter,
      );
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};

export const useGetCustomerByExternalId = (external_customer_id: string) => {
  return useQuery({
    queryKey: ["external_customers", external_customer_id],
    queryFn: () => {
      return getCustomerByExternalId(external_customer_id);
    },
    enabled: !!external_customer_id,
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};

export const useGetCustomerLoyalty = (customer_id: string) => {
  return useQuery({
    queryKey: ["customer_loyalty", customer_id],
    queryFn: () => {
      return getCustomerLoyalty(customer_id);
    },
    enabled: !!customer_id,
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};

export const useGetCustomerById = (customer_id: string) => {
  return useQuery({
    queryKey: ["customers", customer_id],
    queryFn: () => {
      return getCustomerById(customer_id);
    },
    enabled: !!customer_id,
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};
