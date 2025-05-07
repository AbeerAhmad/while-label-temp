import { Divider } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import React, { FC, ReactElement, useEffect, useState } from "react";
import * as Yup from "yup";

import Button from "@/components/v2/Button";
import Input from "@/components/v2/Input";
import Switch from "@/components/v2/Switch";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { DeliveryFeeType, Store, User } from "@/types";
import {
  centsToDollarsWithoutSymbol,
  clearUndefinedAndNull,
  getFromLocalStorage,
  metersToMiles,
  milesToMeters,
} from "@/utils";
import { deliveryFeeSchema } from "@/validations/fees&Tips";

type TCustomDelivery = DeliveryFeeType & {
  max_distance: number;
  max_duration: number;
};

const initialDeliveryFeeData: TCustomDelivery = {
  title: "",
  enabled_fee: false,
  fee: "",
  minimum_delivery_amount_in_cents: "",
  waiver: "",
  enabled_waiver: false,
  type: "custom",
  max_distance: 20,
  max_duration: 30,
};

const customDeliveryFeeSchema = deliveryFeeSchema.shape({
  max_duration: Yup.number().min(0).label("Delivery time").required(),
  max_distance: Yup.number().min(0).label("Delivery distance").required(),
});

const CustomDelivery: FC = (): ReactElement => {
  const store = getFromLocalStorage<Store>(sessionConfig.store);
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const toast = useToast();
  const { hasPermission } = usePermissions(user);
  const updateDeliveryFeePermission = hasPermission("fees&Tips:update");
  const updateStore = useUpdateStore();

  const [initialDeliveryFees, setInitialDeliveryFees] =
    useState<TCustomDelivery>(initialDeliveryFeeData);

  const handleDeliveryFeeSubmit = (
    values: typeof initialDeliveryFees,
    helpers: FormikHelpers<typeof initialDeliveryFees>,
  ) => {
    const deliveryPayload = {
      enabled_fee: true,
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
          max_distance: milesToMeters(values?.max_distance),
          max_duration: values?.max_duration,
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
    const delivery = store?.delivery;

    if (delivery_fee) {
      setInitialDeliveryFees({
        max_distance: metersToMiles(delivery?.max_distance) ?? 20,
        max_duration: delivery?.max_duration ?? 30,
        type: "custom",
        title: delivery_fee?.title,
        enabled_fee: true,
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
          validationSchema={customDeliveryFeeSchema}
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
                <div className="px-5 pb-5">
                  <div>
                    <div className="flex justify-between">
                      <h1 className="text-base font-medium">Distance</h1>
                    </div>
                    <div className="flex items-center gap-2 py-2">
                      <Input
                        id="max_distance"
                        name="max_distance"
                        type="number"
                        min={0}
                        label="Delivery radius (miles)"
                        placeholder="3"
                        description="Set the maximum delivery range for each store location, based on the distance you're willing to cover."
                        isDisabled={!updateDeliveryFeePermission}
                        value={String(values?.max_distance ?? "20")}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        errorMessage={
                          touched?.max_distance && errors?.max_distance
                            ? errors?.max_distance
                            : ""
                        }
                      />
                      <Input
                        id="max_duration"
                        name="max_duration"
                        type="number"
                        min={0}
                        label="Delivery time (minutes)"
                        placeholder="30"
                        description="Set the maximum time allowed for deliveries to reach your customers."
                        isDisabled={!updateDeliveryFeePermission}
                        value={String(values?.max_duration ?? "20")}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        errorMessage={
                          touched?.max_duration && errors?.max_duration
                            ? errors?.max_duration
                            : ""
                        }
                      />
                    </div>
                  </div>
                  <div className="py-4">
                    <Divider />
                  </div>
                  <div className="flex justify-between">
                    <h1 className="text-base font-medium">Delivery fee</h1>
                  </div>
                  <div className="mt-5 flex flex-col gap-3 pb-4">
                    <div>
                      <Input
                        id="title"
                        name="title"
                        type="text"
                        label="Fee title"
                        placeholder="Fee title"
                        isDisabled={!updateDeliveryFeePermission}
                        value={values.title}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        errorMessage={
                          touched?.title && errors?.title ? errors?.title : ""
                        }
                      />
                      <p className="py-2 text-sm text-pd-gray-450">
                        This is how the delivery fee will be displayed on the
                        app. By default, it is designated as &quot;Delivery
                        Fee&quot;
                      </p>
                    </div>
                    <div className="pb-1">
                      <Input
                        id="feeDelivery"
                        name="fee"
                        label="Fee amount"
                        placeholder="100"
                        startContent="$"
                        isDisabled={!updateDeliveryFeePermission}
                        value={String(values.fee)}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        errorMessage={
                          touched?.fee && errors?.fee ? errors?.fee : ""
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
                        value={String(values.minimum_delivery_amount_in_cents)}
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
                        To utilize the delivery service, customers must meet a
                        minimum spending requirement of this amount. By default
                        it is $20.00.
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
                            await setFieldValue("enabled_waiver", value);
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
                            The delivery fee will be exempted if the transaction
                            amount exceeds ${values.waiver ? values.waiver : 0}.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-8 flex justify-end">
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

export default CustomDelivery;
