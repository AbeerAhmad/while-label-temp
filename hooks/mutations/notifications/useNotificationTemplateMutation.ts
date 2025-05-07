import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { DynamicNotificationsTemplatesType } from "@/types/Notification";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

const updateNotificationTemplate = async (
  payload: DynamicNotificationsTemplatesType,
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { notification_template_id, ...payloadData } = payload;
  const {
    data,
  }: { data: { notification_template: DynamicNotificationsTemplatesType } } =
    await serverApi.put(
      `/stores/${String(storeId)}/notifications-templates/${String(
        notification_template_id,
      )}`,
      {
        ...payloadData,
      },
    );
  return data;
};

const deleteNotificationTemplate = async (notification_template_id: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  await serverApi.delete(
    `/stores/${String(storeId)}/notifications-templates/${String(
      notification_template_id,
    )}`,
  );
};

const createNotificationtemplate = async (
  payload: DynamicNotificationsTemplatesType,
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const {
    data,
  }: { data: { notification_template: DynamicNotificationsTemplatesType } } =
    await serverApi.post(
      `/stores/${String(storeId)}/notifications-templates`,
      payload,
    );
  return data;
};

const useCreateNotificationTemplate = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (payload: DynamicNotificationsTemplatesType) => {
      return createNotificationtemplate(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["notifications_templates"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
const useUpdateNotificationTemplate = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (payload: DynamicNotificationsTemplatesType) => {
      return updateNotificationTemplate(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["notifications_templates"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
const useDeleteNotificationTemplate = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (notification_template_id: string) => {
      return deleteNotificationTemplate(notification_template_id);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["notifications_templates"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
export {
  useCreateNotificationTemplate,
  useDeleteNotificationTemplate,
  useUpdateNotificationTemplate,
};
