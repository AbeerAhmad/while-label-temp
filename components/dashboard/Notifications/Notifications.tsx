import { useRouter } from "next/router";
import type { FC } from "react";
import React, { useState } from "react";

import FeatureToggle from "@/components/FeatureToggle";
import Spacer from "@/components/Spacer";
import Button from "@/components/v2/Button";
import Spinner from "@/components/v2/Spinner";
import { FEATURE_FLAGS } from "@/config/constants";
import sessionConfig from "@/config/session";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import { NotificationObject, User } from "@/types";
import { getFromLocalStorage } from "@/utils";

import AdvancePushNotifications from "./AdvancePushNotifications";
import CreateNotification from "./CreateNotification";
import DynamicNotifications from "./DynamicNotifications";
import NotificationTemplate from "./NotificationTemplate";
import OrderStatusNotifications from "./OrderStatusNotifications";
import StreakPushNotifications from "./StreakPushNotifications";

const Notifications: FC = () => {
  const router = useRouter();

  const [defaultSendNotificationValues, setDefaultSendNotificationValues] =
    useState<NotificationObject>({
      title: "",
      body: "",
    });

  const { data: store, isLoading } = useGetActiveStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const sendNotificationModalController = useModal();
  const notificationTemplateModalController = useModal();
  const { hasPermission } = usePermissions(user);
  const createNotificationPermission = hasPermission("notification:create");

  if (isLoading) {
    return (
      <div className="flex min-h-[50dvh] w-full flex-col items-center justify-center">
        <Spinner loading size="lg" />
      </div>
    );
  }

  return (
    <div className="w-full p-4">
      <div className="flex flex-col items-start justify-between gap-2 pb-6 md:flex-row md:items-center md:gap-0">
        <h3 className="text-xl font-medium md:pb-2 md:text-2xl">
          Notifications
        </h3>
        {store?.features_flag?.dynamic_notifications && (
          <div className="flex flex-row-reverse flex-wrap-reverse items-center justify-end gap-2 md:flex-row md:flex-nowrap">
            <Button
              onClick={() => router.push(`/dashboard/push-notifications/logs`)}
              variant="bordered"
              color="default"
              className=" border-pd-gray-450 text-sm text-black "
              data-cy="notification_history"
            >
              Notification history
            </Button>

            <Button
              data-cy="create_push_notification"
              isDisabled={!createNotificationPermission}
              className="text-sm"
              onClick={() => sendNotificationModalController.openModal()}
            >
              Create a Notification
            </Button>
          </div>
        )}
      </div>
      <FeatureToggle
        displayFeatureName="notification"
        featureFlag={FEATURE_FLAGS["Push notifications"]}
        permissionKey="featureFlag:update"
      />
      <div className="flex size-full flex-col gap-6">
        <DynamicNotifications />
        <OrderStatusNotifications />
        <AdvancePushNotifications />
        <StreakPushNotifications />
        <Spacer height={40} />
      </div>

      <CreateNotification
        selectedTemplate={defaultSendNotificationValues}
        onChooseTemplate={() => {
          sendNotificationModalController.closeModal();
          notificationTemplateModalController.openModal();
        }}
        sendNotificationModalController={sendNotificationModalController}
        store={store}
      />
      <NotificationTemplate
        onSubmit={(title: string, body: string) => {
          sendNotificationModalController.openModal();
          setDefaultSendNotificationValues({ title, body });
          notificationTemplateModalController.closeModal();
        }}
        notificationTemplateModalController={
          notificationTemplateModalController
        }
        onBackPress={() => {
          sendNotificationModalController.openModal();
          notificationTemplateModalController.closeModal();
        }}
      />
    </div>
  );
};

export default Notifications;
