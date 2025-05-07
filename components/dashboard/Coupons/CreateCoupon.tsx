import axios from "axios";
import { endOfDay, isBefore, isToday, setHours, setMinutes } from "date-fns";
import { Form, Formik, FormikHelpers } from "formik";
import React, { FC, useEffect, useState } from "react";
import * as Yup from "yup";

import CustomDateInput from "@/components/CustomDateInput";
import Button from "@/components/v2/Button";
import Checkbox from "@/components/v2/Checkbox";
import DatePicker from "@/components/v2/DatePicker";
import InfoBanner from "@/components/v2/InfoBanner";
import Input from "@/components/v2/Input";
import InputWithSelect from "@/components/v2/InputWithSelect";
import Modal from "@/components/v2/Modal";
import Radio from "@/components/v2/Radio";
import RadioGroup from "@/components/v2/RadioGroup";
import SearchBar from "@/components/v2/SearchBar";
import Select from "@/components/v2/Select";
import { DEBOUNCE_TIME, DISCOUNT_TYPE } from "@/config/constants";
import sessionConfig from "@/config/session";
import {
  useCreateCoupon,
  useUpdateCoupon,
} from "@/hooks/mutations/coupon/useCouponMutations";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useDebounce from "@/hooks/useDebounce";
import { useFilteredLocations } from "@/hooks/useFilteredLocations";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import Sentry from "@/lib/sentry";
import { Coupon, User } from "@/types";
import { Items } from "@/types/SubscriptionPlan";
import { ModalHook } from "@/types/UseModal";
import { getFromLocalStorage, removeSpace } from "@/utils";
import { textSchema } from "@/validations/common";

import AssignItems from "../subscriptionPlans/assignItems";

type CreateCouponProps = {
  controller: ModalHook<{ coupon?: Coupon; isEdit: boolean }>;
};

const discountAmountSelectData = [
  {
    key: "fixed",
    label: "$",
    value: "fixed",
  },
  {
    key: "percentage",
    label: "%",
    value: "percentage",
  },
];

const InitialData = {
  code: "",
  amount: 0 as number,
  amount_type: DISCOUNT_TYPE.FIXED,
  starts_at: Date.now(),
  expires_at: null as Date | number | null,
  never_expire: true,
  minimum_order_amount: 0 as number,
  usage_limit: "no limit" as string | number,
  is_birthday: false,
  all_locations: false,
  location_ids: [] as string[] | null,
  apply_on_most_expensive_item: false,
  eligible_item_ids: [] as string[] | null,
};

const CreateCoupon: FC<CreateCouponProps> = ({ controller }) => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const [initialValues, setValues] = useState(InitialData);
  const [showMinSpent, setShowMinSpent] = useState(false);
  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();
  const [locationFilter, setLocationFilter] = useState<string>("");
  const debouncedLocationSearch = useDebounce(locationFilter, DEBOUNCE_TIME);
  const { data } = useGetLocations(debouncedLocationSearch);
  const filteredLocations = useFilteredLocations(data?.locations);
  const showAllLocationsOption =
    filteredLocations.length === (data?.locations.length || 1);
  const [assignedItems, setAssignedItems] = useState<Items>([]);
  const [saveSelectedItems, setSaveSelectedItems] = useState(false);
  const [itemsLoading, setItemsLoading] = useState(false);

  const discountApplicationTypes = {
    MOST_EXPENSIVE: "most_expensive",
    ALL_ITEMS: "all_items",
  };
  const [discountApplicationType, setDiscountApplicationType] = useState(
    discountApplicationTypes.ALL_ITEMS,
  );

  const toast = useToast();
  const { hasPermission, canUserMutate } = usePermissions(user);
  const assignItemsController = useModal();
  const { data: store } = useGetActiveStore();

  const createCouponsPermissions = hasPermission("coupons:create");
  const updateCouponsPermissions = hasPermission("coupons:update");

  const isEdit = controller.modalData?.isEdit;

  const isDisabled = controller.modalData?.coupon
    ? !updateCouponsPermissions
    : !createCouponsPermissions;

  const CreateCouponSchema = Yup.object().shape({
    code: textSchema("Discount code").test(
      "couponExists",
      "This coupon code has already been used",
      async (value) => {
        if (controller.modalData?.coupon) {
          return true;
        }
        if (value) {
          try {
            const { data } = await serverApi.get(
              `/stores/${String(storeId)}/coupons/coupon_code/${value}`,
            );
            if (!data?.coupon) {
              return true;
            }

            return false;
          } catch (error) {
            // eslint-disable-next-line no-console
            console.log(error);
            return true;
          }
        }

        return true;
      },
    ),
    amount: Yup.number()
      .positive()
      .min(0)
      .nullable()
      .test("isEmpty", "Please enter the amount", (value) => {
        if (value || value === null) {
          return true;
        }
        return false;
      })
      .when("amount_type", {
        is: DISCOUNT_TYPE.FIXED,
        then: Yup.number().positive().nullable(),
        otherwise: Yup.number().positive().max(100).nullable(),
      })
      .optional()
      .label("Discount"),
    amount_type: Yup.string()
      .oneOf(
        [DISCOUNT_TYPE.FIXED, DISCOUNT_TYPE.PERCENTAGE, null],
        "Invalid discount type.",
      )
      .nullable(),
    usage_limit: Yup.string().label("Usage limit").optional(),
    minimum_order_amount: Yup.number().min(0).nullable().optional(),

    starts_at: Yup.number()
      .required()
      .default(Date.now())
      .when("never_expire", {
        is: false, // Only apply the following test when never_expire is false
        then: Yup.number().test(
          "is-before-end-date",
          "Start date must be before end date",
          function (starts_at) {
            const expires_at = this.parent.expires_at;
            if (expires_at && starts_at) {
              return new Date(Number(starts_at)) < new Date(Number(expires_at));
            }
            return true;
          },
        ),
      }),
    never_expire: Yup.boolean().default(true),
    expires_at: Yup.number()
      .nullable()
      .when("never_expire", {
        is: true,
        then: Yup.number().nullable().optional(),
        otherwise: Yup.number().nullable().required("End date is required"),
      })
      .label("End date"),
    all_locations: Yup.boolean(),
    location_ids: Yup.array(Yup.string()).when("all_locations", {
      is: true,
      then: (validator) => validator.optional().nullable(),
      otherwise: (validator) =>
        validator.min(1, "Please select at least one location"),
    }),
    apply_on_most_expensive_item: Yup.boolean(),
    eligible_item_ids: Yup.array(Yup.string()),
  });

  const submit = (
    values: typeof initialValues,
    helpers: FormikHelpers<typeof initialValues>,
  ) => {
    if (isDisabled) {
      toast.error(
        `Insufficient permission to ${
          controller.modalData?.isEdit ? "update" : "create"
        } subscription plans`,
      );
      return;
    }

    if (
      !canUserMutate(values.location_ids ?? [], values.all_locations) &&
      !values.is_birthday
    ) {
      return toast.error("Insufficient location permission scope ");
    }

    try {
      const coupon = controller?.modalData?.coupon;
      const payload: Coupon = {
        code: values.code,
        starts_at: values.starts_at,
        expires_at: values.never_expire ? null : (values.expires_at as Date),
        usage_limit:
          values.usage_limit === "no limit" ? 0 : Number(values.usage_limit),
        is_birthday: values?.is_birthday,
        ...(values.minimum_order_amount &&
          showMinSpent && {
            minimum_order_amount: values.minimum_order_amount * 100,
          }),
        amount_type: values.amount_type,
        amount:
          values.amount_type === DISCOUNT_TYPE.PERCENTAGE
            ? values.amount
            : values.amount * 100,
        all_locations: values.all_locations,
        location_ids: values.location_ids ?? [],
        apply_on_most_expensive_item: values.apply_on_most_expensive_item,
        ...(assignedItems.length && {
          eligible_item_ids: assignedItems.map(
            (item) => item.external_product_id,
          ),
        }),
      };

      if (coupon && coupon?.coupon_id) {
        updateCoupon.mutate(
          {
            coupon_id: coupon?.coupon_id,
            ...payload,
          },
          {
            onSuccess: () => {
              toast.success(`${coupon.code} updated`);
              controller.closeModal();
              assignItemsController.closeModal();
            },
          },
        );
      } else {
        createCoupon.mutate(payload, {
          onSuccess: () => {
            toast.success(
              values?.is_birthday
                ? "Birthday coupon created"
                : "New coupon created",
            );
            controller.closeModal();
            assignItemsController.closeModal();
            helpers.resetForm();
          },
        });
      }
    } catch (err) {
      Sentry.captureException(err);
      if (axios.isAxiosError(err)) {
        const msg: string = err?.response?.data?.message || err?.message;
        toast.error(msg);
      }
    } finally {
      helpers.setSubmitting(false);
    }
  };

  useEffect(() => {
    if (controller.modalData?.coupon && isEdit) {
      const { coupon } = controller.modalData;
      const amount =
        coupon.amount_type === DISCOUNT_TYPE.PERCENTAGE
          ? coupon.amount
          : Number(coupon?.amount) / 100;
      setValues({
        code: coupon.code,
        amount: amount,
        amount_type: coupon?.amount_type,
        minimum_order_amount: Number(coupon.minimum_order_amount) / 100,
        starts_at: new Date(coupon.starts_at).getTime(),
        expires_at: coupon.expires_at
          ? new Date(coupon.expires_at).getTime()
          : null,
        never_expire: !coupon.expires_at,
        usage_limit:
          (coupon.usage_limit === 0 ? "no limit" : coupon.usage_limit) ??
          "no limit",
        is_birthday: coupon?.is_birthday,
        all_locations: coupon?.is_birthday ? true : coupon?.all_locations,
        location_ids: coupon?.location_ids ?? [],
        eligible_item_ids: coupon?.eligible_item_ids ?? [],
        apply_on_most_expensive_item: !!coupon?.apply_on_most_expensive_item,
      });

      setAssignedItems(
        (coupon.products?.map((product) => ({
          product_id: product.product_id,
          external_product_id: product.external_id,
          name: product?.name,
          image: "",
        })) as Items) ?? [],
      );

      setShowMinSpent(Number(coupon.minimum_order_amount) ? true : false);
      setDiscountApplicationType(
        !coupon.apply_on_most_expensive_item
          ? discountApplicationTypes.ALL_ITEMS
          : discountApplicationTypes.MOST_EXPENSIVE,
      );
    } else {
      setValues(InitialData);
      setShowMinSpent(false);
    }
  }, [controller.modalData]);

  return (
    <Formik
      onSubmit={submit}
      initialValues={initialValues}
      validationSchema={CreateCouponSchema}
      validateOnChange
      enableReinitialize
    >
      {({
        values,
        touched,
        errors,
        handleChange,
        handleBlur,
        handleSubmit,
        setFieldValue,
        dirty,
      }) => (
        <Modal
          onOpen={controller.openModal}
          isOpen={controller.isOpen}
          onOpenChange={controller.onOpenChange}
          onClose={controller.closeModal}
          showOpenButton={false}
          size="4xl"
          scrollBehavior="inside"
          placement="top"
          title={
            controller.modalData?.isEdit ? "Edit coupon" : "Create a coupon"
          }
          successButtonLabel="Save"
          successButtonLoader={
            updateCoupon.isPending || createCoupon?.isPending
          }
          handleSubmit={handleSubmit}
          successDataCy="submit_coupon"
          isDisabled={!updateCouponsPermissions || !dirty}
        >
          <Form>
            <div className="mt-4 flex w-full flex-col gap-4">
              <div>
                <Checkbox
                  isSelected={values.is_birthday}
                  onValueChange={async (value) => {
                    if (isEdit && values.is_birthday) return;
                    await setFieldValue("all_locations", value);
                    await setFieldValue("is_birthday", value);
                  }}
                  data-cy={"select_minimum_spend_amount"}
                >
                  This is a birthday coupon
                </Checkbox>
                <p className="ml-7 text-sm text-[#6D7175]">
                  {
                    "Birthday coupons are single-use and applicable solely on the recipient's birthday. The coupon code will be automatically dispatched via push notification on their birthday and will remain valid for 48 hours."
                  }
                </p>
              </div>
              <div>
                <Input
                  type="text"
                  name={`code`}
                  id={`code`}
                  label="Discount code"
                  placeholder="Example XMASOFF"
                  isDisabled={isDisabled || (isEdit && values.is_birthday)}
                  value={values.code}
                  onValueChange={async (value) => {
                    await setFieldValue("code", removeSpace(value));
                  }}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.code && errors?.code ? errors?.code : ""
                  }
                />
              </div>
              <div>
                <InputWithSelect
                  id="amount"
                  name="amount"
                  type="number"
                  label="Discount amount"
                  value={String(values?.amount)}
                  data={discountAmountSelectData}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  isDisabled={isDisabled}
                  selectedKeys={String(values?.amount_type)}
                  onSelectChange={async (e) => {
                    await setFieldValue("amount_type", e.target.value);
                  }}
                  errorMessage={
                    (touched?.amount && errors?.amount) ||
                    (touched?.amount_type && errors?.amount_type)
                      ? errors?.amount || errors?.amount_type
                      : ""
                  }
                  dataCyKey={"select_discount_type"}
                />
              </div>
              {!values?.is_birthday && (
                <>
                  <div>
                    <Checkbox
                      isDisabled={isDisabled}
                      isSelected={showMinSpent}
                      onValueChange={(value) => {
                        setShowMinSpent(value);
                      }}
                      data-cy={"select_minimum_spend_amount"}
                    >
                      Minimum spending amount
                    </Checkbox>
                  </div>
                  {showMinSpent && (
                    <div>
                      <Input
                        name={`minimum_order_amount`}
                        id={`minimum_order_amount`}
                        label="Minimum spending amount"
                        placeholder="10.00"
                        startContent="$"
                        isDisabled={isDisabled}
                        value={String(values.minimum_order_amount)}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        errorMessage={
                          touched?.minimum_order_amount &&
                          errors?.minimum_order_amount
                            ? errors?.minimum_order_amount
                            : ""
                        }
                      />
                    </div>
                  )}

                  <div className="flex w-full flex-col justify-start gap-2 md:flex-row">
                    <div className="flex w-full flex-col gap-2">
                      <label htmlFor="datePicker" className="text-sm">
                        Start date
                      </label>
                      <DatePicker
                        disabled={isDisabled}
                        onChange={async (date) => {
                          if (date) {
                            const newDate =
                              isBefore(date, new Date()) &&
                              !isToday(new Date(values.starts_at))
                                ? new Date().toISOString()
                                : date?.toISOString();
                            await setFieldValue(
                              "starts_at",
                              new Date(newDate).getTime(),
                            );
                          }
                        }}
                        placeholderText="MM/dd/yyyy"
                        minDate={new Date()}
                        minTime={
                          isToday(new Date(values?.starts_at))
                            ? new Date()
                            : setHours(setMinutes(new Date(), 0), 0)
                        }
                        maxTime={setHours(
                          setMinutes(endOfDay(new Date()), 59),
                          23,
                        )}
                        showTimeSelect
                        timeIntervals={15}
                        dateFormat="Pp"
                        wrapperClassName="w-full"
                        customInput={<CustomDateInput />}
                        selected={new Date(values.starts_at)}
                      />
                      {touched.starts_at && errors.starts_at ? (
                        <div className=" text-xs text-pd-danger-500">
                          {touched.starts_at && errors.starts_at}
                        </div>
                      ) : null}
                    </div>
                    {!values.never_expire && (
                      <div className="flex w-full flex-col gap-2">
                        <label htmlFor="datePicker" className="text-sm">
                          End date (Optional)
                        </label>

                        <DatePicker
                          id="expires_at"
                          name="expires_at"
                          disabled={isDisabled}
                          onChange={async (date) => {
                            if (date) {
                              const newDate =
                                isBefore(date, new Date()) &&
                                !isToday(new Date(values.expires_at ?? ""))
                                  ? new Date().toISOString()
                                  : date?.toISOString();
                              await setFieldValue(
                                "expires_at",
                                new Date(newDate).getTime(),
                              );
                            }
                          }}
                          showTimeSelect
                          timeIntervals={15}
                          dateFormat="Pp"
                          minTime={
                            !values?.expires_at ||
                            isToday(new Date(values?.expires_at))
                              ? new Date()
                              : setHours(setMinutes(new Date(), 0), 0)
                          }
                          maxTime={setHours(
                            setMinutes(endOfDay(new Date()), 59),
                            23,
                          )}
                          placeholderText="MM/dd/yyyy"
                          onBlur={handleBlur}
                          wrapperClassName="w-full"
                          customInput={<CustomDateInput />}
                          minDate={new Date()}
                          selected={
                            values.expires_at
                              ? new Date(values.expires_at)
                              : null
                          }
                        />
                        {touched.expires_at && errors.expires_at ? (
                          <div className="text-xs text-pd-danger-500">
                            {touched.expires_at && errors.expires_at}
                          </div>
                        ) : null}
                      </div>
                    )}
                    <div
                      className={`flex min-w-fit ${
                        touched.starts_at && errors.starts_at
                          ? "items-center"
                          : "items-end "
                      } `}
                    >
                      <Checkbox
                        isDisabled={isDisabled}
                        isSelected={values.never_expire}
                        onValueChange={async (value) => {
                          await setFieldValue("never_expire", value);
                        }}
                      >
                        Never expire
                      </Checkbox>
                    </div>
                  </div>
                  <div>
                    <Select
                      aria-label="usage limit"
                      label="Usage per customer"
                      isDisabled={isDisabled}
                      selectedKeys={[String(values.usage_limit)]}
                      placeholder="Select usage limit"
                      data={[
                        {
                          key: "no limit",
                          value: "no limit",
                          label: "No limit",
                        },
                        ...Array.from({ length: 10 }).map((n, i) => {
                          return {
                            key: (i + 1).toString(),
                            value: (i + 1).toString(),
                            label: (i + 1).toString(),
                          };
                        }),
                      ]}
                      onChange={async (e) => {
                        await setFieldValue("usage_limit", e.target.value);
                      }}
                      data-cy={"select_usage_limit"}
                    />
                  </div>
                  {Number(values.usage_limit) > 0 && (
                    <InfoBanner
                      filled
                      message="Setting usage limit reserves this coupon only for registered users"
                    />
                  )}

                  <div className="flex flex-col gap-3 ">
                    <div className="mb-[10px]">
                      <span className="text-[20px] font-semibold">
                        Item options
                      </span>
                      <p>
                        Choose products from your catalog that this coupon code
                        will be valid for.
                      </p>
                    </div>
                    <div className="mb-[10px]">
                      {assignedItems.length === 0 && (
                        <InfoBanner
                          filled
                          baseClass="w-full"
                          message="To use this setting you must assign at least one item to this coupon"
                        />
                      )}
                      <div>
                        <RadioGroup
                          value={discountApplicationType}
                          onChange={async (e) => {
                            setDiscountApplicationType(e.target.value);
                            await setFieldValue(
                              "apply_on_most_expensive_item",
                              e.target.value ===
                                discountApplicationTypes.MOST_EXPENSIVE,
                            );
                          }}
                        >
                          <div className="flex gap-2">
                            <Radio
                              value={discountApplicationTypes.MOST_EXPENSIVE}
                              isDisabled={!assignedItems.length}
                              labelClass="!text-sm text-[#202223] leading-6 mt-1"
                            >
                              Apply discount to only eligible item with highest
                              price
                            </Radio>
                            <Radio
                              value={discountApplicationTypes.ALL_ITEMS}
                              isDisabled={!assignedItems.length}
                              labelClass="!text-sm text-[#202223] leading-6 mt-1"
                            >
                              Apply discount to all eligible items
                            </Radio>
                          </div>
                        </RadioGroup>
                      </div>
                    </div>
                    {assignedItems.length > 0 && (
                      <div>
                        <p className="text-sm font-medium">
                          {assignedItems.length} item
                          {assignedItems.length > 1 ? "s" : ""}
                        </p>
                        {assignedItems.every((item) => item.name) && (
                          <p className="text-sm text-pd-gray-550">
                            {assignedItems
                              .map((item) => `${String(item?.name)}`)
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        )}
                      </div>
                    )}
                    <div>
                      <Button
                        isDisabled={isDisabled}
                        onClick={assignItemsController.openModal}
                      >
                        Assign items
                      </Button>
                    </div>
                  </div>

                  <div>
                    <div className="pb-2">
                      <span className="text-[20px] font-medium">Locations</span>
                      <div>
                        {errors.location_ids ? (
                          <div className="pt-1 text-xs text-pd-danger-500">
                            {touched.location_ids && errors.location_ids}
                          </div>
                        ) : null}
                      </div>
                    </div>
                    <SearchBar
                      showSearchIcon
                      placeholder="Search store name"
                      handler={setLocationFilter}
                    />

                    <div className="flex flex-col gap-2 py-5">
                      {showAllLocationsOption && locationFilter.length < 1 && (
                        <Checkbox
                          isDisabled={false}
                          isSelected={values.all_locations}
                          onValueChange={async (checked) => {
                            await setFieldValue("all_locations", checked);
                          }}
                          key={"select_all"}
                        >
                          All locations
                        </Checkbox>
                      )}
                      {filteredLocations?.map((location, index) => (
                        <Checkbox
                          data-cy={`location_${index}`}
                          isDisabled={values.all_locations}
                          isSelected={
                            values.location_ids?.includes(
                              location?.location_id,
                            ) || values.all_locations
                          }
                          onValueChange={async () => {
                            if (
                              values.location_ids?.includes(
                                location?.location_id,
                              )
                            ) {
                              const idx = values.location_ids?.findIndex(
                                (id) => id === location.location_id,
                              );
                              values.location_ids.splice(idx, 1);
                              await setFieldValue(
                                "location_ids",
                                values.location_ids,
                              );
                            } else {
                              const val = [
                                ...(values.location_ids ?? []),
                                location.location_id,
                              ];
                              if (val.length === data?.locations?.length) {
                                await setFieldValue("all_locations", true);
                              }
                              await setFieldValue("location_ids", val);
                            }
                          }}
                          key={location.location_id}
                        >
                          {location.name}
                        </Checkbox>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </Form>
          {assignItemsController.isOpen && (
            <Modal
              onOpen={assignItemsController.openModal}
              isOpen={assignItemsController.isOpen}
              onOpenChange={assignItemsController.onOpenChange}
              onClose={assignItemsController.closeModal}
              scrollBehavior="inside"
              showFooterDivider
              size="5xl"
              placement="bottom"
              bodyClass="sm:px-6 px-0"
              baseClass="max-w-full sm:m-0 overflow-y-auto  min-h-[88dvh] m-0 "
              showOpenButton={false}
              isDisabled={itemsLoading}
              title="Assign discounted items"
              handleSubmit={() => setSaveSelectedItems(true)}
              successButtonLabel="Done"
            >
              <AssignItems
                store={store}
                freeRule
                items={assignedItems}
                hideDiscountFields
                setAssignedItems={(items: Items) => {
                  setAssignedItems(items);
                  void setFieldValue(
                    "eligible_item_ids",
                    items.map((item) => item.external_product_id),
                  );
                }}
                triggerSaveSelectedItems={saveSelectedItems}
                setTriggerSaveSelectedItems={setSaveSelectedItems}
                setParentLoading={setItemsLoading}
                modalController={assignItemsController}
              />
            </Modal>
          )}
        </Modal>
      )}
    </Formik>
  );
};

export default CreateCoupon;
