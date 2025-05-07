import { useMutation, useQueryClient } from "@tanstack/react-query";

import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { ConsumerNotification } from "@/types";
import { UpdateConsumerNotificationInput } from "@/types/ConsumerNotifications";
import { getErrorMessage } from "@/utils";

type Input = Omit<ConsumerNotification, "store_id">;

const createConsumerNotification = async (store_id: string, payload: Input) => {
  await serverApi.post(`/stores/${store_id}/consumer-notifications`, {
    ...payload,
  });
};

const updateConsumerNotification = async (
  store_id: string,
  consumer_notification_id: string,
  payload: Partial<Input>,
) => {
  await serverApi.put(
    `/stores/${store_id}/consumer-notifications/${consumer_notification_id}`,
    {
      ...payload,
    },
  );
};

const deleteConsumerNotification = async (
  store_id: string,
  consumer_notification_id: string,
) => {
  await serverApi.delete(
    `/stores/${store_id}/consumer-notifications/${consumer_notification_id}`,
  );
};

export const useCreateConsumerNotification = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (
      payload: Omit<ConsumerNotification, "consumer_notification_id">,
    ) => {
      const { store_id, ...data } = payload;
      return createConsumerNotification(store_id, data);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["consumer_notifications"],
      });
      toast.success("Banner created successfully");
    },
  });
};

export const useUpdateConsumerNotification = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: UpdateConsumerNotificationInput) => {
      const { store_id, consumer_notification_id, ...data } = payload;
      return updateConsumerNotification(
        store_id,
        String(consumer_notification_id),
        data,
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["consumer_notifications"],
      });
      toast.success("Banner updated successfully");
    },
  });
};

export const useDeleteConsumerNotification = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: {
      store_id: string;
      consumer_notification_id: string;
    }) => {
      return deleteConsumerNotification(
        payload.store_id,
        payload.consumer_notification_id,
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["consumer_notifications"],
      });
      toast.success("Banner deleted successfully");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
