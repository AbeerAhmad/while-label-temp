import { Divider, Link, Pagination } from "@nextui-org/react";
import { intlFormatDistance } from "date-fns";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { FC, useState } from "react";

import {
  LIMIT,
  MERCHANT_NOTIFICATION_SEVERITY_COLORS,
} from "@/config/constants";
import useNotifications from "@/hooks/useNotifications";
import useSkeleton from "@/hooks/v2/useSkeleton";

const MerchantNotificationLogs: FC = () => {
  const [page, setPage] = useState<number>(0);

  const {
    isLoading,
    isPlaceholderData,
    markAllAsRead,
    markAsRead,
    unreadNotificationsCount,
    data,
    readNotifications,
  } = useNotifications(page);

  const router = useRouter();
  const skeleton = useSkeleton();

  return (
    <div className="relative w-full sm:p-4">
      <div className="flex items-center gap-2 border border-[#E1E3E5] bg-white sm:mt-2">
        <Link
          className=" flex h-full cursor-pointer items-center gap-3 py-4 pl-3"
          onClick={() => router.back()}
        >
          <div className="w-5 sm:w-[25px]">
            <Image
              width={25}
              height={25}
              src={"/svg/back-button-exit.svg"}
              alt="exit"
            />
          </div>
          <h1 className="text-[1rem] text-black sm:text-base">Back</h1>
        </Link>
        <div className="h-20 border-l border-[#E1E3E5] sm:h-16"></div>
        <div className="flex flex-1 flex-wrap items-center justify-between py-2 ">
          <h3 className="pl-2 text-xl font-medium sm:pl-4 sm:text-2xl">
            Notifications
          </h3>
          {unreadNotificationsCount > 0 && (
            <Link
              onClick={markAllAsRead}
              className="cursor-pointer break-words p-2 text-sm text-[#2C6ECB] sm:px-5"
            >
              Mark all as read
            </Link>
          )}
        </div>
      </div>

      <div className="p-4 sm:px-0">
        <div className="rounded-t-xl border border-[#D2D5D8] bg-white">
          {isLoading || isPlaceholderData
            ? skeleton.list()
            : data?.merchantNotifications?.map((notification, index) => {
                const isRead = readNotifications.has(
                  notification.merchant_notification_id,
                );
                const unReadColor =
                  MERCHANT_NOTIFICATION_SEVERITY_COLORS[notification.severity];
                const body = notification?.body.replace(
                  /(http:\/\/[^\s]+)/g,
                  '<a href="$1" style="color: #0171EA;" target="_blank" rel="noopener noreferrer">$1</a>',
                );
                return (
                  <div
                    key={notification.merchant_notification_id}
                    onMouseEnter={() =>
                      !isRead &&
                      markAsRead(notification.merchant_notification_id)
                    }
                  >
                    <div className=" flex gap-1 border-white">
                      <div className="w-full px-3 py-6 hover:bg-[#F2F7FE]">
                        <div className="flex flex-wrap-reverse items-center justify-between">
                          <h2
                            className={`text-sm font-medium ${
                              isRead ? "" : unReadColor
                            }`}
                          >
                            {notification.title}
                          </h2>
                          <p className="text-sm text-pd-gray-550">
                            {intlFormatDistance(
                              new Date(notification.show_at),
                              Date.now(),
                              {
                                style: "narrow",
                              },
                            )}
                          </p>
                        </div>
                        <p
                          className="max-w-60 break-words text-sm text-pd-gray-550 sm:max-w-[19rem] lg:max-w-[22rem]"
                          dangerouslySetInnerHTML={{ __html: body }}
                        />
                      </div>
                    </div>
                    {data.merchantNotifications?.length - 1 !== index && (
                      <Divider />
                    )}
                  </div>
                );
              })}
        </div>
        <div className=" flex min-h-12 w-full flex-col items-center overflow-hidden rounded-b-md border-x border-b border-[#D2D5D8] ">
          <div className="w-full border-b border-[#D2D5D8] bg-[#FAFBFB] py-5 text-center ">
            <p className="text-sm text-pd-gray-550">
              Showing {data?.merchantNotifications?.length} of{" "}
              {data?.totalMerchantNotifications} results
            </p>
          </div>
          <div className="flex w-full justify-center py-5">
            <Pagination
              disableCursorAnimation
              classNames={{
                item: "data-[active=true]:text-pd-blue-500 data-[active=true]:bg-transparent w-5 h-6 rounded-md",
                prev: "border border-pd-gray-350 rounded-none rounded-l-md",
                next: "border border-pd-gray-350 rounded-none rounded-r-md",
              }}
              showControls
              variant="light"
              color="primary"
              page={1}
              total={Math.ceil((data?.totalMerchantNotifications ?? 0) / LIMIT)}
              onChange={(page) => {
                setPage((page - 1) * LIMIT);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MerchantNotificationLogs;
