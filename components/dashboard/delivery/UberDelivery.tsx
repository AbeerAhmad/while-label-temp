import { Avatar, Divider, Link } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import React, { ReactNode, useEffect, useState } from "react";
import { IoCheckmarkCircleSharp } from "react-icons/io5";

import InfoBanner from "@/components/InfoBanner";
import Button from "@/components/v2/Button";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import PhoneNumberInput from "@/components/v2/PhoneNumberInput";
import Radio from "@/components/v2/Radio";
import RadioGroup from "@/components/v2/RadioGroup";
import Select from "@/components/v2/Select";
import Switch from "@/components/v2/Switch";
import { STORE_COUNTRIES, UBER_DIRECT_URL } from "@/config/constants";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useCreateUberOrganization from "@/hooks/mutations/uber/useUberMutation";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { DeliveryFeeType, User } from "@/types";
import { UberOnboardingType } from "@/types/Fees&Tips";
import {
  centsToDollarsWithoutSymbol,
  clearUndefinedAndNull,
  getFromLocalStorage,
} from "@/utils";
import { UberOnboardingSchema } from "@/validations/fees&Tips";

const initialDeliveryFeeData: DeliveryFeeType = {
  title: "",
  enabled_fee: false,
  fee: "",
  minimum_delivery_amount_in_cents: "",
  waiver: "",
  enabled_waiver: false,
  type: "uber",
};
const initialUberOnboardingValues: UberOnboardingType = {
  name: "",
  email: "",
  phone: "",
  subscriber_no: "",
  address: {
    street1: "",
    street2: "",
    country_iso2: "US",
    state: "",
    city: "",
    zipcode: "",
  },
};

const UberDelivery = () => {
  const [isActive, setIsActive] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const { data: store } = useGetActiveStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const toast = useToast();
  const { hasPermission } = usePermissions(user);
  const updateDeliveryFeePermission = hasPermission("fees&Tips:update");
  const confirmationController = useModal();
  const [initialDeliveryFees, setInitialDeliveryFees] =
    useState<DeliveryFeeType>(initialDeliveryFeeData);

  const createUberOrganization = useCreateUberOrganization();
  const updateStore = useUpdateStore();

  const handleUberOnboardingSubmit = (
    values: UberOnboardingType,
    { setSubmitting }: FormikHelpers<UberOnboardingType>,
  ) => {
    setIsLoading(true);
    createUberOrganization.mutate(values, {
      onSuccess: () => {
        toast.success("Uber integration successful");
        confirmationController.openModal();
        setIsActive(true);
      },
      onSettled: () => {
        setIsLoading(false);
        setSubmitting(false);
      },
    });
  };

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
        type: "uber",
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
    setIsActive(!!store?.delivery?.organization_id);
  }, []);

  return (
    <div className="bg-white">
      <div className="rounded-lg border border-pd-gray-225 bg-white md:rounded-xl">
        <div className="py-4">
          <div className="px-5 pb-5">
            {isActive && (
              <>
                <div className="flex w-full justify-end ">
                  <Link
                    href={`${UBER_DIRECT_URL}/${
                      store?.delivery.organization_id ?? ""
                    }`}
                    target="_blank"
                    className="cursor-pointer text-sm text-[#2C6ECB]"
                  >
                    See your uber account details
                  </Link>
                </div>
                <div className="py-4">
                  <InfoBanner
                    title="Per Diem integrates with Uber Eats for its delivery service."
                    message="Delivery fees ranges from $7 to $20 depending on distance and traffic conditions."
                    className="mx-5 mb-4 bg-[#EBF9FC] py-4 text-sm font-normal"
                    innerClass="px-4"
                    iconColor={"#2C6ECB"}
                    titleClass="font-normal"
                    filled={true}
                  />
                  <Divider className="mb-4" />
                  <Formik
                    initialValues={initialDeliveryFees}
                    validateOnChange
                    enableReinitialize
                    onSubmit={handleDeliveryFeeSubmit}
                  >
                    {({
                      values,
                      handleChange,
                      handleBlur,
                      touched,
                      setFieldValue,
                      errors,
                    }) => (
                      <Form>
                        <div className="px-5 pb-5">
                          <RadioGroup
                            value={String(values.enabled_fee)}
                            onValueChange={() => {
                              void setFieldValue(
                                "enabled_fee",
                                !values.enabled_fee,
                              );
                            }}
                          >
                            <div className="flex w-full flex-col gap-6 pb-2">
                              <div className="flex flex-col gap-4">
                                <Radio
                                  value={"false"}
                                  wrapperClass="mt-[0.1rem]"
                                  labelClass="font-normal"
                                  description="Collect the entire Uber delivery fee from your customers when they make an order."
                                >
                                  Charge customers the full Uber delivery fee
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
                                          label="Delivery fee title"
                                          placeholder="Delivery fee title"
                                          value={values.title}
                                          onChange={handleChange}
                                          onBlur={handleBlur}
                                          errorMessage={
                                            touched.title && errors.title
                                              ? errors.title
                                              : ""
                                          }
                                        />
                                        <p className="py-2 text-sm text-pd-gray-450">
                                          This is how the delivery fee will be
                                          displayed on the app. By default, it
                                          is designated as &quot;Delivery
                                          Fee&quot;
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
                                            values?.minimum_delivery_amount_in_cents,
                                          )}
                                          startContent="$"
                                          onChange={handleChange}
                                          onBlur={handleBlur}
                                          errorMessage={
                                            touched.minimum_delivery_amount_in_cents &&
                                            errors.minimum_delivery_amount_in_cents
                                              ? errors.minimum_delivery_amount_in_cents
                                              : ""
                                          }
                                        />
                                        <p className="py-2 text-sm text-pd-gray-450">
                                          To utilize the delivery service,
                                          customers must meet a minimum spending
                                          requirement of this amount. By default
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
                                            onValueChange={(value: boolean) => {
                                              void setFieldValue(
                                                "enabled_fee",
                                                value,
                                              );
                                            }}
                                          />
                                        </div>

                                        {values.enabled_waiver && (
                                          <div>
                                            <Input
                                              id="waiver"
                                              name="waiver"
                                              label="Waiver amount"
                                              placeholder="100"
                                              startContent="$"
                                              value={String(values.waiver)}
                                              onChange={handleChange}
                                              onBlur={handleBlur}
                                              errorMessage={
                                                touched.waiver && errors.waiver
                                                  ? errors.waiver
                                                  : ""
                                              }
                                            />
                                            <p className="py-1 text-sm text-pd-gray-450">
                                              The delivery fee will be exempted
                                              if the transaction amount exceeds
                                              $
                                              {values.waiver
                                                ? values.waiver
                                                : 0}
                                              .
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
                                  Charge customers a fixed delivery fee
                                  (ADVANCED)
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
                                          isDisabled={
                                            !updateDeliveryFeePermission
                                          }
                                          placeholder="Delivery fee title"
                                          value={values.title}
                                          onChange={handleChange}
                                          onBlur={handleBlur}
                                          errorMessage={
                                            touched.title && errors.title
                                              ? errors.title
                                              : ""
                                          }
                                        />
                                        <p className="py-2 text-sm text-pd-gray-450">
                                          This is how the delivery fee will be
                                          displayed on the app. By default, it
                                          is designated as &quot;Delivery
                                          Fee&quot;
                                        </p>
                                      </div>
                                      <div className="pb-1">
                                        <Input
                                          id="fee"
                                          name="fee"
                                          label="Delivery fee amount"
                                          placeholder="100"
                                          isDisabled={
                                            !updateDeliveryFeePermission
                                          }
                                          startContent="$"
                                          value={String(values.fee)}
                                          onChange={handleChange}
                                          onBlur={handleBlur}
                                          errorMessage={
                                            touched.fee && errors.fee
                                              ? errors.fee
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
                                          isDisabled={
                                            !updateDeliveryFeePermission
                                          }
                                          value={String(
                                            values.minimum_delivery_amount_in_cents,
                                          )}
                                          onChange={handleChange}
                                          onBlur={handleBlur}
                                          errorMessage={
                                            touched.minimum_delivery_amount_in_cents &&
                                            errors.minimum_delivery_amount_in_cents
                                              ? errors.minimum_delivery_amount_in_cents
                                              : ""
                                          }
                                        />
                                        <p className="py-2 text-sm text-pd-gray-450">
                                          To utilize the delivery service,
                                          customers must meet a minimum spending
                                          requirement of this amount. By default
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
                                            isDisabled={
                                              !updateDeliveryFeePermission
                                            }
                                            onValueChange={(value: boolean) => {
                                              void setFieldValue(
                                                "enabled_waiver",
                                                value,
                                              );
                                            }}
                                          />
                                        </div>
                                        {values.enabled_waiver && (
                                          <div>
                                            <Input
                                              id="waiver"
                                              name="waiver"
                                              label="Waiver amount"
                                              placeholder="100"
                                              isDisabled={
                                                !updateDeliveryFeePermission
                                              }
                                              startContent="$"
                                              value={String(values.waiver)}
                                              onChange={handleChange}
                                              onBlur={handleBlur}
                                              errorMessage={
                                                touched.waiver && errors.waiver
                                                  ? errors.waiver
                                                  : ""
                                              }
                                            />
                                            <p className="py-1 text-sm text-pd-gray-450">
                                              The delivery fee will be exempted
                                              if the transaction amount exceeds
                                              $
                                              {values.waiver
                                                ? values.waiver
                                                : 0}
                                              .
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
                              isDisabled={!updateDeliveryFeePermission}
                              type="submit"
                            >
                              Save
                            </Button>
                          </div>
                        </div>
                      </Form>
                    )}
                  </Formik>
                </div>
              </>
            )}
            {!isActive && (
              <Formik
                initialValues={initialUberOnboardingValues}
                validationSchema={UberOnboardingSchema}
                validateOnChange
                enableReinitialize
                onSubmit={handleUberOnboardingSubmit}
              >
                {({
                  values,
                  handleChange,
                  handleBlur,
                  touched,
                  errors,
                  handleSubmit,
                  setFieldValue,
                }) => (
                  <Form onSubmit={handleSubmit}>
                    <div className="">
                      <h1 className="text-base font-medium">
                        Delivery Integration
                      </h1>
                      <h2 className="text-sm text-pd-gray-450">
                        Enter your business details to get started with Uber.
                      </h2>
                    </div>
                    <div className="flex flex-col gap-4 pt-5">
                      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                        <Input
                          name="name"
                          label="Business name"
                          placeholder="PerDiem Inc"
                          value={values.name}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          errorMessage={
                            touched.name && errors.name ? errors.name : ""
                          }
                        />
                        <Input
                          name="email"
                          label="Email"
                          placeholder="example@tryperdiem.com"
                          value={values.email}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          errorMessage={
                            touched.email && errors.email ? errors.email : ""
                          }
                        />
                      </div>
                      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                        <PhoneNumberInput
                          label="Phone number"
                          value={values.phone}
                          onChange={(number: string) => {
                            void setFieldValue("phone", number);
                          }}
                          onlyCountries={STORE_COUNTRIES?.map(
                            (country) => country?.code,
                          )}
                          disabled={false}
                        />
                        <Input
                          name="subscriber_no"
                          label="Subscriber No"
                          placeholder="123456789"
                          value={values.subscriber_no}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          errorMessage={
                            touched.subscriber_no && errors.subscriber_no
                              ? errors.subscriber_no
                              : ""
                          }
                        />
                      </div>
                      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                        <Input
                          name="address.street1"
                          label="Street 1"
                          placeholder="123 Main st"
                          value={values.address.street1}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          errorMessage={
                            touched?.address?.street1 &&
                            errors?.address?.street1
                              ? errors?.address?.street1
                              : ""
                          }
                        />
                        <Input
                          name="address.street2"
                          label="Street 2"
                          placeholder="Apt 456"
                          value={values?.address?.street2}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          errorMessage={
                            touched?.address?.street2 &&
                            errors?.address?.street2
                              ? errors?.address?.street2
                              : ""
                          }
                        />
                      </div>
                      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                        <Select
                          placeholder="United States"
                          label="Country"
                          disallowEmptySelection
                          data={STORE_COUNTRIES.map((country) => ({
                            key: country.code,
                            label: country.name,
                            value: country.code,
                          }))}
                          startContent={
                            <Avatar
                              alt={values?.address?.country_iso2}
                              className="!size-6"
                              src={`https://flagcdn.com/${values?.address?.country_iso2.toLowerCase()}.svg`}
                            />
                          }
                          itemsStartContent={STORE_COUNTRIES.reduce(
                            (acc, country) => {
                              acc[country.code] = (
                                <Avatar
                                  alt={country.name}
                                  className="!size-6"
                                  src={`https://flagcdn.com/${country.code.toLowerCase()}.svg`}
                                />
                              );
                              return acc;
                            },
                            {} as { [key: string]: ReactNode },
                          )}
                          selectedKeys={[values?.address?.country_iso2]}
                          onChange={(e) => {
                            void setFieldValue(
                              "address.country_iso2",
                              e.target.value,
                            );
                          }}
                          name="country"
                          onBlur={handleBlur}
                          errorMessage={
                            touched?.address?.country_iso2 &&
                            errors?.address?.country_iso2
                              ? errors?.address?.country_iso2
                              : ""
                          }
                        />
                        <Input
                          name="address.state"
                          label="State"
                          placeholder="CA"
                          value={values?.address?.state}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          errorMessage={
                            touched?.address?.state && errors?.address?.state
                              ? errors?.address?.state
                              : ""
                          }
                        />
                      </div>
                      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                        <Input
                          name="address.city"
                          label="City"
                          placeholder="San Francisco"
                          value={values?.address?.city}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          errorMessage={
                            touched?.address?.city && errors?.address?.city
                              ? errors?.address?.city
                              : ""
                          }
                        />
                        <Input
                          name="address.zipcode"
                          label="Zipcode"
                          placeholder="94105"
                          value={values?.address?.zipcode}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          errorMessage={
                            touched?.address?.zipcode &&
                            errors?.address?.zipcode
                              ? errors?.address?.zipcode
                              : ""
                          }
                        />
                      </div>
                      <div></div>
                    </div>
                    <div className="flex w-full justify-end pt-4">
                      <Button
                        type="submit"
                        isLoading={isLoading}
                        isDisabled={isLoading || !updateDeliveryFeePermission}
                      >
                        Save
                      </Button>
                    </div>
                  </Form>
                )}
              </Formik>
            )}
          </div>
        </div>

        <Modal
          showOpenButton={false}
          showDivider={false}
          showSuccessButton={false}
          placement="top"
          isOpen={confirmationController.isOpen}
          onOpen={confirmationController.openModal}
          onClose={confirmationController.closeModal}
          onOpenChange={confirmationController.onOpenChange}
          size="2xl"
        >
          <div className="flex flex-col items-center justify-center gap-4">
            <IoCheckmarkCircleSharp color="#007F5F" size={45} />
            <div className="flex flex-col items-center gap-4 px-8">
              <div className="flex flex-col items-center justify-center gap-2">
                <h1 className="text-center text-xl font-medium">
                  Uber Onboarding Complete
                </h1>

                <p className="text-center text-sm">
                  An email has been sent to your registered Uber email address
                  with instructions on accessing your Uber dashboard and
                  completing the setup process.
                </p>
              </div>
              <Button
                onClick={() => {
                  confirmationController.closeModal();
                }}
              >
                Okay
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default UberDelivery;
