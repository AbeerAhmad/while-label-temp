import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { SubscriptionPlan } from "@/types/SubscriptionPlan";
import {
  clearUndefinedAndNull,
  getErrorMessage,
  getFromLocalStorage,
} from "@/utils";

type SubscriptionPlanMutationType = { [key: string]: any };

const createSubscriptionPlan = async (
  payload: SubscriptionPlanMutationType,
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: { subscription_plans: SubscriptionPlan } } =
    await serverApi.post(
      `/stores/${String(storeId)}/subscription-plans`,
      clearUndefinedAndNull<SubscriptionPlan>(payload),
    );
  return data.subscription_plans;
};

const updateSubscriptionPlan = async (
  subscription_plan_id: string,
  payload: SubscriptionPlanMutationType,
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: { subscription_plans: SubscriptionPlan } } =
    await serverApi.put(
      `/stores/${String(storeId)}/subscription-plans/${subscription_plan_id}`,
      {
        ...payload,
      },
    );
  return data.subscription_plans;
};

const deleteSubscriptionPlan = async (subscriptionPlanId: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: { subscription_plans: SubscriptionPlan } } =
    await serverApi.delete(
      `/stores/${String(storeId)}/subscription-plans/${subscriptionPlanId}`,
    );
  return data.subscription_plans;
};

export const useCreateSubscriptionPlan = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (data: SubscriptionPlanMutationType) => {
      return createSubscriptionPlan(data);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["subscription_plans"] });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useUpdateSubscriptionPlan = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (
      data: SubscriptionPlanMutationType & { subscription_plan_id: string },
    ) => {
      const { subscription_plan_id, ...payload } = data;
      return updateSubscriptionPlan(subscription_plan_id, payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["subscription_plans"] });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useDeleteSubscriptionPlan = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (subscriptionPlanId: string) => {
      return deleteSubscriptionPlan(subscriptionPlanId);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["subscription_plans"] });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
