import { useEffect, useState } from "react";

import sessionConfig from "@/config/session";
import { getFromLocalStorage } from "@/utils";

import { useGetMerchantNotifications } from "./queries/notifications/useMerchantNotificationsQuery";

const useNotifications = (page = 0) => {
  const { data, isLoading, isPlaceholderData } =
    useGetMerchantNotifications(page);
  const [readNotifications, setReadNotifications] = useState(new Set());

  const unreadNotificationsCount = (
    data?.merchantNotifications?.filter(
      (notification) =>
        !readNotifications.has(notification.merchant_notification_id),
    ) || []
  ).length;

  const markAsRead = (notificationId: string): void => {
    setReadNotifications((prevReadNotifications) => {
      const updatedReadNotifications = new Set(prevReadNotifications);
      updatedReadNotifications.add(notificationId);
      localStorage.setItem(
        sessionConfig.readNotifications,
        JSON.stringify(Array.from(updatedReadNotifications)),
      );
      window.dispatchEvent(new Event("storage"));
      return updatedReadNotifications;
    });
  };

  const markAllAsRead = (): void => {
    const updatedReadNotifications = new Set(readNotifications);
    data?.merchantNotifications?.forEach((notification) => {
      if (!readNotifications.has(notification.merchant_notification_id)) {
        updatedReadNotifications.add(notification.merchant_notification_id);
      }
    });

    if (updatedReadNotifications?.size !== readNotifications?.size) {
      setReadNotifications(updatedReadNotifications);
      localStorage.setItem(
        sessionConfig.readNotifications,
        JSON.stringify(Array.from(updatedReadNotifications)),
      );
      window.dispatchEvent(new Event("storage"));
    }
  };

  const handleReadNotifications = () => {
    const readNotificationsStored = getFromLocalStorage<string[]>(
      sessionConfig.readNotifications,
    );

    if (readNotificationsStored) {
      setReadNotifications(new Set(readNotificationsStored));
    }
  };

  useEffect(() => {
    handleReadNotifications();
    window.addEventListener("storage", handleReadNotifications);
    return () => window.removeEventListener("storage", handleReadNotifications);
  }, []);

  return {
    data,
    readNotifications,
    unreadNotificationsCount,
    isLoading,
    isPlaceholderData,
    markAsRead,
    markAllAsRead,
  };
};

export default useNotifications;
