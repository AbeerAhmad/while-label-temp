import { useMutation, useQueryClient } from "@tanstack/react-query";

import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { getErrorMessage } from "@/utils";

type UpdateCustomerType = {
  blocked?: boolean;
  store_id: string;
  customer_id: string;
  active?: boolean;
};

type UpdateCustomerLoyaltyType = {
  store_id: string;
  customer_id: string;
  points: number;
  reason: string;
};

const updateCustomer = async (payload: UpdateCustomerType) => {
  const { store_id, customer_id, ...rest } = payload;
  await serverApi.put(
    `admin/stores/${store_id}/customers/${String(customer_id)}`,
    rest,
  );
};

const updateCustomerPoints = async (payload: UpdateCustomerLoyaltyType) => {
  const { store_id, customer_id, ...rest } = payload;
  await serverApi.post(
    `admin/stores/${store_id}/customers/${String(customer_id)}/loyalty`,
    rest,
  );
};

export const useAdminUpdateCustomer = () => {
  const toast = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateCustomerType) => updateCustomer(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin_customers"],
      });

      toast.success("Customer updated");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useAdminUpdateCustomerPoints = () => {
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: UpdateCustomerLoyaltyType) =>
      updateCustomerPoints(payload),
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error));
    },
  });
};
