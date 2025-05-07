import { Divider, Image } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import NextImage from "next/image";
import React, { Fragment, FunctionComponent, useEffect, useState } from "react";
import { BsStar, BsStarFill } from "react-icons/bs";

import {
  BUFFER_PERIODS,
  DISCOUNT_TYPE,
  SUBSCRIPTION_FREQUENCIES,
} from "@/config/constants";
import sessionConfig from "@/config/session";
import {
  useCreateSubscriptionPlan,
  useUpdateSubscriptionPlan,
} from "@/hooks/mutations/subscriptionPlans/useSubscriptionPlansMutation";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import Sentry from "@/lib/sentry";
import { Location, User } from "@/types";
import {
  DiscountedRules,
  FreeRules,
  Item,
  Items,
  RulesType,
  SubscriptionPlan,
} from "@/types/SubscriptionPlan";
import { ModalHook } from "@/types/UseModal";
import { getErrorMessage, getFromLocalStorage } from "@/utils";
import { CreateSubscriptionPlanSchema } from "@/validations";

import AssignItems from "../dashboard/subscriptionPlans/assignItems";
import InfoBanner from "../InfoBanner";
import Accordion from "../v2/Accordion";
import Button from "../v2/Button";
import Checkbox from "../v2/Checkbox";
import InfoBannerV2 from "../v2/InfoBanner";
import Input from "../v2/Input";
import Modal from "../v2/Modal";
import Select from "../v2/Select";
import TextArea from "../v2/TextArea";
import AiButton from "../AiButton";
import AiModal from "../AiModal";

type CreateSubscriptionPlanProps = {
  close: () => void;
  callback: (args?: any) => void;
  controller: ModalHook<{
    subscription_plan?: SubscriptionPlan;
    isEditing: boolean;
  }>;
};

const CreateSubscriptionPlanForm: FunctionComponent<
  CreateSubscriptionPlanProps
> = ({ close, callback, controller }) => {
  const InitialData = {
    name: "",
    description: "",
    frequency: "WEEKLY",
    price: "",
    freeRule: {
      bufferPeriodInMinutes: BUFFER_PERIODS["2 hr"] as string | number,
      maxItemsPerBufferPeriod: 1,
      maxItemsPerDay: 0,
      maxItemsPerWeek: 0,
      discountedModifiers: false,
    },
    discountedRule: {
      maxItemsPerCheckout: 1,
      maxItemsPerDay: 0,
      discountedModifiers: false,
    },
    pauseCycles: "1" as number | string,
    allowPause: false,
    availableAtAllLocations: true,
    availableAtLocationIds: [""],
    imageProductId: "",
    freeTrial: {
      enabled: false,
      periods: 1,
    },
  };

  const discountTypeSymbols: { [key: string]: string } = {
    percentage: "%",
    fixed: "$",
  };

  const [initialValues, setValues] = useState(InitialData);
  const [showLimitDay, setShowLimitDay] = useState(false);
  const [showLimitDayDiscountedItems, setShowLimitDayDiscountedItems] =
    useState(false);

  const [showLimitWeek, setShowLimitWeek] = useState(false);
  const aiGeneratorModalController = useModal();
  const toast = useToast();
  const { data: store } = useGetActiveStore();

  const user = getFromLocalStorage<User>(sessionConfig.user);

  const assignFreeItemsController = useModal();
  const assignDiscountedItemsController = useModal();

  const [assignedFreeItems, setAssignedFreeItems] = useState<Items>([]);
  const [assignedDiscountedItems, setAssignedDiscountedItems] = useState<Items>(
    [],
  );

  const [saveFreeSelectedItems, setSaveFreeSelectedItems] = useState(false);
  const [saveDiscountedSelectedItems, setSaveDiscountedSelectedItems] =
    useState(false);

  const [itemsLoading, setItemsLoading] = useState(false);
  const updateSubscriptionPlan = useUpdateSubscriptionPlan();
  const createSubscriptionPlan = useCreateSubscriptionPlan();

  const isEditing = controller.modalData?.isEditing;
  const [locations, setLocations] = useState<Location[]>([]);

  const { hasPermission, canUserMutate } = usePermissions(user);

  const createSubscriptionPlansPermissions = hasPermission(
    "subscriptionPlans:create",
  );
  const updateSubscriptionPlansPermissions = hasPermission(
    "subscriptionPlans:update",
  );

  const isDisabled = isEditing
    ? !updateSubscriptionPlansPermissions
    : !createSubscriptionPlansPermissions;

  const submit = async (
    values: typeof initialValues,
    helpers: FormikHelpers<typeof initialValues>,
  ) => {
    if (isDisabled) {
      toast.error(
        `Insufficient permission to ${
          isEditing ? "update" : "create"
        } subscription plans`,
      );
      return;
    }

    if (
      !canUserMutate(
        values.availableAtLocationIds ?? [],
        values.availableAtAllLocations,
      )
    ) {
      return toast.error("Insufficient location permission scope ");
    }

    if ([...assignedFreeItems, ...assignedDiscountedItems].length < 1) {
      return toast.error("Please assign at least 1 item to the items option.");
    }
    try {
      let freeRule;
      if (assignedFreeItems.length >= 1) {
        freeRule = {
          type: "free",
          items: assignedFreeItems.map((item) => ({
            product_id: item.product_id,
            external_product_id: item.external_product_id,
          })),
          buffer_period_in_minutes: values.freeRule?.bufferPeriodInMinutes,
          max_items_per_buffer_period: values.freeRule?.maxItemsPerBufferPeriod,
          max_items_per_day: showLimitDay
            ? values.freeRule?.maxItemsPerDay || 0
            : 0,
          max_items_per_week: showLimitWeek
            ? values.freeRule?.maxItemsPerWeek || 0
            : 0,
          discounted_modifiers: values.freeRule.discountedModifiers || false,
        };
      }
      let discountedRule;
      if (assignedDiscountedItems.length >= 1) {
        discountedRule = {
          type: "discounted",
          items: assignedDiscountedItems.map((item) => ({
            product_id: item.product_id,
            external_product_id: item.external_product_id,
            discount: {
              ...item.discount,
              amount:
                item?.discount?.type === DISCOUNT_TYPE.FIXED
                  ? +item.discount.amount * 100
                  : item?.discount?.amount,
            },
          })),
          max_items_per_checkout: values.discountedRule?.maxItemsPerCheckout,
          max_items_per_day: showLimitDayDiscountedItems
            ? values.discountedRule?.maxItemsPerDay || 0
            : 0,
          discounted_modifiers:
            values.discountedRule.discountedModifiers || false,
        };
      }
      const rules = [];
      if (freeRule) {
        rules.push(freeRule);
      }
      if (discountedRule) {
        rules.push(discountedRule);
      }
      const payload = {
        name: values.name,
        description: values.description.length ? values.description : null,
        ...(!isEditing && {
          phases: [
            {
              cadence: values.frequency,
              amount_in_cents: +values.price * 100,
            },
          ],
        }),
        rules: rules,
        available_at_all_locations: values.availableAtAllLocations,
        ...(!values.availableAtAllLocations && {
          available_at_location_ids: values.availableAtLocationIds,
        }),
        ...(values?.imageProductId && {
          image_product_id: values?.imageProductId,
        }),
        ...(!isEditing && { free_trial: values.freeTrial }),
      };

      if (isEditing) {
        await updateSubscriptionPlan.mutateAsync({
          subscription_plan_id: controller.modalData?.subscription_plan
            ?.subscription_plan_id as string,
          ...payload,
        });
        close();
      } else {
        await createSubscriptionPlan.mutateAsync(payload);
        close();
      }
      callback(isEditing);
    } catch (err) {
      Sentry.captureException(err);
      toast.error(getErrorMessage(err));
    } finally {
      helpers.setSubmitting(false);
    }
  };

  const isFreeRule = (rule: RulesType): rule is FreeRules => {
    return rule.type === "free";
  };
  const isDiscountedRule = (rule: RulesType): rule is DiscountedRules =>
    rule.type === "discounted";

  const setLocationOnCreate = () => {
    if (locations && !isEditing) {
      if (initialValues.availableAtAllLocations) {
        setValues({
          ...initialValues,
          availableAtLocationIds: locations.map((l) => l.location_id),
        });
      }
    }
  };

  const mountEditSubscription = () => {
    if (controller.modalData?.subscription_plan && isEditing) {
      const { subscription_plan } = controller.modalData;
      const { data } = subscription_plan;
      const phaseIndex =
        data.subscriptionPlanVariations[0].subscriptionPlanVariationData.phases
          .length > 1
          ? 1
          : 0;
      const freeRule = subscription_plan.rules.find(isFreeRule);
      const discountedRule = subscription_plan.rules.find(isDiscountedRule);
      setValues({
        name: String(data?.name),
        description: subscription_plan.description ?? "",
        frequency:
          data?.subscriptionPlanVariations[0].subscriptionPlanVariationData
            .phases[0].cadence,
        freeRule: {
          bufferPeriodInMinutes: Number(
            freeRule?.buffer_period_in_minutes ?? 120,
          ),
          maxItemsPerBufferPeriod: Number(
            freeRule?.max_items_per_buffer_period ?? 1,
          ),
          maxItemsPerDay: Number(freeRule?.max_items_per_day ?? 0),
          maxItemsPerWeek: Number(freeRule?.max_items_per_week ?? 0),
          discountedModifiers: freeRule?.discounted_modifiers ?? false,
        },
        discountedRule: {
          maxItemsPerCheckout: discountedRule?.max_items_per_checkout ?? 1,
          maxItemsPerDay: discountedRule?.max_items_per_day ?? 0,
          discountedModifiers: discountedRule?.discounted_modifiers ?? false,
        },
        pauseCycles: data?.subscriptionPlanVariations[0]
          .subscriptionPlanVariationData.configuration
          ?.buyer_allow_indefinite_pausing
          ? ""
          : (data?.subscriptionPlanVariations[0].subscriptionPlanVariationData
              .configuration?.buyer_max_cycles_to_skip ?? ""),
        price: (
          data?.subscriptionPlanVariations[0].subscriptionPlanVariationData
            .phases[phaseIndex].pricing.priceMoney.amount / 100
        ).toString(),
        allowPause:
          !data?.subscriptionPlanVariations[0].subscriptionPlanVariationData
            .configuration?.buyer_allow_indefinite_pausing,
        availableAtAllLocations: subscription_plan?.available_at_all_locations,
        availableAtLocationIds: subscription_plan?.available_at_all_locations
          ? locations.map((l) => l.location_id)
          : subscription_plan?.available_at_location_ids,
        imageProductId: subscription_plan?.image_product_id,
        freeTrial: {
          enabled:
            (subscription_plan?.data?.subscriptionPlanVariations[0]
              ?.subscriptionPlanVariationData?.phases[0]?.pricing
              ?.discountIds &&
              subscription_plan?.data?.subscriptionPlanVariations[0]
                ?.subscriptionPlanVariationData?.phases[0]?.pricing?.discountIds
                ?.length > 0) ??
            false,
          periods:
            subscription_plan.data.subscriptionPlanVariations[0]
              ?.subscriptionPlanVariationData?.phases[0]?.periods ?? 1,
        },
      });
      setAssignedFreeItems(
        freeRule?.items.map((item) => {
          const product = subscription_plan?.products?.find(
            (product) => product.product_id === item.product_id,
          );
          return {
            product_id: item.product_id,
            external_product_id: item.external_product_id,
            discount: {
              type: DISCOUNT_TYPE.PERCENTAGE,
              amount: 100,
            },
            name: product?.name,
            image: product?.image_url ?? "",
          };
        }) ?? [],
      );

      setAssignedDiscountedItems(
        discountedRule?.items.map((item) => {
          const product = subscription_plan?.products?.find(
            (product) => product.product_id === item.product_id,
          );
          return {
            product_id: item.product_id,
            external_product_id: item.external_product_id,
            discount: {
              type: String(item?.discount?.type),
              amount:
                item?.discount?.type === DISCOUNT_TYPE.FIXED
                  ? +item.discount.amount / 100
                  : Number(item?.discount?.amount),
            },
            name: product?.name,
            image: product?.image_url ?? "",
          };
        }) ?? [],
      );

      if (freeRule?.max_items_per_day) {
        setShowLimitDay(true);
      }
      if (freeRule?.max_items_per_week) {
        setShowLimitWeek(true);
      }
      if (discountedRule?.max_items_per_day) {
        setShowLimitDayDiscountedItems(true);
      }
    } else {
      setAssignedFreeItems([]);
      setAssignedDiscountedItems([]);
    }
  };

  useEffect(() => {
    setLocationOnCreate();
    mountEditSubscription();
  }, [controller.modalData, locations]);

  const getLocations = async () => {
    if (store) {
      const { data } = await serverApi.get(
        `/stores/${store.store_id}/locations`,
      );

      if (data?.locations) {
        setLocations(data.locations as Location[]);
      }
    }
  };

  useEffect(() => {
    if (store) {
      void getLocations();
    }
  }, [store]);

  const getDiscountValue = (item: Item) => {
    if (item?.discount?.type === DISCOUNT_TYPE.PERCENTAGE) {
      return `${item?.discount?.amount}${
        discountTypeSymbols[item?.discount?.type]
      }`;
    }
    return `${discountTypeSymbols[String(item?.discount?.type)]}${Number(
      item?.discount?.amount,
    )}`;
  };

  const getBufferPeriodLabel = (bufferPeriodInMinutes: string | number) => {
    return (
      Object.entries(BUFFER_PERIODS).find(
        ([, value]) => +bufferPeriodInMinutes === value,
      )?.[0] ?? ""
    );
  };

  return (
    <Fragment>
      <Formik
        onSubmit={submit}
        initialValues={initialValues}
        validateOnChange={true}
        validationSchema={CreateSubscriptionPlanSchema}
        enableReinitialize
      >
        {({
          isSubmitting,
          values,
          touched,
          errors,
          handleSubmit,
          handleChange,
          handleBlur,
          setFieldValue,
        }) => {
          return (
            <Modal
              onOpen={controller.openModal}
              isOpen={controller.isOpen}
              onOpenChange={controller.onOpenChange}
              onClose={controller.closeModal}
              scrollBehavior="inside"
              size="4xl"
              title={
                isEditing
                  ? "Edit subscription plan"
                  : "Create subscription plan"
              }
              baseClass="overflow-y-auto"
              isDismissable={false}
              successDataCy="create_subscription_plan_success_button"
              showOpenButton={false}
              successButtonLoader={isSubmitting}
              handleSubmit={handleSubmit}
            >
              <Form>
                <div className="flex w-full flex-col gap-3">
                  <div className=" pb-2 pt-6 flex flex-col items-center gap-4 md:flex-row">
                    <Input
                      type="text"
                      name="name"
                      id="name"
                      label="Name"
                      dataCyKey="subscription_plan_name"
                      placeholder="Enter plan name"
                      isDisabled={isDisabled}
                      value={values.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      errorMessage={
                        touched.name && errors.name ? errors.name : ""
                      }
                      endContent={
                        <AiButton
                          onClick={() =>
                            aiGeneratorModalController.openModal("name")
                          }
                          className="max-w-fit p-0 min-w-12 min-h-4 h-8"
                        />
                      }
                    />
                  </div>
                  <div className=" pt-4 relative w-full">
                    <TextArea
                      type="text"
                      name="description"
                      id="description"
                      label="Description"
                      dataCyKey="subscription_plan_description"
                      placeholder="Enter description"
                      isDisabled={isDisabled}
                      value={values.description}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      errorMessage={
                        touched.description && errors.description
                          ? errors.description
                          : ""
                      }
                    />
                    <AiButton
                      title="Generate"
                      onClick={() =>
                        aiGeneratorModalController.openModal("description")
                      }
                      className="ml-3 mb-3 p-2 absolute top-36"
                    />
                  </div>
                  <div className="py-2">
                    <h1 className="pb-2 font-medium">Images</h1>
                    <div className="flex w-full flex-wrap items-center gap-2">
                      {assignedFreeItems.length === 0 &&
                      assignedDiscountedItems.length === 0 ? (
                        <InfoBannerV2
                          filled
                          baseClass="w-full"
                          message="To select an image, you need to add at least one free/discounted item below"
                        />
                      ) : (
                        Array.from(
                          new Set(
                            [
                              ...assignedFreeItems,
                              ...assignedDiscountedItems,
                            ].map((item) => item.product_id),
                          ),
                        )
                          .map((productId) =>
                            [
                              ...assignedFreeItems,
                              ...assignedDiscountedItems,
                            ].find((item) => item.product_id === productId),
                          )
                          .map((item, index) =>
                            item?.image ? (
                              <div
                                key={`${item?.product_id}-${index}`}
                                className="flex h-full w-28 flex-col items-center gap-2 rounded-[21.73px] bg-cover bg-no-repeat"
                              >
                                <Image
                                  key={item.product_id}
                                  style={{ height: "6rem" }}
                                  width={100}
                                  height={60}
                                  as={NextImage}
                                  isZoomed
                                  src={item.image}
                                  alt={`product-image-${item.product_id}`}
                                />
                                <div
                                  className={`flex size-[2.50rem] items-center justify-center rounded-md border border-[#D2D5D8] bg-[#FAFBFB] py-2  hover:cursor-pointer`}
                                >
                                  <Button
                                    variant="light"
                                    color="default"
                                    isIconOnly
                                    onClick={() => {
                                      void setFieldValue(
                                        "imageProductId",
                                        item.product_id,
                                      );
                                    }}
                                  >
                                    {values?.imageProductId ===
                                    item.product_id ? (
                                      <BsStarFill color="#F87A0D" />
                                    ) : (
                                      <BsStar />
                                    )}
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              ""
                            ),
                          )
                      )}
                    </div>
                  </div>
                  {!isEditing && (
                    <div className="flex w-full flex-col items-start gap-4 md:flex-row">
                      <Select
                        label="Frequency"
                        data={Object.entries(SUBSCRIPTION_FREQUENCIES).map(
                          ([key, value]) => ({
                            label: value,
                            value: value,
                            key: key,
                          }),
                        )}
                        disabled={isDisabled}
                        value={
                          Object.entries(SUBSCRIPTION_FREQUENCIES).find(
                            ([k]) => values.frequency === k,
                          )?.[1]
                        }
                        onChange={(event) =>
                          setFieldValue("frequency", event.target.value)
                        }
                        disallowEmptySelection
                        labelClass="bottom-1"
                        data-cy="select_subscription_plan_frequency"
                        placeholder="Select frequency"
                        defaultSelectedKeys={[values.frequency]}
                        errorMessage={
                          touched.frequency && errors.frequency
                            ? errors.frequency
                            : null
                        }
                      />
                      <Input
                        type="number"
                        name="price"
                        id="price"
                        label="Price"
                        placeholder="0.00"
                        startContent="$"
                        disabled={isDisabled}
                        value={values.price}
                        dataCyKey="subscription_plan_price"
                        onChange={handleChange}
                        onBlur={handleBlur}
                        errorMessage={
                          touched.price && errors.price ? errors.price : ""
                        }
                      />
                    </div>
                  )}

                  {!isEditing && (
                    <div className="mt-[10px]">
                      <div className="mb-1 flex items-center gap-1">
                        <Checkbox
                          isSelected={!!values.freeTrial.enabled}
                          onClick={async () => {
                            await setFieldValue("freeTrial", {
                              enabled: !values.freeTrial.enabled,
                              periods: values.freeTrial.periods,
                            });
                          }}
                        />
                        <span>Give free trial for up to</span>
                        <Input
                          name="freeTrial.periods"
                          id="freeTrial.periods"
                          type="number"
                          className="w-[107px]"
                          disabled={!values.freeTrial.enabled}
                          value={String(values.freeTrial.periods)}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        <span>billing cycles</span>
                      </div>
                      {touched.freeTrial?.periods &&
                        errors.freeTrial?.periods && (
                          <InfoBannerV2
                            bannerVariant="error"
                            iconColor="#D72C0D"
                            iconVariant="diamondInfo"
                            message={errors.freeTrial?.periods}
                          />
                        )}
                    </div>
                  )}

                  <Accordion
                    textValue="Item options"
                    variant="light"
                    contentClass="px-0"
                    headingClass="px-0"
                    titleClass=""
                    className="!border-none !px-0"
                    title={
                      <div className="">
                        <p className="text-lg font-medium">Item options</p>
                        <p className="text-sm text-[#202223]">
                          Choose products from your catalog that will apply
                          these plan settings when selected for subscription
                          purchase.
                        </p>
                      </div>
                    }
                  >
                    <div className="flex w-full flex-col gap-6">
                      <div className="flex w-full flex-col gap-4 rounded-md border border-pd-gray-300 p-4">
                        <div className="flex flex-col justify-end">
                          <h1 className="font-medium">Free items</h1>
                          <p className="text-sm text-[#6D7175]">
                            Customers will be able to get items for free
                          </p>
                        </div>

                        <div className="flex flex-col gap-3 ">
                          <div>
                            <h1 className="font-medium">Apply a buffer</h1>
                            <p className="text-sm text-pd-gray-550">
                              This is the interval during which a customer needs
                              to wait before they can make a subsequent order
                              following a previous one.
                            </p>

                            <Select
                              label="Interval"
                              data={Object.entries(BUFFER_PERIODS).map(
                                ([key, value]) => ({
                                  label: key,
                                  value: key,
                                  key: String(value),
                                }),
                              )}
                              placeholder="Select interval"
                              selectedKeys={[
                                String(
                                  values?.freeRule?.bufferPeriodInMinutes ??
                                    "120",
                                ),
                              ]}
                              labelClass="bottom-1"
                              disallowEmptySelection
                              disabled={isDisabled}
                              value={getBufferPeriodLabel(
                                values?.freeRule?.bufferPeriodInMinutes,
                              )}
                              onChange={(e) =>
                                setFieldValue(
                                  "freeRule.bufferPeriodInMinutes",
                                  e.target.value,
                                )
                              }
                              data-cy={
                                "select_subscription_plan_free_rule_buffer_period"
                              }
                              errorMessage={
                                touched.freeRule?.bufferPeriodInMinutes &&
                                errors.freeRule?.bufferPeriodInMinutes
                                  ? errors.freeRule?.bufferPeriodInMinutes
                                  : null
                              }
                            />
                          </div>

                          <div>
                            <Input
                              type="number"
                              name="freeRule.maxItemsPerBufferPeriod"
                              id="freeRule.maxItemsPerBufferPeriod"
                              label={`Quantity limit every ${getBufferPeriodLabel(
                                values?.freeRule?.bufferPeriodInMinutes,
                              )}`}
                              placeholder="1"
                              value={String(
                                values.freeRule.maxItemsPerBufferPeriod,
                              )}
                              disabled={isDisabled}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              errorMessage={
                                touched?.freeRule?.maxItemsPerBufferPeriod &&
                                errors?.freeRule?.maxItemsPerBufferPeriod
                                  ? errors?.freeRule?.maxItemsPerBufferPeriod
                                  : null
                              }
                              dataCyKey="subscription_plan_free_rule_max_items_per_buffer_period"
                              description={`Customers can get up to ${
                                values.freeRule.maxItemsPerBufferPeriod
                              } free item every ${getBufferPeriodLabel(
                                values?.freeRule?.bufferPeriodInMinutes,
                              )}.`}
                            />
                          </div>
                          <Checkbox
                            isSelected={showLimitDay}
                            data-cy="subscription_plan_free_rule_limit_day_checkbox"
                            onValueChange={(value) => setShowLimitDay(value)}
                          >
                            <h4 className="text-sm font-medium">
                              Limit quantity per day
                            </h4>
                          </Checkbox>
                          {showLimitDay && (
                            <>
                              <div className="pl-6">
                                <Input
                                  type="number"
                                  name="freeRule.maxItemsPerDay"
                                  id="freeRule.maxItemsPerDay"
                                  value={String(values.freeRule.maxItemsPerDay)}
                                  label="Quantity limit per day"
                                  placeholder="1"
                                  disabled={isDisabled}
                                  onChange={handleChange}
                                  onBlur={handleBlur}
                                  dataCyKey="subscription_plan_free_rule_limit_day"
                                  errorMessage={
                                    touched?.freeRule?.maxItemsPerDay &&
                                    errors?.freeRule?.maxItemsPerDay
                                      ? errors?.freeRule?.maxItemsPerDay
                                      : null
                                  }
                                  description={`Customers can get up to ${
                                    values.freeRule.maxItemsPerDay === 0
                                      ? "unlimited"
                                      : values.freeRule.maxItemsPerDay
                                  } free items daily with respect to the buffer time.`}
                                />
                              </div>
                              <Divider />
                            </>
                          )}
                          <Checkbox
                            isSelected={showLimitWeek}
                            data-cy="subscription_plan_free_rule_limit_week_checkbox"
                            onValueChange={(value) => setShowLimitWeek(value)}
                          >
                            <h4 className="text-sm font-medium">
                              Limit quantity per week
                            </h4>
                          </Checkbox>
                          {showLimitWeek && (
                            <div className="pl-6">
                              <Input
                                type="number"
                                name="freeRule.maxItemsPerWeek"
                                id="freeRule.maxItemsPerWeek"
                                value={String(values.freeRule.maxItemsPerWeek)}
                                label="Quantity limit per week"
                                placeholder="1"
                                dataCyKey="subscription_plan_free_rule_limit_week"
                                disabled={isDisabled}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                errorMessage={
                                  touched?.freeRule?.maxItemsPerWeek &&
                                  errors?.freeRule?.maxItemsPerWeek
                                    ? errors?.freeRule?.maxItemsPerWeek
                                    : null
                                }
                                description={`Customers can get up to ${
                                  values.freeRule.maxItemsPerWeek === 0
                                    ? "unlimited"
                                    : values.freeRule.maxItemsPerWeek
                                } free items weekly with respect to the buffer time.`}
                              />
                            </div>
                          )}
                          <Checkbox
                            isSelected={values.freeRule.discountedModifiers}
                            data-cy="subscription_plan_free_rule_discounted_modifiers_checkbox"
                            onValueChange={(value) =>
                              setFieldValue(
                                "freeRule.discountedModifiers",
                                value,
                              )
                            }
                          >
                            <h4 className="text-sm font-medium">
                              Apply discount on modifiers
                            </h4>
                          </Checkbox>
                          <Divider />

                          {assignedFreeItems.length > 0 && (
                            <div>
                              <p className="text-sm font-medium">
                                {assignedFreeItems.length} item
                                {assignedFreeItems.length > 1 ? "s" : ""}
                              </p>
                              {assignedFreeItems.every((item) => item.name) && (
                                <p className="text-sm text-pd-gray-550">
                                  {assignedFreeItems
                                    .map(
                                      (item) =>
                                        `${String(item?.name)} (100% off)`,
                                    )
                                    .filter(Boolean)
                                    .join(", ")}
                                </p>
                              )}
                            </div>
                          )}
                          <div>
                            <Button
                              isDisabled={isDisabled}
                              data-cy="subscription_plan_free_rule_assign_items_button"
                              onClick={assignFreeItemsController.openModal}
                            >
                              Assign items
                            </Button>
                          </div>
                        </div>
                      </div>
                      <div className="flex w-full flex-col gap-4 rounded-md border border-pd-gray-300 p-4">
                        <div className="flex flex-col justify-end">
                          <h1 className="font-medium">Discounted items</h1>
                          <p className="text-sm text-[#6D7175]">
                            Customers will be able to get items at a discounted
                            price
                          </p>
                        </div>
                        <div className="flex flex-col gap-3">
                          {assignedDiscountedItems.length > 0 && (
                            <div>
                              <p className="text-sm font-medium">
                                {assignedDiscountedItems.length} item
                                {assignedDiscountedItems.length > 1 ? "s" : ""}
                              </p>
                              {assignedDiscountedItems.every(
                                (item) => item.name,
                              ) && (
                                <p className="text-sm text-pd-gray-550">
                                  {assignedDiscountedItems
                                    .map(
                                      (item) =>
                                        `${String(
                                          item?.name,
                                        )} (${getDiscountValue(item)} off)`,
                                    )
                                    .filter(Boolean)
                                    .join(", ")}
                                </p>
                              )}
                            </div>
                          )}
                          <div className="flex flex-col gap-3">
                            <Divider />
                            <h1 className="font-medium">Apply discount to</h1>
                            <div>
                              <Input
                                type="number"
                                name="discountedRule.maxItemsPerCheckout"
                                id="discountedRule.maxItemsPerCheckout"
                                label={`Item quantity`}
                                placeholder="Item quantity"
                                dataCyKey="subscription_plan_discounted_rule_max_items_per_checkout_input"
                                min={1}
                                value={String(
                                  values.discountedRule.maxItemsPerCheckout,
                                )}
                                disabled={isDisabled}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                errorMessage={
                                  touched?.discountedRule
                                    ?.maxItemsPerCheckout &&
                                  errors?.discountedRule?.maxItemsPerCheckout
                                    ? errors?.discountedRule
                                        ?.maxItemsPerCheckout
                                    : null
                                }
                                description={`Discount will be applied to a ${
                                  values.discountedRule.maxItemsPerCheckout
                                } item${
                                  values.discountedRule.maxItemsPerCheckout > 1
                                    ? "s"
                                    : ""
                                } when the quantity in the cart exceeds ${
                                  values.discountedRule.maxItemsPerCheckout
                                }.`}
                              />
                            </div>
                            <Divider />
                            <Checkbox
                              data-cy="subscription_plan_discounted_rule_max_items_per_day_checkbox"
                              isSelected={showLimitDayDiscountedItems}
                              onValueChange={(value) =>
                                setShowLimitDayDiscountedItems(value)
                              }
                            >
                              <h4 className="text-sm font-medium">
                                Limit quantity per day
                              </h4>
                            </Checkbox>
                            {showLimitDayDiscountedItems && (
                              <>
                                <div className="pl-6">
                                  <Input
                                    type="number"
                                    name="discountedRule.maxItemsPerDay"
                                    id="discountedRule.maxItemsPerDay"
                                    value={String(
                                      values.discountedRule.maxItemsPerDay,
                                    )}
                                    min={0}
                                    dataCyKey="subscription_plan_discounted_rule_max_items_per_day_input"
                                    label="Quantity limit per day"
                                    placeholder="1"
                                    disabled={isDisabled}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    errorMessage={
                                      touched?.discountedRule?.maxItemsPerDay &&
                                      errors?.discountedRule?.maxItemsPerDay
                                        ? errors?.discountedRule?.maxItemsPerDay
                                        : null
                                    }
                                    description={`Customers can get up to ${
                                      values.discountedRule.maxItemsPerDay === 0
                                        ? "unlimited"
                                        : values.discountedRule.maxItemsPerDay
                                    } discounted items daily.`}
                                  />
                                </div>
                                <Divider />
                              </>
                            )}
                            <Checkbox
                              isSelected={
                                values.discountedRule.discountedModifiers
                              }
                              data-cy="subscription_plan_discounted_rule_discounted_modifiers_checkbox"
                              onValueChange={(value) =>
                                setFieldValue(
                                  "discountedRule.discountedModifiers",
                                  value,
                                )
                              }
                            >
                              <h4 className="text-sm font-medium">
                                Apply discount on modifiers
                              </h4>
                            </Checkbox>
                            <Divider />
                            <div>
                              <Button
                                isDisabled={isDisabled}
                                data-cy="subscription_plan_discounted_rule_assign_items_button"
                                onClick={
                                  assignDiscountedItemsController.openModal
                                }
                              >
                                Assign items
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Accordion>

                  <Divider />

                  <Accordion
                    textValue="Location availability"
                    variant="light"
                    contentClass="px-1"
                    headingClass="px-0"
                    titleClass=""
                    className="!border-none !px-0"
                    title={
                      <div className="">
                        <p className="text-lg font-medium">
                          Location availability
                        </p>
                        <p className="text-sm text-[#202223]">
                          Select the locations where this subscription plan will
                          be accessible.
                        </p>
                        <InfoBannerV2
                          filled
                          baseClass="w-full mt-2"
                          message="Ensure that all chosen items are available at the specified locations."
                        />
                      </div>
                    }
                  >
                    <div className="flex flex-col gap-2">
                      {touched.availableAtLocationIds &&
                      errors.availableAtLocationIds ? (
                        <InfoBanner
                          innerClass="items-center"
                          className="text-[#D72C0D]"
                          message={"Location is required"}
                          iconColor="#D72C0D"
                          filled
                        />
                      ) : null}
                      <Checkbox
                        isSelected={values.availableAtAllLocations}
                        onValueChange={async (value) => {
                          if (value) {
                            await setFieldValue(
                              "availableAtAllLocations",
                              true,
                            );
                            await setFieldValue(
                              "availableAtLocationIds",
                              locations.map((value) => value.location_id),
                            );
                          }
                          if (!value) {
                            await setFieldValue(
                              "availableAtAllLocations",
                              false,
                            );
                            await setFieldValue("availableAtLocationIds", []);
                          }
                        }}
                        id="restrictAllLocations"
                        isDisabled={isDisabled}
                      >
                        All locations
                      </Checkbox>
                      {locations.map((location: Location) => {
                        return (
                          <Checkbox
                            isSelected={values?.availableAtLocationIds?.includes(
                              location.location_id,
                            )}
                            onValueChange={async (checked) => {
                              if (checked) {
                                await setFieldValue("availableAtLocationIds", [
                                  ...values.availableAtLocationIds,
                                  location.location_id,
                                ]);
                                if (
                                  [
                                    ...values.availableAtLocationIds,
                                    location.location_id,
                                  ].length === locations.length
                                ) {
                                  await setFieldValue(
                                    "availableAtAllLocations",
                                    true,
                                  );
                                }
                              } else {
                                await setFieldValue(
                                  "availableAtLocationIds",
                                  values.availableAtLocationIds.filter(
                                    (id) => id !== location.location_id,
                                  ),
                                );
                                if (values.availableAtAllLocations) {
                                  await setFieldValue(
                                    "availableAtAllLocations",
                                    false,
                                  );
                                }
                              }
                            }}
                            isDisabled={isDisabled}
                            key={location.name}
                          >
                            {location.name}
                          </Checkbox>
                        );
                      })}
                    </div>
                  </Accordion>
                  {aiGeneratorModalController.isOpen && (
                    <AiModal
                      controller={aiGeneratorModalController}
                      onPromptChange={(generatedText: string) => {
                        if (aiGeneratorModalController.modalData) {
                          setFieldValue(
                            `${aiGeneratorModalController.modalData}`,
                            generatedText,
                          );
                        }
                      }}
                    />
                  )}
                </div>
              </Form>

              <Modal
                onOpen={assignFreeItemsController.openModal}
                isOpen={assignFreeItemsController.isOpen}
                onOpenChange={assignFreeItemsController.onOpenChange}
                onClose={assignFreeItemsController.closeModal}
                scrollBehavior="inside"
                baseClass={
                  "max-w-full sm:m-0 overflow-y-auto  min-h-[88dvh] m-0"
                }
                bodyClass="sm:px-6 px-0"
                size="5xl"
                placement="bottom"
                successDataCy="subscription_plan_assign_free_items_success_button"
                showOpenButton={false}
                showFooterDivider
                isDisabled={itemsLoading}
                title="Assign free items"
                handleSubmit={() => setSaveFreeSelectedItems(true)}
                successButtonLabel="Done"
              >
                <AssignItems
                  store={store}
                  freeRule
                  items={assignedFreeItems}
                  setAssignedItems={setAssignedFreeItems}
                  triggerSaveSelectedItems={saveFreeSelectedItems}
                  setTriggerSaveSelectedItems={setSaveFreeSelectedItems}
                  setParentLoading={setItemsLoading}
                  modalController={assignFreeItemsController}
                />
              </Modal>

              <Modal
                onOpen={assignDiscountedItemsController.openModal}
                isOpen={assignDiscountedItemsController.isOpen}
                onOpenChange={assignDiscountedItemsController.onOpenChange}
                onClose={assignDiscountedItemsController.closeModal}
                scrollBehavior="inside"
                showFooterDivider
                size="5xl"
                placement="bottom"
                bodyClass="sm:px-6 px-0"
                baseClass={
                  "max-w-full sm:m-0 overflow-y-auto  min-h-[88dvh] m-0 "
                }
                showOpenButton={false}
                successDataCy="subscription_plan_assign_discounted_items_success_button"
                isDisabled={itemsLoading}
                title="Assign discounted items"
                handleSubmit={() => setSaveDiscountedSelectedItems(true)}
                successButtonLabel="Done"
              >
                <AssignItems
                  store={store}
                  freeRule={false}
                  items={assignedDiscountedItems}
                  setAssignedItems={setAssignedDiscountedItems}
                  triggerSaveSelectedItems={saveDiscountedSelectedItems}
                  setTriggerSaveSelectedItems={setSaveDiscountedSelectedItems}
                  setParentLoading={setItemsLoading}
                  modalController={assignDiscountedItemsController}
                />
              </Modal>
            </Modal>
          );
        }}
      </Formik>
    </Fragment>
  );
};

export default CreateSubscriptionPlanForm;
