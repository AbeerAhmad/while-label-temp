import { Divider, Tab } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import React, { FC, ReactElement, useEffect, useState } from "react";

import Button from "@/components/v2/Button";
import Input from "@/components/v2/Input";
import InputWithSelect from "@/components/v2/InputWithSelect";
import Select from "@/components/v2/Select";
import Switch from "@/components/v2/Switch";
import Tabs from "@/components/v2/Tabs";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { ServiceFeeType, TipsType, User } from "@/types";
import { ConsumerFee } from "@/types/Store";
import {
  centsToDollarsWithoutSymbol,
  clearUndefinedAndNull,
  getFromLocalStorage,
} from "@/utils";
import { serviceFeeSchema, TipsSchema } from "@/validations/fees&Tips";

const initialServiceFeeData: ServiceFeeType = {
  delivery: {
    fee: "",
    enabled_fee: false,
    waiver: "",
    enabled_waiver: false,
    type: "amount",
  },
  pickup: {
    fee: "",
    enabled_fee: false,
    waiver: "",
    enabled_waiver: false,
    type: "amount",
  },
};

const initialTipsData: TipsType = {
  active: false,
  tip1: "",
  tip2: "",
  tip3: "",
  defaultTip: "",
};

const FeesAndTips: FC = (): ReactElement => {
  const { data: store } = useGetActiveStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const toast = useToast();

  // Service Fees
  const [initialServiceFees, setInitialServiceFees] = useState<ServiceFeeType>(
    initialServiceFeeData,
  );

  const { hasPermission } = usePermissions(user);

  const updateFeesAndTipsPermissions = hasPermission("fees&Tips:update");

  const updateStore = useUpdateStore();

  const handleServiceFeeSubmit = (
    values: typeof initialServiceFees,
    helpers: FormikHelpers<typeof initialServiceFees>,
  ) => {
    const data = {
      delivery: {
        enabled_fee: values.delivery.enabled_fee,
        enabled_waiver: values.delivery.enabled_waiver,
        ...{
          fee: values.delivery.fee
            ? values.delivery.type === "amount"
              ? Math.floor(Number(values.delivery.fee) * 100)
              : values.delivery.fee
            : undefined,
        },
        type: values.delivery.type,
        ...{
          waiver: values.delivery.waiver
            ? Number(values.delivery.waiver) * 100
            : undefined,
        },
      },
      pickup: {
        enabled_fee: values.pickup.enabled_fee,
        enabled_waiver: values.pickup.enabled_waiver,
        ...{
          fee: values.pickup.fee
            ? values.pickup.type === "amount"
              ? Math.floor(Number(values.pickup.fee) * 100)
              : values.pickup.fee
            : undefined,
        },

        type: values.pickup.type,
        ...{
          waiver: values.pickup.waiver
            ? Number(values.pickup.waiver) * 100
            : undefined,
        },
      },
    };
    const consumer_fee = clearUndefinedAndNull<ConsumerFee>(data);
    updateStore.mutate(
      { consumer_fee },
      {
        onSuccess: () => {
          toast.success("Service Fee Updated");
          helpers.resetForm({ values });
        },
        onSettled: () => {
          helpers.setSubmitting(false);
        },
      },
    );
  };

  const serviceFeeSelectData = [
    {
      key: "amount",
      label: "$",
      value: "amount",
    },
    {
      key: "percentage",
      label: "%",
      value: "percentage",
    },
  ];

  useEffect(() => {
    const consumerFee = store?.consumer_fee;
    if (consumerFee?.delivery && consumerFee?.pickup) {
      setInitialServiceFees({
        delivery: {
          fee:
            consumerFee.delivery.type === "amount"
              ? centsToDollarsWithoutSymbol(Number(consumerFee.delivery.fee))
              : consumerFee.delivery.fee,
          enabled_fee: consumerFee.delivery.enabled_fee,
          waiver: centsToDollarsWithoutSymbol(
            Number(consumerFee.delivery.waiver),
          ),
          enabled_waiver: consumerFee.delivery.enabled_waiver,
          type: consumerFee.delivery.type,
        },
        pickup: {
          fee:
            consumerFee.pickup.type === "amount"
              ? centsToDollarsWithoutSymbol(Number(consumerFee.pickup.fee))
              : consumerFee.pickup.fee,
          enabled_fee: consumerFee.pickup.enabled_fee,
          waiver: centsToDollarsWithoutSymbol(
            Number(consumerFee.pickup.waiver),
          ),
          enabled_waiver: consumerFee.pickup.enabled_waiver,
          type: consumerFee.pickup.type,
        },
      });
    }
  }, [store]);

  // Tips Settings

  const [initialTips, setInitialTips] = useState<TipsType>(initialTipsData);

  const tipsSelectData = [
    {
      label: `None`,
      key: `none`,
      value: `none`,
    },
    {
      label: `Tipping option 1`,
      key: `0`,
      value: "0",
    },
    {
      label: `Tipping option 2`,
      key: `1`,
      value: "1",
    },
    {
      label: `Tipping option 3`,
      key: `2`,
      value: "2",
    },
  ];

  const handleTipsSubmit = (
    values: typeof initialTips,
    helpers: FormikHelpers<typeof initialTips>,
  ) => {
    const { active, defaultTip, ...options } = values;
    updateStore.mutate(
      {
        tips: {
          active,
          default_option: defaultTip,
          options: Object.values(options),
        },
      },
      {
        onSuccess: () => {
          toast.success("Tips Updated");
          helpers.resetForm({ values });
        },
        onSettled: () => {
          helpers.setSubmitting(false);
        },
      },
    );
  };

  useEffect(() => {
    const tips = store?.tips;
    if (tips) {
      setInitialTips({
        active: tips.active,
        tip1: tips.options[0] || "",
        tip2: tips.options[1] || "",
        tip3: tips.options[2] || "",
        defaultTip: tips.default_option ?? "",
      });
    }
  }, [store]);

  return (
    <div className="bg-white pb-4 md:p-4">
      <div className="flex flex-row items-center py-4 pl-13 shadow-sm  md:pl-0 md:pt-0 md:shadow-none">
        <h3 className="text-xl font-medium ">Fees & Tips</h3>
      </div>

      <div className="md:py-2">
        <Formik
          initialValues={initialServiceFees}
          validationSchema={serviceFeeSchema}
          onSubmit={handleServiceFeeSubmit}
          enableReinitialize={true}
          validateOnChange={true}
        >
          {({
            values,
            setFieldValue,
            handleChange,
            handleBlur,
            touched,
            isSubmitting,
            errors,
            dirty,
          }) => (
            <Form>
              <div className="rounded-none border border-pd-gray-225 bg-white md:rounded-xl">
                <h1 className="px-5 py-4 text-lg font-medium">Service fee</h1>
                <Divider />
                <div className="w-full p-5">
                  <Tabs baseClass="w-full">
                    <Tab title="Pickup" key={"Pickup"}>
                      <div className="flex flex-col gap-2">
                        <div className="flex justify-between">
                          <h1 className="text-base ">
                            Impose a service fee on your customers for every
                            order placed.
                          </h1>
                          <Switch
                            id="pickup.enabled_fee"
                            name="pickup.enabled_fee"
                            isReadOnly={!updateFeesAndTipsPermissions}
                            className="pl-2"
                            isSelected={values?.pickup?.enabled_fee}
                            onValueChange={async (value) => {
                              await setFieldValue("pickup.enabled_fee", value);
                            }}
                          />
                        </div>
                        {values?.pickup?.enabled_fee && (
                          <div className="flex flex-col gap-6">
                            <div>
                              <InputWithSelect
                                id="pickup.fee"
                                name="pickup.fee"
                                type="number"
                                label="Service Fee"
                                value={values?.pickup?.fee}
                                data={serviceFeeSelectData}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                isDisabled={!updateFeesAndTipsPermissions}
                                selectedKeys={values?.pickup?.type}
                                onSelectChange={async (e) => {
                                  await setFieldValue(
                                    "pickup.type",
                                    e.target.value,
                                  );
                                }}
                                errorMessage={
                                  (touched?.pickup?.fee &&
                                    errors?.pickup?.fee) ||
                                  (touched?.pickup?.type &&
                                    errors?.pickup?.type)
                                    ? errors?.pickup?.fee ||
                                      errors?.pickup?.type
                                    : ""
                                }
                              />
                            </div>
                            <div className="flex flex-col gap-4">
                              <div className="flex justify-between">
                                <h1 className="text-base font-medium">
                                  Waive service fee
                                </h1>
                                <Switch
                                  id="pickup.enabled_waiver"
                                  name="pickup.enabled_waiver"
                                  isSelected={values?.pickup?.enabled_waiver}
                                  isReadOnly={!updateFeesAndTipsPermissions}
                                  onValueChange={async (value) => {
                                    await setFieldValue(
                                      "pickup.enabled_waiver",
                                      value,
                                    );
                                  }}
                                />
                              </div>

                              {values?.pickup?.enabled_waiver && (
                                <div>
                                  <Input
                                    id="pickup.waiver"
                                    name="pickup.waiver"
                                    type="number"
                                    min={1}
                                    label="Waiver amount"
                                    value={String(values?.pickup?.waiver)}
                                    startContent="$"
                                    onChange={handleChange}
                                    isDisabled={!updateFeesAndTipsPermissions}
                                    onBlur={handleBlur}
                                    placeholder="100"
                                    errorMessage={
                                      touched?.pickup?.waiver &&
                                      errors?.pickup?.waiver
                                        ? errors?.pickup?.waiver
                                        : ""
                                    }
                                  />
                                  <p className="pt-1 text-sm text-pd-gray-450">
                                    The service fee will be exempted if the
                                    transaction amount exceeds $
                                    {values?.pickup?.waiver
                                      ? values?.pickup?.waiver
                                      : 0}
                                    .
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </Tab>
                    <Tab title="Delivery" key={"Delivery"}>
                      <div className="flex flex-col gap-2">
                        <div className="flex justify-between">
                          <h1 className="text-base ">
                            Impose a service fee on your customers for every
                            order placed.
                          </h1>
                          <Switch
                            id="delivery.enabled_fee"
                            name="delivery.enabled_fee"
                            className="pl-2"
                            isReadOnly={!updateFeesAndTipsPermissions}
                            isSelected={values?.delivery?.enabled_fee}
                            onValueChange={async (value) => {
                              await setFieldValue(
                                "delivery.enabled_fee",
                                value,
                              );
                            }}
                          />
                        </div>
                        {values?.delivery?.enabled_fee && (
                          <div className="flex flex-col gap-6">
                            <div>
                              <InputWithSelect
                                id="delivery.fee"
                                name="delivery.fee"
                                type="number"
                                label="Service Fee"
                                value={values?.delivery?.fee}
                                isDisabled={!updateFeesAndTipsPermissions}
                                data={serviceFeeSelectData}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                selectedKeys={values.delivery?.type}
                                onSelectChange={async (e) => {
                                  await setFieldValue(
                                    "delivery.type",
                                    e.target.value,
                                  );
                                }}
                                errorMessage={
                                  (touched?.delivery?.fee &&
                                    errors?.delivery?.fee) ||
                                  (touched?.delivery?.type &&
                                    errors?.delivery?.type)
                                    ? errors?.delivery?.fee ||
                                      errors?.delivery?.type
                                    : ""
                                }
                              />
                            </div>
                            <div className="flex flex-col gap-4">
                              <div className="flex justify-between">
                                <h1 className="text-base font-medium">
                                  Waive service fee
                                </h1>
                                <Switch
                                  id="delivery.enabled_waiver"
                                  name="delivery.enabled_waiver"
                                  isReadOnly={!updateFeesAndTipsPermissions}
                                  isSelected={values?.delivery?.enabled_waiver}
                                  onValueChange={async (value) => {
                                    await setFieldValue(
                                      "delivery.enabled_waiver",
                                      value,
                                    );
                                  }}
                                />
                              </div>

                              {values?.delivery?.enabled_waiver && (
                                <div>
                                  <Input
                                    id="delivery.waiver"
                                    name="delivery.waiver"
                                    type="number"
                                    min={1}
                                    label="Waiver amount"
                                    value={String(values?.delivery?.waiver)}
                                    isDisabled={!updateFeesAndTipsPermissions}
                                    startContent="$"
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    placeholder="100"
                                    errorMessage={
                                      touched?.delivery?.waiver &&
                                      errors?.delivery?.waiver
                                        ? errors?.delivery?.waiver
                                        : ""
                                    }
                                  />
                                  <p className="pt-1 text-sm text-pd-gray-450">
                                    The service fee will be exempted if the
                                    transaction amount exceeds $
                                    {values?.delivery?.waiver
                                      ? values?.delivery?.waiver
                                      : 0}
                                    .
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </Tab>
                  </Tabs>
                  <div className="flex justify-end pt-3">
                    <Button
                      isLoading={isSubmitting}
                      isDisabled={
                        isSubmitting || !dirty || !updateFeesAndTipsPermissions
                      }
                      type="submit"
                    >
                      Save
                    </Button>
                  </div>
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>
      <Formik
        initialValues={initialTips}
        validationSchema={TipsSchema}
        onSubmit={handleTipsSubmit}
        enableReinitialize={true}
        validateOnChange={true}
      >
        {({
          values,
          setFieldValue,
          handleChange,
          handleBlur,
          touched,
          isSubmitting,
          errors,
          dirty,
        }) => (
          <Form>
            <div className="py-6">
              <div className="rounded-none border border-pd-gray-225 bg-white md:rounded-xl">
                <h1 className="px-5 py-4 text-lg font-medium">Tips</h1>
                <Divider />

                <div className="px-5 py-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between">
                      <h1 className="text-base">
                        Enable tipping for your app.
                      </h1>
                      <Switch
                        className="pl-2"
                        isSelected={values?.active}
                        isReadOnly={!updateFeesAndTipsPermissions}
                        onValueChange={async (value: boolean) => {
                          await setFieldValue("active", value);
                        }}
                      />
                    </div>

                    {values?.active && (
                      <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-2 md:flex-row">
                          <Input
                            id="tip1"
                            name="tip1"
                            label="Tipping option 1"
                            placeholder="10.00"
                            type="number"
                            startContent="%"
                            isDisabled={!updateFeesAndTipsPermissions}
                            value={String(values.tip1)}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            errorMessage={
                              touched?.tip1 && errors?.tip1 ? errors?.tip1 : ""
                            }
                          />
                          <Input
                            id="tip2"
                            name="tip2"
                            type="number"
                            label="Tipping option 2"
                            placeholder="25.00"
                            startContent="%"
                            isDisabled={!updateFeesAndTipsPermissions}
                            value={String(values.tip2)}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            errorMessage={
                              touched?.tip2 && errors?.tip2 ? errors?.tip2 : ""
                            }
                          />
                          <Input
                            id="tip3"
                            name="tip3"
                            type="number"
                            label="Tipping option 3"
                            placeholder="50.00"
                            startContent="%"
                            isDisabled={!updateFeesAndTipsPermissions}
                            value={String(values.tip3)}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            errorMessage={
                              touched?.tip3 && errors?.tip3 ? errors?.tip3 : ""
                            }
                          />
                        </div>
                        <div>
                          <Select
                            id="Default tipping options"
                            name="Default tipping options"
                            label="Default tipping options"
                            placeholder="Select"
                            value={values.defaultTip}
                            isDisabled={!updateFeesAndTipsPermissions}
                            selectedKeys={[String(values.defaultTip)]}
                            onChange={async (e) => {
                              const defaultTip = e.target.value;
                              defaultTip === "none"
                                ? await setFieldValue("defaultTip", defaultTip)
                                : await setFieldValue(
                                    "defaultTip",
                                    Number(defaultTip),
                                  );
                            }}
                            data={tipsSelectData}
                            errorMessage={
                              touched.defaultTip && errors.defaultTip
                                ? errors.defaultTip
                                : ""
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end pt-4">
                    <Button
                      isLoading={isSubmitting}
                      isDisabled={isSubmitting || !dirty}
                      type="submit"
                    >
                      Save
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default FeesAndTips;
