import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Plan } from "@/types/Plan";
import {
  clearUndefinedAndNull,
  getErrorMessage,
  getFromLocalStorage,
} from "@/utils";

type StoreCreditMutationType = {
  name: string;
  label: string;
  price: string | number;
  discount_amount: string | number;
  discount_type: string;
  auto_renew: boolean;
  ui_order: number;
};

const createStoreCreditPlan = async (payload: StoreCreditMutationType) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const {
    data,
  }: {
    data: {
      plan: Plan;
    };
  } = await serverApi.post(
    `/stores/${String(storeId)}/plans`,
    clearUndefinedAndNull<typeof payload>(payload),
  );
  return data.plan;
};

const updateStoreCreditPlan = async (
  payload: StoreCreditMutationType | { promoted: boolean },
  plan_id: string,
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const {
    data,
  }: {
    data: {
      plan: Plan;
    };
  } = await serverApi.put(
    `/stores/${String(storeId)}/plans/${plan_id}`,
    clearUndefinedAndNull<typeof payload>(payload),
  );
  return data.plan;
};

const deleteStoreCreditPlan = async (plan_id: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  await serverApi.put(`/stores/${String(storeId)}/plans/${plan_id}`, {
    active: false,
  });
  return plan_id;
};

export const useCreateStoreCreditPlan = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: StoreCreditMutationType) => {
      return createStoreCreditPlan(payload);
    },
    onSuccess: (newPlan) => {
      queryClient.setQueryData(["store_credit_plans"], (oldData: Plan[]) => {
        return [...oldData, newPlan];
      });
      toast.success("Plan successfully created");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useUpdateStoreCreditPlan = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (
      payload: (StoreCreditMutationType | { promoted: boolean }) & {
        plan_id: string;
      },
    ) => {
      const { plan_id, ...data } = payload;
      return updateStoreCreditPlan(data, plan_id);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["store_credit_plans"] });
      toast.success("Plan successfully updated");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useDeleteStoreCreditPlan = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (planId: string) => {
      return deleteStoreCreditPlan(planId);
    },
    onSuccess: (planId) => {
      queryClient.setQueryData(["store_credit_plans"], (oldData: Plan[]) => {
        return oldData?.filter((data) => data.plan_id !== planId);
      });
      toast.success("Plan deleted");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
