import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Customer } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

type BlockCustomerMutationType = {
  customerId: string;
  blocked: boolean;
  blocked_info?: string | null;
};

type UpdateCustomerMutationType = {
  customer_id: string;
  first_name: string;
  last_name: string;
  birthday?: string;
};

const blockCustomer = async (payload: BlockCustomerMutationType) => {
  const { customerId, ...restPayload } = payload;

  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const {
    data,
  }: {
    data: { customer: Customer };
  } = await serverApi.put(
    `/stores/${storeId as string}/customers/${String(customerId)}/block`,
    {
      ...restPayload,
    },
  );
  return data;
};

const updateCustomer = async (payload: UpdateCustomerMutationType) => {
  const { customer_id, ...restPayload } = payload;

  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const {
    data,
  }: {
    data: Customer;
  } = await serverApi.put(
    `/stores/${storeId as string}/customers/${String(customer_id)}`,
    {
      ...restPayload,
    },
  );
  return data;
};

export const useBlockCustomer = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: BlockCustomerMutationType) => {
      return blockCustomer(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["customers"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: UpdateCustomerMutationType) => {
      return updateCustomer(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["customers"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
