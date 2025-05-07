import { Divider, useDisclosure } from "@nextui-org/react";
import { format, getDaysInMonth } from "date-fns";
import { useFormik } from "formik";
import type { FC } from "react";
import React, { useEffect, useState } from "react";
import * as Yup from "yup";

import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useGetCurrentUser } from "@/hooks/queries/user/useCurrentUser";
import { useFilteredLocations } from "@/hooks/useFilteredLocations";
import useRestrictedDateTransform from "@/hooks/useRestrictedDateTransform";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { PageLayout } from "@/types";
import { RestrictedDatesType } from "@/types/Store";
import { getErrorMessage } from "@/utils";

import InfoBanner from "../../InfoBanner";
import Accordion from "../../v2/Accordion";
import Checkbox from "../../v2/Checkbox";
import ConfirmationModal from "../../v2/ConfirmationModal";
import Modal from "../../v2/Modal";
import Select from "../../v2/Select";
import Table from "../../v2/Table";

type initialRestrictedDateType = {
  month: string;
  day: string;
  restrictAllLocations: boolean;
  restrictedLocations: string[];
};

type restrictedDateTableType = {
  key: string;
  date: string;
  locations: string;
};

const restrictedTableColumns = [
  {
    key: "date",
    label: "Date",
  },
  {
    key: "locations",
    label: "Locations",
  },
  {
    key: "action",
    label: "",
  },
];

const restrictedDateValidationSchema = Yup.object().shape({
  month: Yup.string().required("Month is required"),
  day: Yup.string().required("Day is required"),
  restrictedLocations: Yup.array().min(1, "Select at least one location"),
});

const RestrictedDates: FC & PageLayout = () => {
  const { data: user = null } = useGetCurrentUser();

  const { data: store, isLoading: isStoreLoading } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const { data: { locations } = { locations: [] }, isLoading } =
    useGetLocations();
  const filteredLocations = useFilteredLocations(locations);
  const showAllLocationsOption = filteredLocations.length === locations.length;

  const skeleton = useSkeleton();
  const toast = useToast();
  const { hasPermission, canUserMutate } = usePermissions(user);

  const updateOperationalTimesPermissions = hasPermission(
    "operationalTimes:update",
  );

  // Restricted Date States and functions
  const [numberOfDays, setNumberOfDays] = useState(31);
  const [isRestrictEditMode, setIsRestrictEditMode] = useState<string | null>(
    null,
  );
  const restrictedDate: initialRestrictedDateType = {
    month: "",
    day: "",
    restrictAllLocations: false,
    restrictedLocations: [],
  };

  const [restrictedDates, setRestrictedDates] = useState<RestrictedDatesType>();

  const restrictedDatesTableData = useRestrictedDateTransform(
    restrictedDates ?? {},
  );

  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();

  const selectDaysData = Array.from({ length: numberOfDays }, (_, i) => ({
    label: `${i < 9 ? "0" : ""}${i + 1}`,
    key: `${i < 9 ? "0" : ""}${i + 1}`,
    value: `${i < 9 ? "0" : ""}${i + 1}`,
  }));

  const selectMonthsData = Array.from({ length: 12 }, (_, i) => ({
    label: `${format(new Date(new Date().getFullYear(), Number(i)), "MMMM")}`,
    key: `${i < 9 ? "0" : ""}${i + 1}`,
    value: `${i < 9 ? "0" : ""}${i + 1}`,
  }));

  const deleteRestrictedDateModalController = useModal();

  const handleRestrictedDateSubmit = (values: typeof restrictedDate) => {
    if (!updateOperationalTimesPermissions) {
      return toast.error(
        "Insufficient permissions to create/update restricted date",
      );
    }

    if (
      !canUserMutate(
        values.restrictedLocations ?? [],
        values.restrictAllLocations,
      )
    ) {
      return toast.error("Insufficient location permission scope ");
    }

    try {
      const key = `${values.month}_${values.day}`;
      if (
        key !== isRestrictEditMode &&
        restrictedDates &&
        Object.hasOwn(restrictedDates, key)
      ) {
        resetForm();
        onClose();
        return toast.error("This restricted date already exits.");
      }

      if (isRestrictEditMode) {
        if (
          restrictedDates &&
          Object.hasOwnProperty.call(restrictedDates, isRestrictEditMode)
        ) {
          delete restrictedDates[isRestrictEditMode];
        }
      }

      const payload: RestrictedDatesType = {
        [key]: {
          locations: values.restrictAllLocations
            ? []
            : values.restrictedLocations,
          restrict_all_locations: values.restrictAllLocations,
        },
      };
      const restrictedDatesPayload = { ...restrictedDates, ...payload };

      const { newData: transformedRestrictedDatesPayload, hasError } =
        decrementMonthKeys(restrictedDatesPayload);

      if (hasError) {
        return toast.error("All fields are required.");
      }
      updateStore.mutate(
        {
          ...(Object.entries(transformedRestrictedDatesPayload).length && {
            restricted_dates: transformedRestrictedDatesPayload,
          }),
        },
        {
          onSuccess: () => {
            setRestrictedDates({ ...restrictedDates, ...payload });
            toast.success(
              `Restricted date ${isRestrictEditMode ? "updated" : "added"}`,
            );
            resetForm();
            onClose();
          },
        },
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleRestrictedDateLocations = async (
    checked: boolean,
    locationId: string,
  ) => {
    const { restrictedLocations } = values;
    if (checked) {
      await setFieldValue("restrictedLocations", [
        ...restrictedLocations,
        locationId,
      ]);
    } else {
      await setFieldValue(
        "restrictedLocations",
        restrictedLocations.filter((id) => id !== locationId),
      );
    }
  };

  const formikRestrictedDate = useFormik({
    initialValues: restrictedDate,
    validationSchema: restrictedDateValidationSchema,
    onSubmit: handleRestrictedDateSubmit,
    enableReinitialize: true,
    validateOnChange: true,
  });

  const {
    values,
    setFieldValue,
    handleSubmit,
    handleBlur,
    touched,
    errors,
    resetForm,
    setValues: setRestrictedDatesValues,
  } = formikRestrictedDate;

  const updateMonthDays = (k: string) => {
    const val = k.split("_")[0];
    const currentYear = new Date().getFullYear();
    const days = getDaysInMonth(new Date(currentYear, Number(val) - 1));
    if (days !== numberOfDays) {
      setNumberOfDays(days);
    }
  };

  const handleRestrictDateEdit = async (data: restrictedDateTableType) => {
    if (restrictedDates) {
      const value = restrictedDates[data.key];
      if (!canUserMutate(value.locations ?? [], value.restrict_all_locations)) {
        return toast.error("Insufficient location permission scope ");
      }
      const [month, day] = data.key.split("_");
      await setRestrictedDatesValues({
        month: String(month),
        day: String(day),
        restrictedLocations: value.restrict_all_locations
          ? locations.map((location) => location.location_id)
          : value.locations,
        restrictAllLocations: value.restrict_all_locations,
      });
      setIsRestrictEditMode(data.key);
      onOpen();
    }
  };

  const handleRestrictDateDelete = () => {
    if (!updateOperationalTimesPermissions) {
      return toast.error("Insufficient permissions to delete restricted date");
    }
    let values;
    if (deleteRestrictedDateModalController.modalData) {
      values =
        deleteRestrictedDateModalController.modalData as restrictedDateTableType;
    } else {
      deleteRestrictedDateModalController.closeModal();
      return toast.error("Invalid Delete request");
    }

    const data =
      restrictedDates?.[deleteRestrictedDateModalController.modalData?.key];
    if (!canUserMutate(data?.locations ?? [], data?.restrict_all_locations)) {
      return toast.error("Insufficient location permission scope ");
    }

    try {
      const key = values.key;
      if (restrictedDates && Object.hasOwn(restrictedDates, key)) {
        delete restrictedDates[key];
      }

      const { newData: restrictedDatesPayload, hasError } = decrementMonthKeys({
        ...restrictedDates,
      });

      if (hasError) {
        deleteRestrictedDateModalController.closeModal();
        return toast.error("All fields are required.");
      }
      updateStore.mutate(
        {
          restricted_dates: restrictedDatesPayload,
        },
        {
          onSuccess: () => {
            setRestrictedDates({ ...restrictedDates });
            toast.success("Restricted date deleted");
          },
          onSettled: () => {
            deleteRestrictedDateModalController.closeModal();
          },
        },
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const openRestrictedDateModal = () => {
    resetForm();
    onOpen();
  };

  const onOpenChangeRestrictedDate = (isOpen: boolean) => {
    if (!isOpen && isRestrictEditMode) {
      setIsRestrictEditMode(null);
    }
    onOpenChange();
  };

  const decrementMonthKeys = (restrictedDatesPayload: RestrictedDatesType) => {
    const newData: RestrictedDatesType = {};
    let hasError = false;
    for (const key in restrictedDatesPayload) {
      if (key === "_") {
        delete restrictedDatesPayload[key];
      }
      if (Object.hasOwn(restrictedDatesPayload, key)) {
        const [monthStr, dayStr] = key.split("_");
        if (monthStr.length < 1) {
          hasError = true;
        }
        const month = Number(monthStr);
        const day = Number(dayStr);
        const newMonth = month - 1;
        const newKey = `${newMonth.toString().padStart(2, "0")}_${day
          .toString()
          .padStart(2, "0")}`;
        newData[newKey] = restrictedDatesPayload[key];
      }
    }
    return { newData, hasError };
  };

  const incrementMonthKeys = (restrictedDatesPayload: RestrictedDatesType) => {
    const newData: RestrictedDatesType = {};
    let hasError = false;
    for (const key in restrictedDatesPayload) {
      if (Object.hasOwn(restrictedDatesPayload, key)) {
        const [monthStr, dayStr] = key.split("_");
        if (monthStr.length < 1) {
          hasError = true;
        }
        const month = Number(monthStr);
        const day = Number(dayStr);
        const newMonth = month + 1;
        const newKey = `${newMonth.toString().padStart(2, "0")}_${day
          .toString()
          .padStart(2, "0")}`;
        newData[newKey] = restrictedDatesPayload[key];
      }
    }
    return { newData, hasError };
  };

  useEffect(() => {
    if (
      typeof store?.restricted_dates === "object" &&
      Object.entries(store.restricted_dates).length > 0
    ) {
      const { newData: transformedData } = incrementMonthKeys(
        store.restricted_dates,
      );
      setRestrictedDates(transformedData);
    }
  }, [store]);

  useEffect(() => {
    void setFieldValue(
      "restrictAllLocations",
      locations.length > 0 &&
        values.restrictedLocations.length === locations.length,
    );
  }, [values.restrictedLocations]);

  return (
    <>
      <div>
        {!isLoading && !isStoreLoading ? (
          <Accordion
            className="border-1 border-pd-gray-300 bg-white"
            title={<div id="restricted_date">Restricted dates</div>}
          >
            <div className="flex flex-col gap-4">
              <h1 className="pt-2 text-sm font-normal">
                Select the days of the year when this location will not be
                fulfilling pickup & delivery order.
              </h1>
              <div className=" py-2">
                {restrictedDatesTableData.length > 0 && (
                  <Table
                    removeWrapper
                    className="overflow-x-auto"
                    columns={restrictedTableColumns}
                    rows={restrictedDatesTableData}
                    handleEditAction={handleRestrictDateEdit}
                    handleDeleteAction={(item) => {
                      deleteRestrictedDateModalController.openModal(item);
                    }}
                    editButtonCyKey="restricted_date_edit"
                    deleteButtonCyKey="restricted_date_delete"
                  />
                )}
              </div>
              <div>
                <Modal
                  isDismissable={false}
                  handleSubmit={handleSubmit}
                  placement="top"
                  title="Add restricted date"
                  size="3xl"
                  scrollBehavior="inside"
                  openButtonLabel="Add restricted date"
                  isDisabled={
                    ((values.restrictedLocations.length > 0 ||
                      values.restrictAllLocations) &&
                    values.day &&
                    values.month
                      ? false
                      : true) || !updateOperationalTimesPermissions
                  }
                  isOpenButtonDisabled={!updateOperationalTimesPermissions}
                  onClose={onClose}
                  successButtonLoader={updateStore.isPending}
                  successButtonLabel={isRestrictEditMode ? "Update" : "Save"}
                  isOpen={isOpen}
                  onOpen={openRestrictedDateModal}
                  onOpenChange={onOpenChangeRestrictedDate}
                  successDataCy="submit_restricted_date"
                  openButtonCyLabel="modal_trigger"
                >
                  <div>
                    <div className="flex flex-col gap-8 pt-4">
                      <div className="flex flex-col gap-4">
                        <h1 className="text-lg font-medium">Date</h1>
                        <div className="flex items-start gap-8">
                          <Select
                            data-cy="select_month"
                            selectItemCyLabel="month"
                            id="month"
                            label="Month"
                            placeholder="Select"
                            data={selectMonthsData}
                            labelClass="bottom-1"
                            onBlur={handleBlur}
                            onChange={async (e) => {
                              updateMonthDays(e.target.value);
                              await setFieldValue("month", e.target.value);
                            }}
                            errorMessage={
                              touched.month && errors.month ? errors.month : ""
                            }
                            isDisabled={!updateOperationalTimesPermissions}
                            value={values.month}
                            selectedKeys={
                              values.month ? [values.month] : undefined
                            }
                          />
                          <Select
                            data-cy="select_day"
                            selectItemCyLabel="day"
                            id="day"
                            label="Day"
                            placeholder="Select"
                            labelClass="bottom-1"
                            data={selectDaysData}
                            onChange={async (e) => {
                              await setFieldValue("day", e.target.value);
                            }}
                            errorMessage={
                              touched.month && errors.day ? errors.day : ""
                            }
                            isDisabled={!updateOperationalTimesPermissions}
                            value={values.day}
                            selectedKeys={values.day ? [values.day] : undefined}
                          />
                        </div>
                      </div>
                      <Divider />
                      <div className="flex flex-col gap-4">
                        <h1 className="text-lg font-medium">Locations</h1>
                        <div className="flex flex-col gap-2">
                          {showAllLocationsOption && (
                            <Checkbox
                              data-cy="restrict_all_locations"
                              id="restrictAllLocations"
                              isDisabled={!updateOperationalTimesPermissions}
                              isSelected={values.restrictAllLocations}
                              onValueChange={async (checked) => {
                                await setFieldValue(
                                  "restrictAllLocations",
                                  checked,
                                );
                                await setFieldValue(
                                  "restrictedLocations",
                                  checked
                                    ? locations.map((l) => l.location_id)
                                    : [],
                                );
                              }}
                            >
                              All locations
                            </Checkbox>
                          )}
                          {filteredLocations.map((location, index) => {
                            return (
                              <Checkbox
                                data-cy={`restrict_location_${index}`}
                                isDisabled={!updateOperationalTimesPermissions}
                                isSelected={values.restrictedLocations.includes(
                                  location.location_id,
                                )}
                                onValueChange={async (checked) => {
                                  await handleRestrictedDateLocations(
                                    checked,
                                    location.location_id,
                                  );
                                }}
                                key={location.name}
                              >
                                {location.name}
                              </Checkbox>
                            );
                          })}
                        </div>
                        <div>
                          {touched.restrictedLocations &&
                          errors.restrictedLocations ? (
                            <h1 className="text-sm text-[#D72C0D]">
                              {
                                <InfoBanner
                                  message={String(errors.restrictedLocations)}
                                  iconColor="#D72C0D"
                                  filled
                                />
                              }
                            </h1>
                          ) : (
                            ""
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Modal>
              </div>
            </div>
          </Accordion>
        ) : (
          skeleton.list()
        )}
      </div>

      <ConfirmationModal
        title="Delete restricted date"
        onOpen={deleteRestrictedDateModalController.openModal}
        isOpen={deleteRestrictedDateModalController.isOpen}
        onOpenChange={deleteRestrictedDateModalController.onOpenChange}
        onClose={deleteRestrictedDateModalController.closeModal}
        handleSubmit={handleRestrictDateDelete}
        successButtonLoader={updateStore.isPending}
        confirmButtonCyLabel="confirm_delete_restricted_date"
      >
        <h1 className="py-4">
          Are you sure you want to delete this restricted date?
        </h1>
      </ConfirmationModal>
    </>
  );
};

export default RestrictedDates;
