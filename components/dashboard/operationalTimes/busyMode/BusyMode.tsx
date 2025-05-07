import { Divider, Link } from "@nextui-org/react";
import { Formik, FormikHelpers } from "formik";
import type { FC } from "react";
import React, { useState } from "react";
import { FaCaretDown, FaCaretUp } from "react-icons/fa6";

import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import Checkbox from "@/components/v2/Checkbox";
import Chip from "@/components/v2/Chip";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import useCreateBusyMode from "@/hooks/mutations/prepTime/useCreateBusyMode";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import { useGetPrepTimes } from "@/hooks/queries/prepTime/usePrepTimesQuery";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useGetCurrentUser } from "@/hooks/queries/user/useCurrentUser";
import { useFilteredLocations } from "@/hooks/useFilteredLocations";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { Location, PageLayout } from "@/types";
import { AutoBusyModeLocationType } from "@/types/Store";
import { BusyModeSchema } from "@/validations";

import AutoBusyMode from "./AutoBusyMode";
import ManualBusyMode from "./ManualBusyMode";

const initialValues = {
  prepTime: 15,
  isAutomated: false,
  selectedLocations: [] as string[],
  numberOfOrders: 50,
  timeFrame: 30,
};

const BusyMode: FC & PageLayout = () => {
  const { data: store, isLoading } = useGetActiveStore();
  const { data: user = null } = useGetCurrentUser();

  const { data: prepTimesData, isLoading: isPrepTimeLoading } =
    useGetPrepTimes();

  const { data: { locations } = { locations: [] } } = useGetLocations();
  const createBusyMode = useCreateBusyMode();
  const mutateAutoBusyMode = useUpdateStore();

  const filteredLocations = useFilteredLocations(locations);

  const toast = useToast();
  const skeleton = useSkeleton();
  const busyModeController = useModal();
  const manualBusyModeController = useModal();

  const { hasPermission, canUserMutate } = usePermissions(user);
  const [isUpdateMode, setIsUpdateMode] = useState(false);

  const updateOperationalTimesPermissions = hasPermission(
    "operationalTimes:update",
  );

  const handleEditAutoBusyMode = (
    location: AutoBusyModeLocationType,
    setValues: (values: any, shouldValidate?: boolean) => void,
  ) => {
    setIsUpdateMode(true);
    setValues(
      {
        selectedLocations: [location.location_id],
        numberOfOrders: location.number_of_orders,
        isAutomated: true,
        timeFrame: location.interval_in_minutes,
        prepTime: location.prep_time_in_minutes,
      },
      true,
    );
    busyModeController.openModal();
  };

  const handleBusyModeSubmit = (
    values: typeof initialValues,
    helpers: FormikHelpers<typeof initialValues>,
  ) => {
    if (!updateOperationalTimesPermissions) {
      return toast.error("insufficient permission to turn on busy mode");
    }

    if (!canUserMutate(values.selectedLocations ?? [], false)) {
      return toast.error("Insufficient location permission scope ");
    }

    if (values.isAutomated) {
      const existingLocations = store?.auto_busy_mode?.locations || [];
      const newLocationsMap = new Map(
        values.selectedLocations.map((locationId) => [
          locationId,
          {
            location_id: locationId,
            number_of_orders: values.numberOfOrders,
            interval_in_minutes: values.timeFrame,
            prep_time_in_minutes: values.prepTime,
          },
        ]),
      );

      const updatedLocations = existingLocations.map((location) => {
        const newLocation = newLocationsMap.get(location.location_id);
        if (newLocation) {
          newLocationsMap.delete(location.location_id);
          return { ...location, ...newLocation };
        }
        return location;
      });
      const mergedLocations = [
        ...updatedLocations,
        ...Array.from(newLocationsMap.values()),
      ];

      mutateAutoBusyMode.mutate(
        {
          auto_busy_mode: {
            locations: mergedLocations,
          },
        },
        {
          onSuccess() {
            setIsUpdateMode(false);
            helpers.resetForm();
            toast.success(
              isUpdateMode ? "Auto busy mode updated" : "Auto busy mode added",
            );
            busyModeController.closeModal();
          },
        },
      );
    } else {
      createBusyMode.mutate(
        {
          prep_time_in_minutes: values.prepTime,
          location_ids: values.selectedLocations,
        },
        {
          onSuccess() {
            busyModeController.closeModal();
            toast.success("Busy time added");
            helpers.resetForm();
          },
        },
      );
    }
  };
  const autoBusyModeLocations = store?.auto_busy_mode?.locations || [];
  return (
    <>
      <div className="pt-2 md:pt-0">
        {isLoading || isPrepTimeLoading ? (
          skeleton.list()
        ) : (
          <Formik
            validationSchema={BusyModeSchema}
            onSubmit={handleBusyModeSubmit}
            initialValues={initialValues}
            validateOnChange
            enableReinitialize
          >
            {({
              values,
              setFieldValue,
              setValues,
              handleSubmit,
              handleChange,
              handleBlur,
              errors,
              touched,
            }) => (
              <Accordion className="bg-white" title={"Busy mode"}>
                <p className="text-sm text-[#202223]">
                  Automatically extend prep time for incoming orders when any of
                  your store locations get too busy. Additionally, you can
                  activate busy mode on the fly for any of your locations.
                </p>
                <div className="py-2">
                  {!!autoBusyModeLocations?.length && (
                    <AutoBusyMode
                      handleEditAutoBusyMode={handleEditAutoBusyMode}
                      setValues={setValues}
                    />
                  )}
                  {manualBusyModeController.isOpen && (
                    <ManualBusyMode controller={manualBusyModeController} />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    onClick={async () => {
                      await setFieldValue("isAutomated", true);
                      busyModeController.openModal();
                    }}
                  >
                    Set up busy mode
                  </Button>
                  <Button
                    onClick={async () => {
                      await setFieldValue("isAutomated", false);
                      busyModeController.openModal();
                    }}
                    color="default"
                    variant="bordered"
                  >
                    {store?.auto_busy_mode?.locations &&
                    store?.auto_busy_mode?.locations?.length > 0
                      ? "Add busy time"
                      : "Turn on busy mode now"}
                  </Button>
                  <div>
                    {!!prepTimesData?.total_busy_prep_times && (
                      <Chip
                        size="sm"
                        className=" h-full bg-[#E4E5E7]"
                        classNames={{
                          content:
                            "text-[#202223] font-normal text-wrap text-center",
                        }}
                      >
                        {prepTimesData?.total_busy_prep_times} locations
                        currently have busy mode turned on.{" "}
                        <Link
                          onClick={manualBusyModeController.openModal}
                          color="foreground"
                          className="cursor-pointer text-sm underline underline-offset-1"
                        >
                          View locations
                        </Link>
                      </Chip>
                    )}
                  </div>
                </div>

                <Modal
                  isOpen={busyModeController.isOpen}
                  onOpen={busyModeController.openModal}
                  onOpenChange={(isOpen) => {
                    if (!isOpen) {
                      setIsUpdateMode(false);
                    }
                    busyModeController.onOpenChange();
                  }}
                  onClose={busyModeController.closeModal}
                  isDismissable={false}
                  handleSubmit={handleSubmit}
                  placement="top"
                  title={
                    isUpdateMode
                      ? "Edit busy mode"
                      : values.isAutomated
                        ? "Set up Busy mode"
                        : "Turn on Busy mode"
                  }
                  size="2xl"
                  successButtonLoader={
                    createBusyMode.isPending || mutateAutoBusyMode.isPending
                  }
                  showOpenButton={false}
                  successButtonLabel={isUpdateMode ? "Update" : "Save"}
                  isDisabled={
                    !updateOperationalTimesPermissions ||
                    createBusyMode.isPending ||
                    mutateAutoBusyMode.isPending
                  }
                  isOpenButtonDisabled={!updateOperationalTimesPermissions}
                  scrollBehavior="inside"
                  successDataCy="submit_busy_mode"
                  openButtonCyLabel="busy_mode_modal_trigger"
                >
                  <div className="flex flex-col gap-3 pt-2">
                    {values.isAutomated && (
                      <>
                        <Input
                          id="numberOfOrders"
                          name="numberOfOrders"
                          type="number"
                          label="No. of orders"
                          placeholder="No. of orders"
                          min={5}
                          value={String(values.numberOfOrders)}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          errorMessage={
                            touched?.numberOfOrders && errors?.numberOfOrders
                              ? errors?.numberOfOrders
                              : ""
                          }
                        />

                        <Input
                          id="timeFrame"
                          name="timeFrame"
                          label="Time frame (minutes)"
                          placeholder="20 mins"
                          description={`The maximum number of orders within ${values.timeFrame} will be ${values.numberOfOrders}, after which the prep time will be extended by ${values.prepTime}.`}
                          value={String(values.timeFrame)}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          min={15}
                          errorMessage={
                            touched?.timeFrame && errors?.timeFrame
                              ? errors?.timeFrame
                              : ""
                          }
                        />
                      </>
                    )}

                    <Input
                      inputWrapperClass="px-1"
                      id="interval"
                      value={`${values.prepTime} minutes`}
                      readOnly
                      label={values.isAutomated ? "New Prep time" : "Prep time"}
                      placeholder="Prep time"
                      descriptionClass="text-sm"
                      description={
                        values.isAutomated
                          ? `All incoming orders exceeding ${values.numberOfOrders} will have a new prep time of extended by ${values.prepTime} for the next ${values.timeFrame}.`
                          : `All incoming orders will now have a prep time of ${values.prepTime} minutes for the next 1hr.`
                      }
                      endContent={
                        <div className="flex flex-col items-center gap-0.5">
                          <button
                            onClick={() => {
                              void setFieldValue(
                                "prepTime",
                                values.prepTime + 15,
                              );
                            }}
                            className="flex w-5 items-center justify-center rounded-md bg-[#E4E5E7]"
                            data-cy={"increase_minutes"}
                          >
                            <FaCaretUp size={15} color="#5C5F62" />
                          </button>
                          <button
                            onClick={() => {
                              if (values.prepTime > 15)
                                void setFieldValue(
                                  "prepTime",
                                  values.prepTime - 15,
                                );
                            }}
                            className="flex w-5 items-center justify-center rounded-md bg-[#E4E5E7]"
                          >
                            <FaCaretDown size={15} color="#5C5F62" />
                          </button>
                        </div>
                      }
                      errorMessage={
                        touched?.prepTime && errors?.prepTime
                          ? errors?.prepTime
                          : ""
                      }
                    />
                    <Divider />

                    <div className="flex flex-col gap-2">
                      <h1 className="font-medium">Locations</h1>
                      {errors.selectedLocations &&
                        touched.selectedLocations && (
                          <p className="pl-1 text-[#F31260]">
                            {errors.selectedLocations}
                          </p>
                        )}
                      <div className="flex flex-col gap-2">
                        {filteredLocations?.map(
                          (location: Location, index: number) => {
                            return (
                              <Checkbox
                                isDisabled={isUpdateMode}
                                readOnly={isUpdateMode}
                                key={location.location_id}
                                isSelected={values.selectedLocations?.includes(
                                  location?.location_id,
                                )}
                                onValueChange={(value) => {
                                  if (value) {
                                    void setFieldValue("selectedLocations", [
                                      ...values.selectedLocations,
                                      location.location_id,
                                    ]);
                                  } else {
                                    void setFieldValue(
                                      "selectedLocations",
                                      values.selectedLocations.filter(
                                        (value) =>
                                          value !== location.location_id,
                                      ),
                                    );
                                  }
                                }}
                                data-cy={`select_location_${index}`}
                              >
                                {location.name}
                              </Checkbox>
                            );
                          },
                        )}
                      </div>
                    </div>
                  </div>
                </Modal>
              </Accordion>
            )}
          </Formik>
        )}
      </div>
    </>
  );
};

export default BusyMode;
