import { DropdownItem, Tooltip } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import React, { ReactNode, useEffect, useState } from "react";

import { RefreshIcon } from "@/components/svg/RefreshIcon";
import Button from "@/components/v2/Button";
import Chip from "@/components/v2/Chip";
import Dropdown from "@/components/v2/Dropdown";
import Switch from "@/components/v2/Switch";
import Table from "@/components/v2/Table";
import { CONSUMER_NOTIFICATION_TYPES } from "@/config/constants";
import sessionConfig from "@/config/session";
import { useUpdateConsumerNotification } from "@/hooks/mutations/consumerNotifications/useCustomerNotificationsMutation";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { ConsumerNotification, User } from "@/types";
import {
  ConsumerNotificationModalController,
  UpdateConsumerNotificationInput,
} from "@/types/ConsumerNotifications";
import { ModalHook } from "@/types/UseModal";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

type Props = {
  consumerNotifications: ConsumerNotification[];
  editController: ConsumerNotificationModalController;
  visibilityToggleModalController: ModalHook<{
    payload: ConsumerNotification;
    consumer_notification_id: string;
  }>;
  deleteBannerModalController: ModalHook<ConsumerNotification>;
  isDisabled?: boolean;
  isFetching: boolean;
};

type BannerTableType = {
  key: string;
  type: ReactNode;
  message_body: string;
  status: ReactNode;
  visibility: ReactNode;
  validity_period: ReactNode;
  location: ReactNode;
  menu: ReactNode;
};

const BannerTableColumns = [
  {
    key: "type",
    label: "Type",
  },
  {
    key: "message_body",
    label: "Message body",
  },
  {
    key: "status",
    label: "Status",
  },
  {
    key: "visibility",
    label: "Visibility",
  },
  {
    key: "validity_period",
    label: "Validity period",
  },
  {
    key: "location",
    label: "Location",
  },
  {
    key: "menu",
    label: "",
  },
];

const BannersData: React.FC<Props> = ({
  consumerNotifications,
  editController,
  visibilityToggleModalController,
  deleteBannerModalController,
  isDisabled = false,
  isFetching,
}) => {
  const queryClient = useQueryClient();
  const [bannerTableData, setBannerTableData] = useState<
    Omit<BannerTableType, "link">[]
  >([]);
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { hasPermission, canUserMutate } = usePermissions(user);
  const createBannerPermissions = hasPermission("banner:create");
  const updateConsumerNotification = useUpdateConsumerNotification();
  const { data } = useGetLocations();

  const toast = useToast();
  const updateBanner = async (
    consumer_notification_id: string,
    payload: UpdateConsumerNotificationInput,
  ) => {
    if (!createBannerPermissions) {
      toast.error(`Insufficient permission to update a banner`);
      return;
    }
    try {
      await updateConsumerNotification.mutateAsync({
        ...payload,
        consumer_notification_id,
      });

      if (visibilityToggleModalController.isOpen) {
        visibilityToggleModalController.closeModal();
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const getLocationString = (notification: ConsumerNotification) => {
    if (notification?.available_at_all_locations) {
      return "All locations";
    } else {
      const matchingLocations = data?.locations?.filter((location) =>
        notification?.available_at_location_ids?.includes(location.location_id),
      );
      if (matchingLocations?.length) {
        const firstLocationName = matchingLocations?.[0].name;
        const additionalLocationsCount = matchingLocations.length - 1;
        return `${firstLocationName} ${
          additionalLocationsCount > 0
            ? `+${additionalLocationsCount} others`
            : ""
        }`;
      }
    }
  };

  const getValidityPeriod = (notification: ConsumerNotification) => {
    let periodString = "";

    if (!notification?.show_at && !notification?.hide_at) {
      return "Indefinite";
    }

    if (notification.show_at) {
      periodString = `${new Date(notification.show_at).toLocaleDateString()} - `;
    }

    if (notification.hide_at) {
      periodString += new Date(notification.hide_at).toLocaleDateString();
    } else {
      periodString += "Forever";
    }

    return periodString;
  };

  useEffect(() => {
    if (consumerNotifications) {
      const data = consumerNotifications.map(
        (notificationData: ConsumerNotification, index) => {
          const { link, ...notification } = notificationData;
          return {
            key: `${index}`,
            type: (
              <span className="capitalize">
                {notification.type ===
                CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Display once"]
                  ? "Pop-up - Display once"
                  : notification.type ===
                      CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Scheduled"]
                    ? "Scheduled Pop-up"
                    : notification.type}
              </span>
            ),
            message_body: notification.body,
            status: (
              <Chip
                size="sm"
                color="default"
                className={` capitalize ${
                  notification.active ? "bg-[#AEE9D1]" : "bg-[#FED3D1]"
                } text-xs`}
              >
                {notification.active ? "Active" : "Deactivated"}
              </Chip>
            ),
            visibility: (
              <Switch
                isSelected={notification.active}
                isDisabled={isDisabled}
                onValueChange={() =>
                  visibilityToggleModalController.openModal({
                    payload: { ...notification, active: !notification.active },
                    consumer_notification_id: String(
                      notification.consumer_notification_id,
                    ),
                  })
                }
              />
            ),
            validity_period: <span>{getValidityPeriod(notification)}</span>,
            location: getLocationString(notification),
            menu: (
              <Dropdown triggerDataCy="banner_menu">
                <DropdownItem
                  onPress={() => {
                    const { consumer_notification_id } = notification;
                    if (
                      !canUserMutate(
                        notification.available_at_location_ids ?? [],
                        notification.available_at_all_locations,
                      )
                    ) {
                      return toast.error(
                        "Insufficient location permission scope",
                      );
                    }
                    editController.openModal({
                      isEdit: true,
                      data: notification,
                      editAction: async (payload) => {
                        await updateBanner(
                          String(consumer_notification_id),
                          payload,
                        );
                      },
                    });
                  }}
                  data-cy={`edit_banner_${index}`}
                >
                  Edit
                </DropdownItem>
                <DropdownItem
                  onPress={() => {
                    deleteBannerModalController.openModal(notification);
                  }}
                  className={`${"text-[#D72C0D]"}`}
                  data-cy={`delete_banner_${index}`}
                >
                  Delete
                </DropdownItem>
              </Dropdown>
            ),
          };
        },
      );
      setBannerTableData(data);
    }
  }, [consumerNotifications, data, isFetching]);

  return (
    <div className="rounded-md bg-white pt-2">
      <div className="flex w-full  items-center gap-3 rounded-t-md border-x border-t border-pd-gray-200 p-2 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
        <div className={"flex w-full justify-end gap-2"}>
          <Tooltip color="foreground" showArrow content="Refresh">
            <div>
              <Button
                onClick={() => {
                  void queryClient.invalidateQueries({
                    queryKey: ["consumer_notifications"],
                  });
                }}
                variant="bordered"
                className="min-w-12 gap-0 rounded-md  px-1 text-black"
                size="md"
                color="default"
                isIconOnly
              >
                <RefreshIcon />
              </Button>
            </div>
          </Tooltip>
        </div>
      </div>
      <Table
        className="overflow-x-auto"
        removeWrapper
        baseClass="rounded-none border-x border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
        thClass="!rounded-none bg-[#FAFBFB] border-b border-gray-200 text-black font-medium text-sm sm:py-4 py-6 "
        columns={BannerTableColumns}
        rows={bannerTableData}
        isLoading={isFetching}
        showPagination={true}
        paginationAction={() => () => null}
        limit={100}
        total={bannerTableData.length}
      />
    </div>
  );
};

export default BannersData;
