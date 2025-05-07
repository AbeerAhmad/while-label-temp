import { Form, Formik, FormikHelpers } from "formik";
import React, { FC, useEffect, useState } from "react";

import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import InfoBanner from "@/components/v2/InfoBanner";
import Input from "@/components/v2/Input";
import Select from "@/components/v2/Select";
import Switch from "@/components/v2/Switch";
import { getStreakDiscountType, STREAK_REWARDS } from "@/config/constants";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { ConfigureStoreStreakType, User } from "@/types";
import { STREAK_REWARDS_TYPES } from "@/types/Store";
import {
  centsToDollarsWithoutSymbol,
  dollarsToCents,
  getFromLocalStorage,
} from "@/utils";
import { streaksValidationSchema } from "@/validations";

import { StreakWorkflow } from "./workflows/StreakWorkflow";

const StreaksInitialData: ConfigureStoreStreakType = {
  name: "",
  no_of_days: 0,
  minimum_order_amount: 0,
  rewards_amount: 0,
  streak: false,
  rewards_type: "amount",
};

const StreakSettings: FC = () => {
  // Set the initial data from the store once APi is integrated
  const { data: store, isLoading } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const toast = useToast();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const [initialValues, setInitialValues] = useState(StreaksInitialData);
  const { hasPermission } = usePermissions(user);
  const streakConfig = store?.streak?.config;
  const isStreakConfigured = !!streakConfig?.name;
  const updateStreaksPermissions = hasPermission("streaks:update");
  const controller = useModal();
  const skeleton = useSkeleton();

  useEffect(() => {
    if (store) {
      setInitialValues({
        minimum_order_amount: centsToDollarsWithoutSymbol(
          streakConfig?.minimum_order_amount ?? 0,
        ),
        name: streakConfig?.name ?? "",
        no_of_days: streakConfig?.no_of_days ?? 0,
        rewards_amount: centsToDollarsWithoutSymbol(
          streakConfig?.rewards_amount ?? 0,
        ),
        streak: !!store.features_flag?.streak,
        rewards_type:
          streakConfig?.rewards_type === STREAK_REWARDS.AMOUNT
            ? STREAK_REWARDS.AMOUNT
            : (store?.rewards?.terminology as STREAK_REWARDS_TYPES),
      });
    }
  }, [store]);

  const handleSubmit = (
    payload: typeof initialValues,
    helpers: FormikHelpers<typeof initialValues>,
  ) => {
    const { streak, ...rest } = payload;
    updateStore.mutate(
      {
        streak: {
          config: {
            ...rest,
            minimum_order_amount: dollarsToCents(rest.minimum_order_amount),
            rewards_amount: dollarsToCents(rest.rewards_amount),
            rewards_type:
              rest?.rewards_type === STREAK_REWARDS.AMOUNT
                ? STREAK_REWARDS.AMOUNT
                : STREAK_REWARDS.POINTS,
          },
        },
        features_flag: {
          streak,
        },
      },
      {
        onSuccess: () => {
          toast.success("Streaks updated successfully");
        },
        onSettled: () => {
          helpers.setSubmitting(false);
          helpers.resetForm();
        },
      },
    );
  };
  if (isLoading) {
    return skeleton.list();
  }
  return (
    <>
      <Formik
        validationSchema={streaksValidationSchema}
        initialValues={initialValues}
        onSubmit={handleSubmit}
        validateOnChange
        enableReinitialize
      >
        {({
          dirty,
          values,
          touched,
          errors,
          handleChange,
          handleBlur,
          setFieldValue,
        }) => (
          <Form>
            <Accordion
              baseClass="bg-white rounded-[0.75rem] p-0 m-0"
              title={"Streaks"}
              showOpenAccordion={false}
            >
              <div className="flex flex-col gap-5">
                <div className="flex justify-between gap-2">
                  <span className="py-2 text-sm">
                    Customers can earn a reward for consistently meeting a daily
                    minimum spending threshold.
                  </span>
                  {isStreakConfigured && (
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-sm">Show this on the mobile app</h3>
                      <Switch
                        name="streak"
                        isSelected={values.streak}
                        onValueChange={(value) => {
                          void setFieldValue("streak", value);
                        }}
                      />
                    </div>
                  )}
                </div>
                {isStreakConfigured && values?.streak && (
                  <div>
                    <h2 className="font-medium">Configuration</h2>
                    <div className="flex flex-col gap-5 pt-3">
                      <InfoBanner message="The streak resets upon completion, if daily spending requirements aren’t met, or if you adjust the streak duration." />

                      <Input
                        type="text"
                        name={`name`}
                        id={`name`}
                        label={"Name"}
                        placeholder="Current Streak"
                        value={values.name}
                        isDisabled={!updateStreaksPermissions}
                        description="Eg. 10 Days Streak, 10 Days Challenge, Current Streak"
                        onChange={handleChange}
                        onBlur={handleBlur}
                        maxLength={48}
                        showCharCountIndicator
                        errorMessage={
                          touched?.name && errors?.name ? errors?.name : ""
                        }
                      />
                      <Input
                        type="number"
                        name={`no_of_days`}
                        id={`no_of_days`}
                        label={"Number of days"}
                        placeholder="7"
                        isDisabled={!updateStreaksPermissions}
                        value={`${values.no_of_days ?? ""}`}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        errorMessage={
                          touched?.no_of_days && errors?.no_of_days
                            ? errors?.no_of_days
                            : ""
                        }
                      />

                      <Input
                        type="number"
                        name={`minimum_order_amount`}
                        id={`minimum_order_amount`}
                        startContent="$"
                        label={"Minimum spend amount per day"}
                        placeholder="20"
                        isDisabled={!updateStreaksPermissions}
                        value={`${values.minimum_order_amount ?? ""}`}
                        onBlur={handleBlur}
                        onChange={handleChange}
                        errorMessage={
                          touched?.minimum_order_amount &&
                          errors?.minimum_order_amount
                            ? errors?.minimum_order_amount
                            : ""
                        }
                      />
                      <div className="flex w-full items-center gap-5">
                        <Select
                          data={getStreakDiscountType(
                            store?.rewards?.terminology,
                          )}
                          label="Prize type"
                          onChange={async (e) => {
                            await setFieldValue("rewards_type", e.target.value);
                          }}
                          selectedKeys={[String(values?.rewards_type)]}
                        />
                        <Input
                          id="rewards_amount"
                          type="number"
                          label="Prize amount"
                          name={`rewards_amount`}
                          startContent="$"
                          placeholder="20"
                          isDisabled={!updateStreaksPermissions}
                          value={`${values.rewards_amount ?? ""}`}
                          onBlur={handleBlur}
                          onChange={handleChange}
                          errorMessage={
                            touched?.rewards_amount && errors?.rewards_amount
                              ? errors?.rewards_amount
                              : ""
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {isStreakConfigured ? (
                <div className="pt-4">
                  <Button
                    isLoading={updateStore.isPending}
                    isDisabled={!updateStreaksPermissions || !dirty}
                    type="submit"
                  >
                    Update
                  </Button>
                </div>
              ) : (
                <div className="pt-4">
                  <Button onClick={controller.openModal}>Configure</Button>
                </div>
              )}
            </Accordion>
          </Form>
        )}
      </Formik>

      {controller.isOpen && <StreakWorkflow controller={controller} />}
    </>
  );
};

export default StreakSettings;
