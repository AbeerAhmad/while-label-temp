import {
  Badge,
  Button,
  Divider,
  Image,
  Link,
  Popover as NextPopover,
  PopoverContent,
  PopoverTrigger,
} from "@nextui-org/react";
import { formatDistance } from "date-fns";
import { useRouter } from "next/router";
import React from "react";

import { MERCHANT_NOTIFICATION_SEVERITY_COLORS } from "@/config/constants";
import useNotifications from "@/hooks/useNotifications";

const NavNotifications = () => {
  const router = useRouter();

  const {
    isLoading,
    markAllAsRead,
    markAsRead,
    data,
    readNotifications,
    unreadNotificationsCount,
  } = useNotifications();

  return (
    <div>
      <NextPopover
        classNames={{
          base: "w-full",
        }}
      >
        <PopoverTrigger>
          <Button
            isIconOnly
            aria-label="more than 99 notifications"
            variant="light"
          >
            <Badge
              size="sm"
              content={
                unreadNotificationsCount > 0
                  ? `${unreadNotificationsCount}`
                  : ""
              }
              isInvisible={unreadNotificationsCount === 0}
              shape="circle"
              color="danger"
            >
              <Image
                src={"/svg/push-notifications.svg"}
                width={24}
                height={24}
                alt="notification"
              />
            </Badge>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="gap-3 p-0">
          <div className="flex size-full flex-col py-2 sm:min-w-72">
            <div className="flex items-center justify-between px-4 py-2">
              <h1 className="text-lg font-medium">Recent updates</h1>
              {unreadNotificationsCount > 0 && (
                <Link
                  onClick={markAllAsRead}
                  className="cursor-pointer px-5 py-2 text-sm text-[#2C6ECB]"
                >
                  Mark all as read
                </Link>
              )}
            </div>
            <Divider />
            {!isLoading &&
              data?.merchantNotifications
                ?.slice(0, 5)
                ?.map((notification, index) => {
                  const isRead = readNotifications.has(
                    notification.merchant_notification_id,
                  );
                  const unReadColor =
                    MERCHANT_NOTIFICATION_SEVERITY_COLORS[
                      notification.severity
                    ];
                  const body = notification?.body?.replace(
                    /(http:\/\/[^\s]+)/g,
                    '<a href="$1" style="color: #0171EA;" target="_blank" rel="noopener noreferrer">$1</a>',
                  );
                  return (
                    <div
                      role="presentation"
                      className="cursor-pointer  "
                      key={notification.merchant_notification_id}
                      onMouseEnter={() =>
                        !isRead &&
                        markAsRead(notification.merchant_notification_id)
                      }
                      onClick={() => {
                        void router.push(`/dashboard/merchant-notifications`);
                      }}
                    >
                      <div className=" flex gap-1 border-x-3 border-white hover:border-l-[rgb(46,114,210)] hover:border-r-[#F2F7FE]">
                        <div />
                        <div className="w-full px-3 py-2 hover:bg-[#F2F7FE]">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <h2
                              className={`text-sm font-medium ${
                                isRead ? "" : unReadColor
                              }`}
                            >
                              {notification.title}
                            </h2>
                            <p className="text-sm text-pd-gray-550">
                              {formatDistance(
                                new Date(notification.show_at),
                                Date.now(),
                                {
                                  addSuffix: true,
                                  includeSeconds: false,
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
                      {data.merchantNotifications?.slice(0, 5).length - 1 !==
                        index && <Divider />}
                    </div>
                  );
                })}
            <Link
              onClick={() => {
                void router.push("/dashboard/merchant-notifications");
              }}
              className="cursor-pointer px-5 py-2 text-sm text-[#2C6ECB]"
            >
              View all
            </Link>
          </div>
        </PopoverContent>
      </NextPopover>
    </div>
  );
};

export default NavNotifications;
