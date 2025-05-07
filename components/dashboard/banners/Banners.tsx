import type { FC } from "react";
import React, { useState } from "react";

import FeatureToggle from "@/components/FeatureToggle";
import Button from "@/components/v2/Button";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Spinner from "@/components/v2/Spinner";
import {
  CONSUMER_NOTIFICATION_IMAGE_TYPES,
  CONSUMER_NOTIFICATION_TYPES,
  FEATURE_FLAGS,
} from "@/config/constants";
import sessionConfig from "@/config/session";
import {
  useDeleteConsumerNotification,
  useUpdateConsumerNotification,
} from "@/hooks/mutations/consumerNotifications/useCustomerNotificationsMutation";
import { useGetAllConsumerNotifications } from "@/hooks/queries/consumerNotifications/useConsumerNotificationsQuery";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { ConsumerNotification, User } from "@/types";
import { UpdateConsumerNotificationInput } from "@/types/ConsumerNotifications";
import {
  clearUndefinedAndNull,
  getErrorMessage,
  getFromLocalStorage,
} from "@/utils";

import BannersData from "./BannersData";
import CreateBanner from "./CreateBanner";

const Banners: FC = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const storeId = getFromLocalStorage<string>(
    sessionConfig.activeStore,
  ) as string;

  const updateConsumerNotification = useUpdateConsumerNotification();
  const deleteConsumerNotification = useDeleteConsumerNotification();

  const { data, isLoading, isFetching } = useGetAllConsumerNotifications();

  const [loading, setLoading] = useState(false);

  const toast = useToast();
  const createNotificationModalController = useModal<{
    payload?: ConsumerNotification;
    editAction?: (payload: UpdateConsumerNotificationInput) => Promise<void>;
  }>();

  const visibilityToggleModalController = useModal<{
    payload: ConsumerNotification;
    consumer_notification_id: string;
  }>();
  const deleteBannerModalController = useModal<ConsumerNotification>();
  const { hasPermission, canUserMutate } = usePermissions(user);

  const createBannerPermissions = hasPermission("banner:create");
  const updateBannerPermissions = hasPermission("banner:update");

  const deleteBanner = (consumerNotification: ConsumerNotification) => {
    if (!updateBannerPermissions) {
      toast.error(`Insufficient permission to delete a banner`);
      return;
    }
    if (
      !canUserMutate(
        consumerNotification.available_at_location_ids ?? [],
        consumerNotification.available_at_all_locations,
      )
    ) {
      return toast.error("Insufficient location permission scope ");
    }
    setLoading(true);
    try {
      deleteConsumerNotification.mutate({
        store_id: storeId,
        consumer_notification_id: String(
          consumerNotification.consumer_notification_id,
        ),
      });
      deleteBannerModalController.closeModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const updateVisibility = async (
    consumer_notification_id: string,
    payload: ConsumerNotification,
  ) => {
    if (!createBannerPermissions) {
      toast.error(`Insufficient permission to update a banner`);
      return;
    }
    if (
      !canUserMutate(
        payload.available_at_location_ids ?? [],
        payload.available_at_all_locations,
      )
    ) {
      return toast.error("Insufficient location permission scope ");
    }
    setLoading(true);
    try {
      delete payload.created_at;
      delete payload.updated_at;
      delete payload.consumer_notification_id;

      const isPopUpBanner =
        payload?.type ===
          CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Display once"] ||
        payload?.type ===
          CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Scheduled"];

      if (payload.show_at) {
        payload.show_at = new Date(payload.show_at).getTime() / 1000;
      }
      if (payload.hide_at) {
        payload.hide_at =
          new Date(payload.hide_at).setHours(23, 59, 59, 999) / 1000;
      }
      const updatedPayload = {
        ...payload,
        image:
          payload?.style_type === CONSUMER_NOTIFICATION_IMAGE_TYPES.IMAGE
            ? payload?.image
            : null,
        video:
          payload?.style_type === CONSUMER_NOTIFICATION_IMAGE_TYPES.VIDEO
            ? payload?.video
            : null,
        images:
          payload?.style_type === CONSUMER_NOTIFICATION_IMAGE_TYPES.IMAGE &&
          isPopUpBanner
            ? payload?.images
            : [],
      };
      await updateConsumerNotification.mutateAsync(
        clearUndefinedAndNull({
          ...updatedPayload,
          consumer_notification_id,
        }),
      );

      if (visibilityToggleModalController.isOpen) {
        visibilityToggleModalController.closeModal();
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50dvh] w-full flex-col items-center justify-center">
        <Spinner loading size="lg" />
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="w-full">
        <div className="flex w-full items-center justify-between pb-2">
          <div>
            <span className="text-[20px] font-semibold">Banners</span>
          </div>
          {!data?.consumer_notifications ||
            (data.consumer_notifications.length > 0 && (
              <div className="">
                <Button
                  size="md"
                  onClick={() => {
                    createNotificationModalController.openModal();
                  }}
                  isDisabled={!createBannerPermissions}
                  data-cy={"create_banner_btn"}
                >
                  Create
                </Button>
              </div>
            ))}
        </div>
        <FeatureToggle
          displayFeatureName="banner"
          featureFlag={FEATURE_FLAGS["Promotions and announcements"]}
          permissionKey="featureFlag:update"
        />
        <div className="flex w-full rounded-xl bg-white">
          <div className=" w-full py-4">
            {data?.consumer_notifications &&
              data?.consumer_notifications.length < 1 && (
                <div>
                  <div className="flex w-full flex-col items-center gap-4">
                    <span className="text-[20px] font-semibold">
                      Create your first banner.
                    </span>
                    <div className="w-full text-center md:w-[400px]">
                      <span className="text-[#6D7175]">
                        Boost your mobile app&apos;s appeal with eye-catching
                        banners! Create messages that captivate users and drive
                        sales.
                      </span>
                    </div>
                    <Button
                      onClick={() =>
                        createNotificationModalController.openModal()
                      }
                      isDisabled={!createBannerPermissions}
                      data-cy={"create_banner_btn"}
                    >
                      Create a banner
                    </Button>
                  </div>
                </div>
              )}

            {data?.consumer_notifications &&
              data.consumer_notifications.length > 0 && (
                <BannersData
                  consumerNotifications={data.consumer_notifications}
                  visibilityToggleModalController={
                    visibilityToggleModalController
                  }
                  deleteBannerModalController={deleteBannerModalController}
                  editController={createNotificationModalController}
                  isDisabled={!updateBannerPermissions}
                  isFetching={isFetching}
                />
              )}

            {createNotificationModalController.isOpen && (
              <CreateBanner controller={createNotificationModalController} />
            )}
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={visibilityToggleModalController.isOpen}
        onOpenChange={visibilityToggleModalController.onOpenChange}
        onClose={visibilityToggleModalController.closeModal}
        title={
          !visibilityToggleModalController.modalData?.payload?.active
            ? "Hide Banner?"
            : "Show banner?"
        }
        successButtonLoader={loading}
        handleSubmit={() =>
          updateVisibility(
            String(
              visibilityToggleModalController?.modalData
                ?.consumer_notification_id,
            ),
            visibilityToggleModalController?.modalData.payload,
          )
        }
      >
        <p className="py-2">
          {`Are you sure you want to ${
            !visibilityToggleModalController.modalData?.payload?.active
              ? "hide"
              : "show"
          } this banner from your app?`}
        </p>
      </ConfirmationModal>

      <ConfirmationModal
        isOpen={deleteBannerModalController.isOpen}
        onOpenChange={deleteBannerModalController.onOpenChange}
        onClose={deleteBannerModalController.closeModal}
        title="Delete banner?"
        successButtonLoader={loading}
        handleSubmit={() => deleteBanner(deleteBannerModalController.modalData)}
        confirmButtonCyLabel="confirm_delete_banner"
      >
        <p className="py-2">Are you sure you want to delete this banner?</p>
      </ConfirmationModal>
    </div>
  );
};

export default Banners;
