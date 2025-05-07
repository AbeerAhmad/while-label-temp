import { Divider } from "@nextui-org/react";
import Link from "next/link";
import React, { ReactElement, useEffect, useState } from "react";

import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

import { SQUARE_BUSINESS_HOURS_URL } from "../../config/constants";
import sessionConfig from "../../config/session";
import useModal from "../../hooks/v2/useModal";
import usePermissions from "../../hooks/v2/usePermissions";
import useToast from "../../hooks/v2/useToast";
import { User } from "../../types";
import { getFromLocalStorage } from "../../utils";
import Button from "../v2/Button";
import ConfirmationModal from "../v2/ConfirmationModal";
import Switch from "../v2/Switch";

type BusinessHoursMutateType = {
  sync_settings: {
    use_pos_business_hours_for_delivery: boolean;
    use_pos_business_hours_for_pickup: boolean;
  };
};

const BusinessHours = (): ReactElement => {
  const { data: store } = useGetActiveStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const [pickupHoursUsePosSettings, setPickupHoursUsePosSettings] =
    useState(false);
  const [deliveryHoursUsePosSettings, setDeliveryHoursUsePosSettings] =
    useState(false);
  const [loading, setLoading] = useState(false);
  const [isDisabled, setIsDisabled] = useState(true);

  const confirmationModalController = useModal();
  const toast = useToast();
  const { hasPermission } = usePermissions(user);

  const updateBusinessHoursPermissions = hasPermission("businessHours:update");

  const updateStore = useUpdateStore<BusinessHoursMutateType>();

  const updateStoreFunc = () => {
    setLoading(true);
    updateStore.mutate(
      {
        sync_settings: {
          use_pos_business_hours_for_delivery: deliveryHoursUsePosSettings,
          use_pos_business_hours_for_pickup: pickupHoursUsePosSettings,
        },
      },
      {
        onSuccess: () => {
          toast.success("Business hours updated");
        },
        onSettled: () => {
          setLoading(false);
        },
      },
    );
  };

  useEffect(() => {
    if (store?.sync_settings) {
      setPickupHoursUsePosSettings(
        store.sync_settings.use_pos_business_hours_for_pickup,
      );
      setDeliveryHoursUsePosSettings(
        store.sync_settings.use_pos_business_hours_for_delivery,
      );
    }
  }, [store]);

  return (
    <div className="size-full p-4">
      <div className="flex items-center justify-between pt-3 md:pt-1">
        <h1 className="text-xl font-medium ">Business hours</h1>
        <Button
          isDisabled={isDisabled || !updateBusinessHoursPermissions}
          isLoading={loading}
          onClick={() => {
            setIsDisabled(true);
            updateStoreFunc();
          }}
        >
          Save
        </Button>
      </div>

      <div className="flex w-full flex-col gap-4 pt-4">
        <div className="rounded-lg border border-pd-gray-300 bg-white py-4">
          <div className="flex w-full items-center justify-between p-4">
            <h1 className="text-lg font-medium">
              Use Square business hours for pickup
            </h1>
            <Switch
              isDisabled={!updateBusinessHoursPermissions}
              isSelected={pickupHoursUsePosSettings}
              onValueChange={(value) =>
                confirmationModalController.openModal({
                  type: "pickup",
                  action: value,
                })
              }
            />
          </div>
          <Divider />
          <div className="flex flex-col gap-4 p-4 text-sm font-normal">
            <p>Opt for the Square business hours when managing pickup times.</p>
            <p>
              Review your business hours on Square.{" "}
              <Link
                href={SQUARE_BUSINESS_HOURS_URL}
                target="_blank"
                className="text-sm underline underline-offset-2"
              >
                Go to Square dashboard
              </Link>
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-pd-gray-300 bg-white py-4">
          <div className="flex w-full items-center justify-between p-4">
            <h1 className="text-lg font-medium">
              Use Square business hours for delivery
            </h1>
            <Switch
              isDisabled={!updateBusinessHoursPermissions}
              isSelected={deliveryHoursUsePosSettings}
              onValueChange={(value) =>
                confirmationModalController.openModal({
                  type: "delivery",
                  action: value,
                })
              }
            />
          </div>
          <Divider />
          <div className="flex flex-col gap-4 p-4 text-sm font-normal">
            <p>
              Opt for the Square business hours when managing delivery times.
            </p>
            <p>
              Review your business hours on Square.{" "}
              <Link
                href={SQUARE_BUSINESS_HOURS_URL}
                target="_blank"
                className="text-sm underline underline-offset-2"
              >
                Go to Square dashboard
              </Link>
            </p>
          </div>
        </div>
      </div>
      <ConfirmationModal
        isDisabled={!updateBusinessHoursPermissions}
        onOpen={confirmationModalController.openModal}
        isOpen={confirmationModalController.isOpen}
        onOpenChange={confirmationModalController.onOpenChange}
        onClose={confirmationModalController.closeModal}
        title="Disable use of Square business hour?"
        successButtonLoader={loading}
        handleSubmit={() => {
          const { type, action } = confirmationModalController.modalData;
          type === "pickup"
            ? setPickupHoursUsePosSettings(Boolean(action))
            : setDeliveryHoursUsePosSettings(Boolean(action));
          setIsDisabled(false);
          confirmationModalController.closeModal();
        }}
      >
        <h1 className="py-4 text-sm">
          Are you sure you want to
          {confirmationModalController?.modalData?.action
            ? " use "
            : " stop using "}
          Square business hours for{" "}
          {`${String(confirmationModalController?.modalData?.type)}`}?
        </h1>
      </ConfirmationModal>
    </div>
  );
};

export default BusinessHours;
