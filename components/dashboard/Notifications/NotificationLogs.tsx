import { Link } from "@nextui-org/react";
import { format, formatDistanceToNow, isFuture } from "date-fns";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { FC, ReactNode, useEffect, useState } from "react";

import Button from "@/components/v2/Button";
import Chip from "@/components/v2/Chip";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Table from "@/components/v2/Table";
import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { NotificationLogsType, User } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

type NotificationLogsTableType = {
  key: string;
  subject: ReactNode;
  messageBody: string;
  sentTo: string;
  sentVia: string;
  sent: ReactNode;
};

const notificationLogsTableColumns = [
  {
    key: "subject",
    label: "Subject",
  },
  {
    key: "messageBody",
    label: "Message body",
  },
  {
    key: "sentTo",
    label: "Sent to",
  },
  {
    key: "sentVia",
    label: "Sent via",
  },
  {
    key: "sent",
    label: "Sent",
  },
];

const NotificationLogs: FC = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const [notificationLogs, setNotificationLogs] = useState<
    NotificationLogsType[]
  >([]);
  const [notificationLogsTableData, setNotificationLogsTableData] = useState<
    NotificationLogsTableType[]
  >([]);
  const [totalNotificationLogs, setTotalNotificationLogs] = useState<number>(0);
  const [loadingNotificationLogs, setLoadingNotificationLogs] =
    useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [canceledNotifications, setCanceledNotifications] = useState<string[]>(
    [],
  );

  const router = useRouter();
  const skeleton = useSkeleton();
  const toast = useToast();
  const confirmationModalController = useModal<{
    notification: NotificationLogsType;
  }>();
  const { hasPermission } = usePermissions(user);
  const updateNotificationPermission = hasPermission("notification:update");

  const getNotificationLogs = async (page = 0) => {
    setLoading(true);

    const params: { [key: string]: any } = {
      limit: LIMIT,
      offset: page,
    };

    try {
      const { data } = await serverApi.get(
        `/stores/${String(storeId)}/notifications`,
        { params },
      );
      if (data?.logs && data?.total_logs) {
        setNotificationLogs(data?.logs as NotificationLogsType[]);
        setTotalNotificationLogs(Number(data?.total_logs));
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoadingNotificationLogs(false);
      setLoading(false);
    }
  };

  const handleDelete = async (notification: NotificationLogsType) => {
    setLoading(true);

    try {
      await serverApi.put(
        `/stores/${String(storeId)}/notifications/${notification.log_id}`,
        {},
      );
      setCanceledNotifications([...canceledNotifications, notification.log_id]);
      toast.success("Notification successfully canceled");
      confirmationModalController.closeModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void getNotificationLogs();
  }, []);

  useEffect(() => {
    if (notificationLogs) {
      setNotificationLogsTableData(
        notificationLogs.map((log: NotificationLogsType) => {
          return {
            key: log.log_id,
            subject: <h1 className="font-medium">{log.title}</h1>,
            messageBody: `${log.body}`,
            sentTo: `${log.data.sent_to}`,
            sentVia: `Mobile push notification`,
            sent: isFuture(new Date(log.start_date)) ? (
              canceledNotifications.includes(log?.log_id) ? (
                <Chip radius="sm"> Canceled </Chip>
              ) : (
                <div>
                  <p>{`Scheduled to be sent on  ${format(
                    new Date(log.start_date),
                    "MM/dd/yyyy, 'at' h:mm a",
                  )}`}</p>
                  <Button
                    radius="sm"
                    size="sm"
                    className="bg-[#FED3D1] text-[#D82C0D]"
                    isLoading={loading}
                    onClick={() => {
                      confirmationModalController.openModal({
                        notification: log,
                      });
                    }}
                    data-cy={"cancel_push_notification"}
                  >
                    Cancel
                  </Button>
                </div>
              )
            ) : (
              `${formatDistanceToNow(new Date(log.start_date), {
                includeSeconds: true,
              })} ago`
            ),
          };
        }),
      );
    }
  }, [notificationLogs, canceledNotifications]);

  return (
    <div className="w-full p-4">
      <div className="mt-2 flex items-center gap-4 border border-[#E1E3E5] bg-white">
        <Link
          className=" flex h-full cursor-pointer items-center gap-3 py-4 pl-3"
          onClick={() => router.push(`/dashboard/push-notifications`)}
        >
          <div>
            <Image
              width={25}
              height={25}
              src={"/svg/back-button-exit.svg"}
              alt="exit"
            />
          </div>
          <h1 className="text-black">Back</h1>
        </Link>
        <h3 className=" border-l border-[#E1E3E5] py-4 pl-4 text-2xl font-medium">
          Notification history
        </h3>
      </div>

      <div className="py-4">
        {loadingNotificationLogs ? (
          skeleton.list()
        ) : (
          <div className="bg-white ">
            <Table
              className="overflow-x-auto"
              removeWrapper
              columns={notificationLogsTableColumns}
              rows={notificationLogsTableData}
              total={totalNotificationLogs}
              limit={LIMIT}
              isLoading={loading}
              paginationAction={getNotificationLogs}
              showPagination={true}
            />
          </div>
        )}
      </div>
      <ConfirmationModal
        isDisabled={!updateNotificationPermission}
        isOpen={confirmationModalController.isOpen}
        onOpenChange={confirmationModalController.onOpenChange}
        onClose={confirmationModalController.closeModal}
        title="Cancel scheduled notification?"
        successButtonLoader={loading}
        handleSubmit={async () => {
          if (confirmationModalController.modalData?.notification) {
            await handleDelete(
              confirmationModalController.modalData?.notification,
            );
          }
        }}
        confirmButtonCyLabel="confirm_cancel_notification"
      >
        <p className="py-3">
          Are you sure you want to cancel this scheduled notification?
        </p>
      </ConfirmationModal>
    </div>
  );
};

export default NotificationLogs;
