import { Divider } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import React, { FC, ReactElement, useEffect, useState } from "react";

import Button from "@/components/v2/Button";
import InfoBanner from "@/components/v2/InfoBanner";
import Input from "@/components/v2/Input";
import Radio from "@/components/v2/Radio";
import RadioGroup from "@/components/v2/RadioGroup";
import Switch from "@/components/v2/Switch";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { DeliveryFeeType, User } from "@/types";
import {
  centsToDollarsWithoutSymbol,
  clearUndefinedAndNull,
  getFromLocalStorage,
} from "@/utils";
import { deliveryFeeSchema } from "@/validations/fees&Tips";

const initialDeliveryFeeData: DeliveryFeeType = {
  title: "",
  enabled_fee: false,
  fee: "",
  minimum_delivery_amount_in_cents: "",
  waiver: "",
  enabled_waiver: false,
  type: "doordash",
};

const DoordashDelivery: FC = (): ReactElement => {
  const { data: store } = useGetActiveStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const toast = useToast();
  const { hasPermission } = usePermissions(user);
  const updateStore = useUpdateStore();
  const updateDeliveryFeePermission = hasPermission("fees&Tips:update");
  // Delivery Fees

  const [initialDeliveryFees, setInitialDeliveryFees] =
    useState<DeliveryFeeType>(initialDeliveryFeeData);

  const handleDeliveryFeeSubmit = (
    values: typeof initialDeliveryFees,
    helpers: FormikHelpers<typeof initialDeliveryFees>,
  ) => {
    const deliveryPayload = {
      enabled_fee: values.enabled_fee,
      enabled_waiver: values.enabled_waiver,
      fee: values.fee ? Number(values.fee) * 100 : "",
      minimum_delivery_amount_in_cents: values.minimum_delivery_amount_in_cents
        ? Number(values.minimum_delivery_amount_in_cents) * 100
        : "",
      title: values.title,
      waiver: values?.waiver ? Number(values?.waiver) * 100 : "",
    };

    updateStore.mutate(
      {
        delivery_fee: {
          ...clearUndefinedAndNull<typeof deliveryPayload>(deliveryPayload),
        },
        delivery: {
          type: values?.type,
        },
      },
      {
        onSuccess: () => {
          toast.success("Delivery updated successfully");
          helpers.resetForm({ values });
        },
        onSettled: () => {
          helpers.setSubmitting(false);
        },
      },
    );
  };

  useEffect(() => {
    const delivery_fee = store?.delivery_fee;
    if (delivery_fee) {
      setInitialDeliveryFees({
        type: "doordash",
        title: delivery_fee?.title,
        enabled_fee: delivery_fee?.enabled_fee,
        fee: delivery_fee?.fee
          ? centsToDollarsWithoutSymbol(Number(delivery_fee?.fee))
          : "",
        minimum_delivery_amount_in_cents:
          delivery_fee?.minimum_delivery_amount_in_cents
            ? centsToDollarsWithoutSymbol(
                Number(delivery_fee?.minimum_delivery_amount_in_cents),
              )
            : "",
        waiver: delivery_fee?.waiver
          ? centsToDollarsWithoutSymbol(Number(delivery_fee?.waiver))
          : "",
        enabled_waiver: delivery_fee?.enabled_waiver,
      });
    }
  }, []);

  return (
    <div className="bg-white">
      <div className="rounded-lg border border-pd-gray-225 bg-white md:rounded-xl">
        <Formik
          initialValues={initialDeliveryFees}
          validationSchema={deliveryFeeSchema}
          onSubmit={handleDeliveryFeeSubmit}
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
          }) => (
            <Form>
              <div className="py-4">
                <InfoBanner
                  title="Per Diem integrates with DoorDash for its delivery service."
                  message="Delivery fees ranges from $7 to $20 depending on distance and traffic conditions."
                  className="mx-5 mb-4 bg-[#EBF9FC] py-4 text-sm font-normal"
                  innerClass="px-4"
                  iconColor={"#2C6ECB"}
                  titleClass="font-normal"
                  filled={true}
                />
                <Divider className="mb-4" />
                <div className="px-5 pb-5">
                  <RadioGroup
                    value={String(values.enabled_fee)}
                    onValueChange={async () => {
                      await setFieldValue("enabled_fee", !values.enabled_fee);
                    }}
                    isReadOnly={!updateDeliveryFeePermission}
                  >
                    <div className="flex w-full flex-col gap-6 pb-2">
                      <div className="flex flex-col gap-4">
                        <Radio
                          value={"false"}
                          wrapperClass="mt-[0.1rem]"
                          labelClass="font-normal"
                          description="Collect the entire DoorDash delivery fee from your customers when they make an order."
                        >
                          Charge customers the full DoorDash delivery fee
                          (RECOMMENDED)
                        </Radio>
                        {!values.enabled_fee && (
                          <div className="pl-7">
                            <div className="flex flex-col gap-3">
                              <div>
                                <Input
                                  id="title"
                                  name="title"
                                  type="text"
                                  value={values.title}
                                  label="Delivery fee title"
                                  placeholder="Delivery fee title"
                                  isDisabled={!updateDeliveryFeePermission}
                                  onChange={handleChange}
                                  onBlur={handleBlur}
                                  errorMessage={
                                    touched?.title && errors?.title
                                      ? errors?.title
                                      : ""
                                  }
                                />
                                <p className="py-2 text-sm text-pd-gray-450">
                                  This is how the delivery fee will be displayed
                                  on the app. By default, it is designated as
                                  &quot;Delivery Fee&quot;
                                </p>
                              </div>
                              <div>
                                <Input
                                  id="minimum_delivery_amount_in_cents"
                                  name="minimum_delivery_amount_in_cents"
                                  type="text"
                                  label="Minimum spend amount (Optional)"
                                  placeholder="20"
                                  value={String(
                                    values.minimum_delivery_amount_in_cents,
                                  )}
                                  isDisabled={!updateDeliveryFeePermission}
                                  startContent="$"
                                  onChange={handleChange}
                                  onBlur={handleBlur}
                                  errorMessage={
                                    touched?.minimum_delivery_amount_in_cents &&
                                    errors?.minimum_delivery_amount_in_cents
                                      ? errors?.minimum_delivery_amount_in_cents
                                      : ""
                                  }
                                />
                                <p className="py-2 text-sm text-pd-gray-450">
                                  To utilize the delivery service, customers
                                  must meet a minimum spending requirement of
                                  this amount. By default it is $20.00.
                                </p>
                              </div>
                              <Divider />

                              <div className="flex flex-col gap-4">
                                <div className="flex justify-between">
                                  <h1 className="text-base font-medium">
                                    Waive delivery fee
                                  </h1>
                                  <Switch
                                    isSelected={values.enabled_waiver}
                                    isReadOnly={!updateDeliveryFeePermission}
                                    onValueChange={async (value: boolean) => {
                                      await setFieldValue(
                                        "enabled_waiver",
                                        value,
                                      );
                                    }}
                                  />
                                </div>

                                {values.enabled_waiver && (
                                  <div>
                                    <Input
                                      id="waiverDeliveryFee1"
                                      name="waiver"
                                      label="Waiver amount"
                                      placeholder="50"
                                      startContent="$"
                                      isDisabled={!updateDeliveryFeePermission}
                                      value={String(values.waiver)}
                                      onChange={handleChange}
                                      onBlur={handleBlur}
                                      errorMessage={
                                        touched?.waiver && errors?.waiver
                                          ? errors?.waiver
                                          : ""
                                      }
                                    />
                                    <p className="py-1 text-sm text-pd-gray-450">
                                      The delivery fee will be exempted if the
                                      transaction amount exceeds $
                                      {values.waiver ? values.waiver : 0}.
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      <Divider />
                      <div className="flex flex-col gap-4">
                        <Radio
                          value={"true"}
                          wrapperClass="mt-[0.1rem]"
                          labelClass="font-normal"
                          description="When customers place an order, collect a set delivery fee."
                        >
                          Charge customers a fixed delivery fee (ADVANCED)
                        </Radio>

                        {values.enabled_fee && (
                          <div className=" pl-7">
                            <div className="flex flex-col gap-3 pb-4">
                              <div>
                                <Input
                                  id="title"
                                  name="title"
                                  type="text"
                                  label="Delivery fee title"
                                  placeholder="Delivery fee title"
                                  isDisabled={!updateDeliveryFeePermission}
                                  value={values.title}
                                  onChange={handleChange}
                                  onBlur={handleBlur}
                                  errorMessage={
                                    touched?.title && errors?.title
                                      ? errors?.title
                                      : ""
                                  }
                                />
                                <p className="py-2 text-sm text-pd-gray-450">
                                  This is how the delivery fee will be displayed
                                  on the app. By default, it is designated as
                                  &quot;Delivery Fee&quot;
                                </p>
                              </div>
                              <div className="pb-1">
                                <Input
                                  id="feeDelivery"
                                  name="fee"
                                  label="Delivery fee amount"
                                  placeholder="100"
                                  startContent="$"
                                  isDisabled={!updateDeliveryFeePermission}
                                  value={String(values.fee)}
                                  onChange={handleChange}
                                  onBlur={handleBlur}
                                  errorMessage={
                                    touched?.fee && errors?.fee
                                      ? errors?.fee
                                      : ""
                                  }
                                />
                              </div>

                              <div>
                                <Input
                                  id="minimum_delivery_amount_in_cents"
                                  name="minimum_delivery_amount_in_cents"
                                  type="text"
                                  label="Minimum spend amount (Optional)"
                                  placeholder="20"
                                  startContent="$"
                                  isDisabled={!updateDeliveryFeePermission}
                                  value={String(
                                    values.minimum_delivery_amount_in_cents,
                                  )}
                                  onChange={handleChange}
                                  onBlur={handleBlur}
                                  errorMessage={
                                    touched?.minimum_delivery_amount_in_cents &&
                                    errors?.minimum_delivery_amount_in_cents
                                      ? errors?.minimum_delivery_amount_in_cents
                                      : ""
                                  }
                                />
                                <p className="py-2 text-sm text-pd-gray-450">
                                  To utilize the delivery service, customers
                                  must meet a minimum spending requirement of
                                  this amount. By default it is $20.00.
                                </p>
                              </div>

                              <Divider />

                              <div className="flex flex-col gap-4">
                                <div className="flex justify-between">
                                  <h1 className="text-base font-medium">
                                    Waive delivery fee
                                  </h1>
                                  <Switch
                                    isSelected={values.enabled_waiver}
                                    isReadOnly={!updateDeliveryFeePermission}
                                    onValueChange={async (value: boolean) => {
                                      await setFieldValue(
                                        "enabled_waiver",
                                        value,
                                      );
                                    }}
                                  />
                                </div>
                                {values.enabled_waiver && (
                                  <div>
                                    <Input
                                      id="waiverDeliveryFee2"
                                      name="waiver"
                                      label="Waiver amount"
                                      placeholder="100"
                                      startContent="$"
                                      isDisabled={!updateDeliveryFeePermission}
                                      value={String(values.waiver)}
                                      onChange={handleChange}
                                      onBlur={handleBlur}
                                      errorMessage={
                                        touched?.waiver && errors?.waiver
                                          ? errors?.waiver
                                          : ""
                                      }
                                    />
                                    <p className="py-1 text-sm text-pd-gray-450">
                                      The delivery fee will be exempted if the
                                      transaction amount exceeds $
                                      {values.waiver ? values.waiver : 0}.
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </RadioGroup>
                  <div className="flex justify-end pt-3">
                    <Button
                      isLoading={isSubmitting}
                      isDisabled={isSubmitting || !updateDeliveryFeePermission}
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
    </div>
  );
};

export default DoordashDelivery;
