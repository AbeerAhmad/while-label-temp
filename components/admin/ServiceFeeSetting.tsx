import { Form, Formik, FormikHelpers } from "formik";
import { useRouter } from "next/router";
import React, { ChangeEvent, FC, useEffect, useState } from "react";
import { BiInfoCircle } from "react-icons/bi";
import * as Yup from "yup";

import { FEE_TYPE_AMOUNT } from "@/config/constants";
import { useAdminUpdateStore } from "@/hooks/mutations/admin/store/useAdminStoreMutation";
import useGetAdminStore from "@/hooks/queries/admin/store/useGetAdminStore";
import useToast from "@/hooks/v2/useToast";
import { centsToDollars, clearUndefinedAndNull } from "@/utils";

import TabSwitch from "../TabSwitch";
import Button from "../v2/Button";
import Checkbox from "../v2/Checkbox";
import Input from "../v2/Input";
import InputWithSelect from "../v2/InputWithSelect";
import Spinner from "../v2/Spinner";
import Switch from "../v2/Switch";

const consumerFeeSchema = Yup.object().shape({
  enabled_fee: Yup.boolean(),
  enabled_waiver: Yup.boolean(),
  fee: Yup.number()
    .positive()
    .when("enabled_fee", {
      is: true,
      then: (validator) => validator.required(),
      otherwise: (validator) => validator.strip(),
    })
    .when("type", {
      is: "percentage",
      then: (validator) => validator.integer(),
      otherwise: (validator) => validator,
    })
    .label("Service fee"),
  type: Yup.string().oneOf(["amount", "percentage"]).required(),
  waiver: Yup.number()
    .positive()
    .when("enabled_waiver", {
      is: true,
      then: (validator) => validator.required(),
      otherwise: (validator) => validator.strip(),
    })
    .label("Waiver"),
});

const platformFeeSchema = Yup.object().shape({
  enabled_fee: Yup.boolean(),
  fee: Yup.number()
    .positive()
    .when("type", {
      is: "percentage",
      then: (validator) => validator.integer(),
      otherwise: (validator) => validator,
    })
    .when("enabled_fee", {
      is: false,
      then: (validator) => validator.strip(),
      otherwise: (validator) => validator,
    }),
  type: Yup.string().oneOf(["amount", "percentage"]).required(),
});

const ServiceFeeSettings: FC = () => {
  const ServiceFeeSchema = Yup.object().shape({
    ...{ platform_fee: platformFeeSchema },
    delivery_consumer_fee: consumerFeeSchema,
    pickup_consumer_fee: consumerFeeSchema,
  });

  const selectData = [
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

  const router = useRouter();

  const { data: store, isLoading } = useGetAdminStore(
    (router.query.store_id as string) ?? "",
  );

  const updateAdminStore = useAdminUpdateStore(store?.store_id ?? "");

  const toast = useToast();
  const [activeTab, setActiveTab] = useState("pickup");
  const [usePickupSettings, setUsePickupSettings] = useState(false);

  const initialConsumerFee = {
    fee: "" as string | number,
    enabled_fee: false,
    waiver: "" as string | number,
    enabled_waiver: false,
    type: FEE_TYPE_AMOUNT,
  };

  const [initialValues, setInitialValues] = useState({
    pickup_consumer_fee: initialConsumerFee,
    delivery_consumer_fee: initialConsumerFee,
    ...{
      platform_fee: {
        fee: "" as string | number,
        enabled_fee: false,
        type: FEE_TYPE_AMOUNT,
      },
    },
  });

  const getError = (errors: { [key: string]: any }) => {
    if (Object.keys(errors)[0] === "delivery_consumer_fee") {
      setActiveTab("delivery");
      return "delivery_consumer_fee";
    }

    if (Object.keys(errors)[0] === "pickup_consumer_fee") {
      setActiveTab("pickup");
      return "pickup_consumer_fee";
    }
  };

  const updateConsumerFeeState = (
    consumerFee: typeof initialConsumerFee | undefined,
    prevConsumerFee: typeof initialConsumerFee,
  ) => {
    if (!consumerFee) return prevConsumerFee;

    const { type = FEE_TYPE_AMOUNT, fee, waiver } = consumerFee;
    return {
      ...consumerFee,
      type,
      fee: fee ? (type === FEE_TYPE_AMOUNT ? +fee / 100 : fee) : "",
      waiver: waiver ? +waiver / 100 : "",
    };
  };

  useEffect(() => {
    if (store) {
      setInitialValues((prevValues) => ({
        ...prevValues,
        pickup_consumer_fee: updateConsumerFeeState(
          store.consumer_fee?.pickup,
          prevValues.pickup_consumer_fee,
        ),
        delivery_consumer_fee: updateConsumerFeeState(
          store.consumer_fee?.delivery,
          prevValues.delivery_consumer_fee,
        ),
        platform_fee: store?.platform_fee
          ? {
              ...store.platform_fee,
              fee: +store.platform_fee.fee / 100,
            }
          : prevValues.platform_fee,
      }));
    }
  }, [store]);

  const updateServiceFee = (
    payload: typeof initialValues,
    { setSubmitting }: FormikHelpers<typeof initialValues>,
  ) => {
    setSubmitting(true);
    const consumer_fee = {} as { [key: string]: any };

    if (payload?.pickup_consumer_fee) {
      consumer_fee.pickup = clearUndefinedAndNull(payload?.pickup_consumer_fee);
      if (consumer_fee.pickup.fee && consumer_fee.pickup.type === "amount") {
        consumer_fee.pickup.fee = consumer_fee.pickup.fee * 100;
      }

      if (consumer_fee.pickup.waiver) {
        consumer_fee.pickup.waiver = consumer_fee.pickup.waiver * 100;
      }
    }

    if (payload.delivery_consumer_fee) {
      consumer_fee.delivery = clearUndefinedAndNull(
        payload.delivery_consumer_fee,
      );
      if (
        consumer_fee.delivery.fee &&
        consumer_fee.delivery.type === "amount"
      ) {
        consumer_fee.delivery.fee = consumer_fee.delivery.fee * 100;
      }

      if (consumer_fee.delivery.waiver) {
        consumer_fee.delivery.waiver = consumer_fee.delivery.waiver * 100;
      }
    }

    const payloadData = { consumer_fee } as { [key: string]: any };

    if (payload?.platform_fee) {
      payloadData.platform_fee = clearUndefinedAndNull(payload.platform_fee);
      if (
        payloadData.platform_fee.fee &&
        payloadData.platform_fee.type === "amount"
      ) {
        payloadData.platform_fee.fee = payloadData.platform_fee.fee * 100;
      }
    }

    const serviceFeePayload =
      clearUndefinedAndNull<typeof payloadData>(payloadData);
    updateAdminStore.mutate(
      {
        ...serviceFeePayload,
      },
      {
        onSuccess: () => {
          toast.success("Service fee updated successfully.");
        },
        onSettled: () => {
          setSubmitting(false);
        },
      },
    );
  };
  if (isLoading) {
    return (
      <div className="flex min-h-[50dvh] w-full flex-col items-center justify-center">
        <Spinner loading size="lg" />
      </div>
    );
  }

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={ServiceFeeSchema}
      onSubmit={updateServiceFee}
      validateOnChange={true}
      enableReinitialize={true}
    >
      {({
        values,
        setFieldValue,
        isSubmitting,
        errors,
        touched,
        handleBlur,
        handleChange,
      }) => {
        return (
          <Form className=" w-full md:w-[400px]">
            <div className="mb-5">
              <div className="bg-white py-3.5 pl-12 pr-2 shadow-sm md:bg-pd-gray-200 md:pl-0 md:pr-8 md:shadow-none">
                <h3 className="text-lg font-medium sm:text-xl sm:font-bold">
                  Service fee
                </h3>
              </div>
              <p className="text-sm">
                Setup service fee for each customer&apos;s order
              </p>
            </div>

            <div>
              {
                <div>
                  <span className="text-xs font-semibold">
                    Per Diem platform fee
                  </span>
                  <div className="flex justify-between rounded border-2 border-pd-gray-200 px-4 py-5">
                    <span>Enable platform fee</span>

                    <Switch
                      name="platform_fee_enable"
                      isSelected={!!values.platform_fee?.enabled_fee}
                      onValueChange={(value) =>
                        setFieldValue("platform_fee", {
                          ...values.platform_fee,
                          enabled_fee: value,
                        })
                      }
                    />
                  </div>
                  {values.platform_fee?.enabled_fee ? (
                    <InputWithSelect
                      id="platform_fee"
                      label="Platform fee"
                      type="number"
                      placeholder="0"
                      value={values.platform_fee.fee}
                      data={selectData}
                      onChange={(evt: ChangeEvent<HTMLInputElement>) =>
                        setFieldValue("platform_fee", {
                          ...values.platform_fee,
                          fee: evt.target.value,
                        })
                      }
                      onBlur={handleBlur}
                      selectedKeys={String(values?.platform_fee?.type)}
                      onSelectChange={async (e) => {
                        await setFieldValue("platform_fee", {
                          ...values.platform_fee,
                          type: e.target.value,
                        });
                      }}
                      errorMessage={
                        (touched?.platform_fee?.fee &&
                          errors?.platform_fee?.fee) ||
                        (touched?.platform_fee?.type &&
                          errors?.platform_fee?.type)
                          ? errors?.platform_fee?.fee ||
                            errors?.platform_fee?.type
                          : ""
                      }
                    />
                  ) : (
                    <div className="mt-3 flex gap-2">
                      <div>
                        <BiInfoCircle size={15} color="#0171EA" />
                      </div>
                      <span className="text-xs text-[#0171EA]">
                        enable platform fee to update its value
                      </span>
                    </div>
                  )}
                </div>
              }

              <div className="my-5">
                <span className="text-xs font-semibold">
                  Customer service fee
                </span>
                <div className="flex w-full border-y-2 border-gray-50">
                  <TabSwitch
                    tabs={[
                      {
                        tabName: "pickup",
                        toggleOptions: {
                          action: () =>
                            setFieldValue("pickup_consumer_fee", {
                              ...values.pickup_consumer_fee,
                              enabled_fee:
                                !values.pickup_consumer_fee.enabled_fee,
                            }),
                          value: values.pickup_consumer_fee.enabled_fee,
                        },
                      },
                      {
                        tabName: "delivery",
                        toggleOptions: {
                          action: () =>
                            setFieldValue("delivery_consumer_fee", {
                              ...values.delivery_consumer_fee,
                              enabled_fee:
                                !values.delivery_consumer_fee.enabled_fee,
                            }),
                          value: values.delivery_consumer_fee.enabled_fee,
                        },
                      },
                    ]}
                    hasToggle
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                  />
                </div>
              </div>

              <div>
                {/* PICKUP SETTINGS */}
                {(activeTab === "pickup" &&
                  values.pickup_consumer_fee.enabled_fee) ||
                getError(errors) === "pickup_consumer_fee" ? (
                  <div className="flex flex-col gap-5">
                    <div>
                      <InputWithSelect
                        id="pickup_consumer_fee"
                        label="Service fee"
                        type="number"
                        placeholder="0"
                        value={values.pickup_consumer_fee.fee}
                        data={selectData}
                        onChange={(evt: ChangeEvent<HTMLInputElement>) =>
                          setFieldValue("pickup_consumer_fee", {
                            ...values.pickup_consumer_fee,
                            fee: evt.target.value,
                          })
                        }
                        onBlur={handleBlur}
                        selectedKeys={String(values?.pickup_consumer_fee?.type)}
                        onSelectChange={async (e) => {
                          await setFieldValue("pickup_consumer_fee", {
                            ...values.pickup_consumer_fee,
                            type: e.target.value,
                          });
                        }}
                        errorMessage={
                          (touched?.pickup_consumer_fee?.fee &&
                            errors?.pickup_consumer_fee?.fee) ||
                          (touched?.pickup_consumer_fee?.type &&
                            errors?.pickup_consumer_fee?.type)
                            ? errors?.pickup_consumer_fee?.fee ||
                              errors?.pickup_consumer_fee?.type
                            : ""
                        }
                      />
                    </div>

                    <hr className="text-pd-gray-300" />

                    <div className="flex justify-between rounded border-2 border-pd-gray-200 px-4 py-5">
                      <span>Waive service fee</span>

                      <Switch
                        name="pickup_waiver"
                        isSelected={values.pickup_consumer_fee.enabled_waiver}
                        onValueChange={(value) =>
                          setFieldValue("pickup_consumer_fee", {
                            ...values.pickup_consumer_fee,
                            enabled_waiver: value,
                          })
                        }
                      />
                    </div>

                    {!!values.pickup_consumer_fee.enabled_waiver && (
                      <div>
                        <Input
                          id="pickup_consumer_fee.waiver"
                          label="Waiver amount"
                          type="number"
                          placeholder="0"
                          value={String(values.pickup_consumer_fee.waiver)}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          startContent="$"
                          errorMessage={
                            errors.pickup_consumer_fee?.waiver
                              ? errors.pickup_consumer_fee?.waiver
                              : null
                          }
                        />
                        {values.pickup_consumer_fee.waiver && (
                          <div className="mt-3 flex gap-2">
                            <div>
                              <BiInfoCircle size={15} />
                            </div>
                            <span className="text-xs">
                              Service fee will be waived if transaction amount
                              is over{" "}
                              {centsToDollars(
                                +values.pickup_consumer_fee.waiver * 100,
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : activeTab === "pickup" &&
                  !values.pickup_consumer_fee.enabled_fee ? (
                  <div className="mt-1 flex gap-2">
                    <div>
                      <BiInfoCircle size={15} color="#0171EA" />
                    </div>
                    <span className="text-xs text-[#0171EA]">
                      To update service fee, enable pickup
                    </span>
                  </div>
                ) : null}

                {/* DELIVERY SETTINGS */}
                {(activeTab === "delivery" &&
                  values.delivery_consumer_fee.enabled_fee) ||
                getError(errors) === "delivery_consumer_fee" ? (
                  <div className="flex flex-col gap-5">
                    <div>
                      <div className="flex gap-2">
                        <Checkbox
                          isSelected={usePickupSettings}
                          onValueChange={(e) => {
                            setUsePickupSettings(e);
                          }}
                        >
                          Use same setting as pickup
                        </Checkbox>
                      </div>
                    </div>

                    <div>
                      {!usePickupSettings && (
                        <div className="flex flex-col gap-5">
                          <div>
                            <InputWithSelect
                              id="delivery_consumer_fee"
                              label="Service fee"
                              type="number"
                              placeholder="0"
                              value={values.delivery_consumer_fee.fee}
                              data={selectData}
                              onChange={(evt: ChangeEvent<HTMLInputElement>) =>
                                setFieldValue("delivery_consumer_fee", {
                                  ...values.delivery_consumer_fee,
                                  fee: evt.target.value,
                                })
                              }
                              onBlur={handleBlur}
                              selectedKeys={String(
                                values?.delivery_consumer_fee?.type,
                              )}
                              onSelectChange={async (e) => {
                                await setFieldValue("delivery_consumer_fee", {
                                  ...values.delivery_consumer_fee,
                                  type: e.target.value,
                                });
                              }}
                              errorMessage={
                                (touched?.delivery_consumer_fee?.fee &&
                                  errors?.delivery_consumer_fee?.fee) ||
                                (touched?.delivery_consumer_fee?.type &&
                                  errors?.delivery_consumer_fee?.type)
                                  ? errors?.delivery_consumer_fee?.fee ||
                                    errors?.delivery_consumer_fee?.type
                                  : ""
                              }
                            />
                          </div>

                          <hr className="text-pd-gray-300" />

                          <div className="flex justify-between rounded border-2 border-pd-gray-200 px-4 py-5">
                            <span>Waive service fee</span>
                            <Switch
                              name="delivery_waiver"
                              isSelected={
                                values.delivery_consumer_fee.enabled_waiver
                              }
                              onValueChange={(value) =>
                                setFieldValue("delivery_consumer_fee", {
                                  ...values.delivery_consumer_fee,
                                  enabled_waiver: value,
                                })
                              }
                            />
                          </div>

                          <div>
                            {!!values.delivery_consumer_fee.enabled_waiver && (
                              <div>
                                <Input
                                  id="delivery_consumer_fee.waiver"
                                  label="Waiver amount"
                                  type="number"
                                  placeholder="0"
                                  value={String(
                                    values.delivery_consumer_fee.waiver,
                                  )}
                                  onChange={handleChange}
                                  onBlur={handleBlur}
                                  startContent="$"
                                  errorMessage={
                                    errors.delivery_consumer_fee?.waiver
                                      ? errors.delivery_consumer_fee?.waiver
                                      : null
                                  }
                                />
                                {values.delivery_consumer_fee.waiver && (
                                  <div className="mt-3 flex gap-2">
                                    <div>
                                      <BiInfoCircle size={15} />
                                    </div>
                                    <span className="text-xs">
                                      Service fee will be waived if transaction
                                      amount is over{" "}
                                      {centsToDollars(
                                        +values.delivery_consumer_fee.waiver *
                                          100,
                                      )}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                            <div className="mt-1 flex gap-2">
                              <div>
                                <BiInfoCircle size={15} />
                              </div>
                              <span className="text-xs">
                                Additional $1.00 Per Diem charge for deliveries
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : activeTab === "delivery" &&
                  !values.delivery_consumer_fee.enabled_fee ? (
                  <div className="mt-3 flex gap-2">
                    <div>
                      <BiInfoCircle size={15} color="#0171EA" />
                    </div>
                    <span className="text-xs text-[#0171EA]">
                      To update service fee, enable delivery
                    </span>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="mt-5">
              <Button
                type="submit"
                isLoading={isSubmitting}
                isDisabled={isSubmitting}
              >
                Save
              </Button>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default ServiceFeeSettings;
