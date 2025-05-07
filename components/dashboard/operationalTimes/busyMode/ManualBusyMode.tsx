import { formatDistanceToNow } from "date-fns";
import type { FC, ReactNode } from "react";
import React, { useEffect, useState } from "react";

import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Modal from "@/components/v2/Modal";
import Table from "@/components/v2/Table";
import sessionConfig from "@/config/session";
import useCreateBusyMode from "@/hooks/mutations/prepTime/useCreateBusyMode";
import useDeleteBusyMode from "@/hooks/mutations/prepTime/useDeleteBusyMode";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import { useGetPrepTimes } from "@/hooks/queries/prepTime/usePrepTimesQuery";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { PageLayout, User } from "@/types";
import { ModalHook } from "@/types/UseModal";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

type props = {
  controller: ModalHook;
};
type BusyModeTableType = {
  expiration: string;
  prepTime: string;
  location: string;
  delete: ReactNode;
  key: string;
};

const busyModeTableColumns = [
  {
    key: "location",
    label: "Location",
  },
  {
    key: "prepTime",
    label: "Prep time",
  },
  {
    key: "expiration",
    label: "Expiration",
  },
  {
    key: "delete",
    label: "",
  },
];

const ManualBusyMode: FC<props> & PageLayout = ({ controller }) => {
  const [user] = useState(getFromLocalStorage<User>(sessionConfig.user));

  const [busyModeTableData, setBusyModeTableData] = useState<
    BusyModeTableType[]
  >([]);

  const { data, isError, error, isPlaceholderData } = useGetPrepTimes();

  const { data: { locations } = { locations: [] } } = useGetLocations();
  const createBusyMode = useCreateBusyMode();
  const deleteBusyMode = useDeleteBusyMode();

  const toast = useToast();
  const deleteBusyModeController = useModal<{ locationId: string }>();

  const { hasPermission, canUserMutate } = usePermissions(user);

  const updateOperationalTimesPermissions = hasPermission(
    "operationalTimes:update",
  );

  useEffect(() => {
    if (data?.busy_prep_times && locations?.length > 0) {
      const tableData: BusyModeTableType[] = data.busy_prep_times.map(
        (busyMode, index) => {
          return {
            key: `busy_mode_${index}`,
            location: String(
              locations.find(
                (value) => value.location_id === busyMode.location_id,
              )?.name,
            ),
            prepTime: `${busyMode.prep_time_in_minutes} mins`,
            expiration: `in ${formatDistanceToNow(
              new Date(busyMode?.expires_at_ms),
              { includeSeconds: true },
            )}`,
            delete: (
              <div className="flex w-full items-end justify-end pr-2">
                <button
                  disabled={!updateOperationalTimesPermissions}
                  onClick={() => {
                    deleteBusyModeController.openModal({
                      locationId: busyMode.location_id,
                    });
                  }}
                  className={`text-[#D82C0D] ${
                    !updateOperationalTimesPermissions ? "opacity-60" : ""
                  }`}
                  data-cy={`busy_mode_delete_${index}`}
                >
                  Delete
                </button>
              </div>
            ),
          };
        },
      );
      setBusyModeTableData(tableData);
    }
  }, [data, locations]);

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <>
      <Modal
        isOpen={controller.isOpen}
        onOpen={controller.openModal}
        onOpenChange={controller.onOpenChange}
        onClose={controller.closeModal}
        isDismissable={false}
        handleSubmit={controller.closeModal}
        placement="top"
        title={"Busy mode is turned on for these locations"}
        size="2xl"
        showOpenButton={false}
        showFooterDivider
        successButtonLabel={"Done"}
        scrollBehavior="inside"
      >
        <div className="pt-2 md:pt-0">
          <div className={"py-2"}>
            {
              <Table
                removeWrapper
                className="overflow-x-auto"
                columns={busyModeTableColumns}
                rows={busyModeTableData}
                emptyContent="No manual busy mode"
                isLoading={
                  isPlaceholderData ||
                  createBusyMode.isPending ||
                  deleteBusyMode.isPending
                }
              />
            }
          </div>
        </div>
      </Modal>
      <ConfirmationModal
        title="Delete busy time?"
        isOpen={deleteBusyModeController.isOpen}
        onOpenChange={deleteBusyModeController.onOpenChange}
        onClose={deleteBusyModeController.closeModal}
        successButtonLoader={deleteBusyMode.isPending}
        isDisabled={deleteBusyMode.isPending}
        handleSubmit={() => {
          const locationId = deleteBusyModeController?.modalData?.locationId;

          if (!canUserMutate([locationId], false)) {
            return toast.error("Insufficient location permission scope ");
          }

          if (locationId) {
            deleteBusyMode.mutate(locationId);
          }
          deleteBusyModeController.closeModal();
        }}
        confirmButtonCyLabel="confirm_delete_busy_mode"
      >
        <h1 className="py-4">
          Are you sure you want to delete this busy time?
        </h1>
      </ConfirmationModal>
    </>
  );
};

export default ManualBusyMode;
