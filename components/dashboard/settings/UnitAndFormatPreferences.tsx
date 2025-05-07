import { Divider } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import React, { FC, ReactElement, useEffect, useState } from "react";

import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { AdvanceLayoutThemeType, DateFormat, UnitList } from "@/types/Store";
import { updateObject } from "@/utils/updateObject";
import {
  DateFormatCustomizationSchema,
  DistanceUnitCustomizationSchema,
} from "@/validations/advanceLayout";

import sessionConfig from "../../../config/session";
import usePermissions from "../../../hooks/v2/usePermissions";
import useToast from "../../../hooks/v2/useToast";
import { User } from "../../../types";
import { getFromLocalStorage } from "../../../utils";
import Accordion from "../../v2/Accordion";
import Button from "../../v2/Button";
import Select from "../../v2/Select";

interface DateFormatType {
  date_format: DateFormat;
}
interface DistanceUnitType {
  distance_unit: UnitList;
}

const UnitAndFormatPreferences: FC = (): ReactElement => {
  const { data: store } = useGetActiveStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const toast = useToast();
  const { hasPermission } = usePermissions(user);
  const updateUnitsFormatPermissions = hasPermission("units&Formats:update");

  const updateStore = useUpdateStore();
  // Date Format Settings
  const initialData: DateFormatType = {
    date_format: "dd/MM/yyyy",
  };
  const [initialValues, setInitialValues] =
    useState<DateFormatType>(initialData);

  const handleSubmit = (
    values: DateFormatType,
    helpers: FormikHelpers<DateFormatType>,
  ) => {
    if (!store?.theme) return;
    const updatedTheme = updateObject(
      store?.theme,
      "date_format",
      values?.date_format,
    ) as AdvanceLayoutThemeType;
    updateStore.mutate(
      {
        theme: updatedTheme,
      },
      {
        onSuccess: () => {
          helpers.resetForm();
          toast.success("Theme updated successfully");
        },
        onSettled: () => {
          helpers.setSubmitting(false);
        },
      },
    );
  };

  useEffect(() => {
    const theme = store?.theme;
    if (theme) {
      setInitialValues({
        date_format: theme?.date_format ?? "MM/dd/yyyy",
      });
    }
  }, [store]);

  const dateFormatSelectionData = [
    {
      label: `MM/dd/yyyy`,
      key: `MM/dd/yyyy`,
      value: `MM/dd/yyyy`,
    },
    {
      label: `dd/MM/yyyy`,
      key: `dd/MM/yyyy`,
      value: `dd/MM/yyyy`,
    },
    {
      label: `dd month, year`,
      key: `dd MMM yyyy`,
      value: `dd MMM yyyy`,
    },
    {
      label: `month dd, year`,
      key: `MMM dd yyyy`,
      value: `MMM dd yyyy`,
    },
  ];

  // Distance unit Setting
  const DistanceUnitinitialData: DistanceUnitType = {
    distance_unit: "miles",
  };
  const [unitInitialValues, setunitInitialValues] = useState<DistanceUnitType>(
    DistanceUnitinitialData,
  );

  const distanceunitHandleSubmit = (
    values: DistanceUnitType,
    helpers: FormikHelpers<DistanceUnitType>,
  ) => {
    if (!store?.theme) return;
    const updatedTheme = updateObject(
      store?.theme,
      "distance_unit",
      values?.distance_unit,
    ) as AdvanceLayoutThemeType;
    updateStore.mutate(
      {
        theme: updatedTheme,
      },
      {
        onSuccess: () => {
          helpers.resetForm();
          toast.success("Theme updated successfully");
        },
        onSettled: () => {
          helpers.setSubmitting(false);
        },
      },
    );
  };

  useEffect(() => {
    const theme = store?.theme;
    if (theme) {
      setInitialValues({
        date_format: theme?.date_format ?? "MM/dd/yyyy",
      });
      setunitInitialValues({
        distance_unit: theme?.distance_unit ?? "miles",
      });
    }
  }, [store]);

  const distanceUnitSelectionData = [
    {
      label: `Miles`,
      key: `miles`,
      value: `miles`,
    },
    {
      label: `Kilometers`,
      key: `kilometers`,
      value: `kilometers`,
    },
    {
      label: `Meters`,
      key: `meters`,
      value: `meters`,
    },
  ];

  return (
    <div className="bg-white pb-4 md:p-4">
      <div className="flex flex-row items-center py-4 pl-13 shadow-sm  md:pl-0 md:pt-0 md:shadow-none">
        <h3 className="text-xl font-medium ">Unit & Format Preferences</h3>
      </div>
      <div className="mb-[50px] flex flex-col gap-5">
        <Formik
          initialValues={initialValues}
          onSubmit={handleSubmit}
          validateOnChange={true}
          validationSchema={DateFormatCustomizationSchema}
          enableReinitialize
        >
          {({ values, touched, errors, handleChange, dirty, isSubmitting }) => (
            <Accordion
              showOpenAccordion={true}
              contentClass="p-0"
              baseClass="!py-1"
              title={"Date format"}
              triggerClass="items-start"
            >
              <Divider />
              <Form>
                <div className="p-5">
                  <Select
                    id="Format"
                    name="date_format"
                    label="Format"
                    placeholder="Select"
                    value={values.date_format}
                    isDisabled={!updateUnitsFormatPermissions}
                    selectedKeys={[String(values.date_format)]}
                    onChange={handleChange}
                    data={dateFormatSelectionData}
                    errorMessage={
                      touched.date_format && errors.date_format
                        ? errors.date_format
                        : ""
                    }
                  />
                </div>
                <Divider />
                <div className="flex justify-end p-5">
                  <Button
                    isLoading={isSubmitting}
                    isDisabled={
                      isSubmitting || !dirty || !updateUnitsFormatPermissions
                    }
                    type="submit"
                  >
                    Save
                  </Button>
                </div>
              </Form>
            </Accordion>
          )}
        </Formik>

        <Formik
          initialValues={unitInitialValues}
          onSubmit={distanceunitHandleSubmit}
          validateOnChange={true}
          validationSchema={DistanceUnitCustomizationSchema}
          enableReinitialize
        >
          {({ values, touched, errors, handleChange, dirty, isSubmitting }) => (
            <Accordion
              showOpenAccordion={true}
              contentClass="p-0"
              baseClass="!py-1"
              title={"Units"}
              triggerClass="items-start"
            >
              <Divider />
              <Form>
                <div className="p-5">
                  <Select
                    id="Format"
                    name="distance_unit"
                    label="Distance unit"
                    placeholder="Select"
                    value={values.distance_unit}
                    isDisabled={!updateUnitsFormatPermissions}
                    selectedKeys={[String(values.distance_unit)]}
                    onChange={handleChange}
                    data={distanceUnitSelectionData}
                    errorMessage={
                      touched.distance_unit && errors.distance_unit
                        ? errors.distance_unit
                        : ""
                    }
                  />
                </div>
                <Divider />
                <div className="flex justify-end p-5">
                  <Button
                    isLoading={isSubmitting}
                    isDisabled={
                      isSubmitting || !dirty || !updateUnitsFormatPermissions
                    }
                    type="submit"
                  >
                    Save
                  </Button>
                </div>
              </Form>
            </Accordion>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default UnitAndFormatPreferences;
