import { useMutation } from "@tanstack/react-query";

import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { getErrorMessage } from "@/utils";

type createMerchantNotificationsType = {
  title: string;
  body: string;
  store_id: string | null;
  all_stores: boolean;
  severity: "normal" | "warning" | "alert";
  show_at: Date;
};

const createMerchantNotification = async (
  payload: createMerchantNotificationsType,
) => {
  await serverApi.post(`/admin/merchant-notifications`, payload);
};

export const useCreateMerchantNotifications = () => {
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: createMerchantNotificationsType) =>
      createMerchantNotification(payload),
    onSuccess: () => {
      toast.success("Merchant Notification Created");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error));
    },
  });
};
