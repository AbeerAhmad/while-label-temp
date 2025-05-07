import { Link } from "@nextui-org/react";
import type { FC, ReactNode } from "react";
import React, { useEffect, useState } from "react";

import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Table from "@/components/v2/Table";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { PageLayout, User } from "@/types";
import { AutoBusyModeLocationType } from "@/types/Store";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

type AutoBusyModeTableType = {
  location: string;
  noOfOrders: string;
  timeFrame: string;
  extendBy: string;
  mutate: ReactNode;
  key: string;
};

const autoBusyModeTableColumns = [
  {
    key: "location",
    label: "Location",
  },
  {
    key: "noOfOrders",
    label: "No. of orders",
  },
  {
    key: "timeFrame",
    label: "Time frame",
  },
  {
    key: "extendBy",
    label: "Extend by",
  },
  {
    key: "mutate",
    label: "",
  },
];

type AutoBusyModeProps = {
  handleEditAutoBusyMode: (
    location: AutoBusyModeLocationType,
    setValues: (values: any, shouldValidate?: boolean) => void,
  ) => void;
  setValues: (values: any, shouldValidate?: boolean) => void;
};

const AutoBusyMode: FC<AutoBusyModeProps> & PageLayout = ({
  handleEditAutoBusyMode,
  setValues,
}) => {
  const [user] = useState(getFromLocalStorage<User>(sessionConfig.user));

  const [autoBusyModeTableData, setAutoBusyModeTableData] = useState<
    AutoBusyModeTableType[]
  >([]);

  const { data, isPlaceholderData, isError, error } = useGetActiveStore();

  const { data: { locations } = { locations: [] } } = useGetLocations();
  const deleteAutoBusyMode = useUpdateStore();

  const toast = useToast();
  const deleteBusyModeController = useModal<{ locationId: string }>();

  const { hasPermission, canUserMutate } = usePermissions(user);

  const updateOperationalTimesPermissions = hasPermission(
    "operationalTimes:update",
  );

  const handleDeleteAutoBusyMode = (locationId: string) => {
    if (!data?.auto_busy_mode.locations) {
      return toast.error("No record to delete.");
    }

    if (!canUserMutate([locationId], false)) {
      return toast.error("Insufficient location permission scope ");
    }

    const updatedLocations = data?.auto_busy_mode?.locations.filter(
      (location) => location.location_id !== locationId,
    );

    deleteAutoBusyMode.mutate(
      {
        auto_busy_mode: {
          locations: updatedLocations ?? [],
        },
      },
      {
        onSuccess() {
          deleteBusyModeController.closeModal();
          toast.success("Auto busy mode deleted");
        },
      },
    );
  };

  useEffect(() => {
    if (data?.auto_busy_mode && locations?.length > 0) {
      const tableData: AutoBusyModeTableType[] =
        data?.auto_busy_mode.locations?.map((autoBusyMode, index) => {
          return {
            key: `auto_busy_mode_${index}`,
            location: String(
              locations.find(
                (value) => value.location_id === autoBusyMode.location_id,
              )?.name,
            ),
            noOfOrders: `${autoBusyMode.number_of_orders}`,
            timeFrame: `${autoBusyMode.interval_in_minutes} mins`,
            extendBy: `${autoBusyMode.prep_time_in_minutes} mins`,

            mutate: (
              <div className="flex w-full items-end justify-end gap-2 pr-2">
                <Link
                  size="sm"
                  type="button"
                  isDisabled={!updateOperationalTimesPermissions}
                  onClick={() => {
                    handleEditAutoBusyMode(
                      {
                        location_id: autoBusyMode.location_id,
                        number_of_orders: autoBusyMode.number_of_orders,
                        interval_in_minutes: autoBusyMode.interval_in_minutes,
                        prep_time_in_minutes: autoBusyMode.prep_time_in_minutes,
                      },
                      setValues,
                    );
                  }}
                  className={` cursor-pointer text-[#2C6ECB]`}
                  data-cy={`busy_mode_delete_${index}`}
                >
                  Edit
                </Link>
                <Link
                  size="sm"
                  type="button"
                  isDisabled={!updateOperationalTimesPermissions}
                  onClick={() => {
                    deleteBusyModeController.openModal({
                      locationId: autoBusyMode.location_id,
                    });
                  }}
                  className={` cursor-pointer text-[#D82C0D]`}
                  data-cy={`busy_mode_delete_${index}`}
                >
                  Delete
                </Link>
              </div>
            ),
          };
        }) ?? [];
      setAutoBusyModeTableData(tableData);
    }
  }, [data, locations]);

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <>
      <div className="pt-2 md:pt-0">
        <div className={"py-2"}>
          {
            <Table
              removeWrapper
              className="overflow-x-auto"
              columns={autoBusyModeTableColumns}
              rows={autoBusyModeTableData}
              emptyContent="No automated busy mode"
              isLoading={isPlaceholderData || deleteAutoBusyMode.isPending}
            />
          }
        </div>
      </div>
      <ConfirmationModal
        title="Delete automated busy time?"
        isOpen={deleteBusyModeController.isOpen}
        onOpenChange={deleteBusyModeController.onOpenChange}
        onClose={deleteBusyModeController.closeModal}
        successButtonLoader={deleteAutoBusyMode.isPending}
        isDisabled={deleteAutoBusyMode.isPending}
        handleSubmit={() => {
          const locationId = deleteBusyModeController?.modalData?.locationId;

          if (!canUserMutate([locationId], false)) {
            return toast.error("Insufficient location permission scope ");
          }

          if (locationId) {
            handleDeleteAutoBusyMode(locationId);
          }
        }}
        confirmButtonCyLabel="confirm_delete_busy_mode"
      >
        <h1 className="py-4">
          Are you sure you want to delete this automated busy time?
        </h1>
      </ConfirmationModal>
    </>
  );
};

export default AutoBusyMode;
