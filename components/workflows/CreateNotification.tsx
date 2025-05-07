import { Divider, Link, Tab, Tabs, Tooltip } from "@nextui-org/react";
import {
  endOfDay,
  format,
  isBefore,
  isSameMinute,
  isToday,
  setHours,
  setMinutes,
} from "date-fns";
import { FormikProps } from "formik";
import type { FC } from "react";
import React, { useEffect, useState } from "react";

import InfoBanner from "@/components/InfoBanner";
import DatePicker from "@/components/v2/DatePicker";
import Input from "@/components/v2/Input";
import Select from "@/components/v2/Select";
import TextArea from "@/components/v2/TextArea";
import {
  DISCOUNT_TYPE,
  SQUARE_CUSTOMERS_URL,
  SUPPORT_EMAIL,
} from "@/config/constants";
import sessionConfig from "@/config/session";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import {
  CreateCustomerNotificationType,
  CustomerGroupsType,
  User,
} from "@/types";
import { CreateCouponType } from "@/types/Coupon";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

import Button from "../v2/Button";

type SendToType = "all_customers" | "customer_groups";

type Props = {
  formik: FormikProps<CreateCustomerNotificationType>;
  couponValues: CreateCouponType;
  onSkipChange: (skip: boolean) => void;
  skipped: boolean;
};
type InsertValue = {
  value: string;
  title: string;
};
const CreateNotification: FC<Props> = ({
  formik,
  couponValues,
  onSkipChange,
  skipped,
}) => {
  const { values, touched, errors, handleChange, handleBlur, setFieldValue } =
    formik;
  const [cursorPosition, setCursorPosition] = useState(0);
  const { data: store } = useGetActiveStore();
  const [customerGroups, setCustomerGroups] = useState<CustomerGroupsType[]>(
    [],
  );
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { hasPermission } = usePermissions(user);
  const createNotificationPermissions = hasPermission("notification:create");

  const isFeatureEnabled = store?.features_flag?.dynamic_notifications;
  const isDisabled = !createNotificationPermissions || !isFeatureEnabled;
  const isCouponCodePresent = values?.body?.includes("Use code") ?? false;
  const toast = useToast();
  const getCustomerGroups = async () => {
    try {
      const {
        data: { groups },
      } = await serverApi.get(
        `/stores/${String(store?.store_id)}/customers/groups`,
        {},
      );
      if (groups) {
        setCustomerGroups(groups as CustomerGroupsType[]);
      }
    } catch (error: any) {
      toast.error(getErrorMessage(error));
    }
  };

  useEffect(() => {
    if (store) {
      void getCustomerGroups();
      if (isCouponCodePresent) {
        const outputStr = values.body.split("Use code");
        void setFieldValue("body", outputStr[0] || "");
      }
    }
  }, [store]);

  const InsertValueButton: FC<InsertValue> = ({ value, title }) => {
    const inputValue = values?.body ?? ""; // Fallback to an empty string if body is undefined
    const shouldInclude = inputValue.includes(value); // Single `includes` check
    const handleClick = () => {
      if (shouldInclude) {
        // Remove the value if it exists
        const updatedBody = inputValue.replaceAll(value, "").trim();
        void setFieldValue("body", updatedBody);
      } else {
        // Insert the value at the cursor position
        const newInputValue =
          inputValue.substring(0, cursorPosition).trim() +
          ` ${value} ` +
          inputValue.substring(cursorPosition).trim();
        void setFieldValue("body", newInputValue.slice(0, 100));
      }
    };

    return (
      <Button
        variant={shouldInclude ? "solid" : "bordered"}
        color={shouldInclude ? "primary" : "default"}
        onClick={handleClick}
      >
        {title}
      </Button>
    );
  };

  return (
    <div>
      <div className="relative flex flex-col gap-4 pt-4">
        <div className="gao-2 flex w-full justify-between py-2">
          <h4>Would you like to schedule a push notification?</h4>
          <Tabs
            isDisabled={!isFeatureEnabled}
            defaultSelectedKey={skipped || !isFeatureEnabled ? "false" : "true"}
            onSelectionChange={(key) => {
              onSkipChange(key === "false");
            }}
            color="primary"
            radius="none"
            classNames={{
              tabList: "p-0 border-2 border-pd-blue-500 rounded-md",
            }}
            aria-label="options"
          >
            <Tab isDisabled={!isFeatureEnabled} key={"true"} title="Yes" />
            <Tab isDisabled={!isFeatureEnabled} key={"false"} title="No" />
          </Tabs>
        </div>

        {!isFeatureEnabled && (
          <InfoBanner
            message={
              <div className="flex items-center gap-1">
                <h2>
                  To use this feature, you need to upgrade your current plan.{" "}
                </h2>
                <Tooltip
                  placement="bottom"
                  color="foreground"
                  showArrow={true}
                  content={SUPPORT_EMAIL}
                >
                  <Link
                    className="text-sm underline underline-offset-1"
                    href={`mailto:${SUPPORT_EMAIL}`}
                  >
                    Contact sales
                  </Link>
                </Tooltip>
              </div>
            }
            className="bg-[#EBF9FC] py-2 text-sm font-normal"
            innerClass="px-4"
            iconColor={"#2C6ECB"}
            titleClass="font-normal"
            filled={true}
          />
        )}

        {!skipped && isFeatureEnabled && (
          <>
            <div className="flex flex-col items-baseline gap-2 md:flex-row">
              <Select
                id="send_to"
                isDisabled={isDisabled}
                disallowEmptySelection
                data={[
                  {
                    key: "all_customers",
                    value: "all_customers",
                    label: "All customers",
                  },
                  {
                    key: "customer_groups",
                    value: "customer_groups",
                    label: "Customer groups",
                  },
                ]}
                placeholder="select"
                onChange={async (item) => {
                  await setFieldValue(
                    "selectedSendTo",
                    item.target.value as SendToType,
                  );
                }}
                label={"Send to"}
                selectedKeys={[values.selectedSendTo]}
                errorMessage={
                  touched?.selectedSendTo && errors?.selectedSendTo
                    ? errors?.selectedSendTo
                    : ""
                }
              />
              {values.selectedSendTo === "customer_groups" ? (
                <div className="flex w-full flex-col gap-2">
                  <Select
                    id="groups"
                    data={customerGroups?.map((value: CustomerGroupsType) => {
                      return {
                        key: value.id,
                        value: value.id,
                        label: value.name,
                      };
                    })}
                    isDisabled={isDisabled}
                    labelClass={
                      touched?.selectedCustomerGroup &&
                      errors?.selectedCustomerGroup
                        ? "pb-5"
                        : ""
                    }
                    onChange={async (item) => {
                      await setFieldValue(
                        "selectedCustomerGroup",
                        item.target.value,
                      );
                    }}
                    selectedKeys={
                      values.selectedCustomerGroup
                        ? [values.selectedCustomerGroup]
                        : undefined
                    }
                    placeholder="select"
                    label={"Groups"}
                    errorMessage={
                      touched?.selectedCustomerGroup &&
                      errors?.selectedCustomerGroup
                        ? errors?.selectedCustomerGroup
                        : ""
                    }
                  />
                  {customerGroups.length === 0 ? (
                    <InfoBanner
                      message={
                        <div>
                          Create your first group in Square now.{" "}
                          <Link
                            href={SQUARE_CUSTOMERS_URL}
                            target="_blank"
                            className="cursor-pointer text-sm text-[#2C6ECB]"
                          >
                            Click here
                          </Link>
                        </div>
                      }
                      className="bg-[#EBF9FC] py-2 text-sm font-normal"
                      innerClass="px-4"
                      iconColor={"#2C6ECB"}
                      titleClass="font-normal"
                      filled={true}
                    />
                  ) : (
                    ""
                  )}
                </div>
              ) : (
                ""
              )}
            </div>
            {!couponValues?.is_birthday && (
              <div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="datePicker" className="text-sm">
                    Select Date and Time
                  </label>
                  <DatePicker
                    id="datePicker"
                    disabled={isDisabled}
                    minDate={new Date()}
                    minTime={
                      isToday(new Date(String(values?.start_date))) ||
                      !values.start_date
                        ? new Date()
                        : setHours(setMinutes(new Date(), 0), 0)
                    }
                    maxTime={setHours(setMinutes(endOfDay(new Date()), 59), 23)}
                    customInput={
                      <div className="p-2 text-sm">
                        {values?.start_date &&
                        !isSameMinute(new Date(values?.start_date), new Date())
                          ? format(new Date(values?.start_date), "Pp")
                          : "Immediately"}
                      </div>
                    }
                    timeIntervals={5}
                    selected={
                      values.start_date ? new Date(values.start_date) : null
                    }
                    onChange={async (date) => {
                      if (date) {
                        const newDate =
                          isBefore(date, new Date()) &&
                          !isToday(new Date(String(values.start_date)))
                            ? new Date().toISOString()
                            : date?.toISOString();
                        await setFieldValue("start_date", newDate);
                      }
                    }}
                    showTimeSelect
                    className="rounded-lg border-medium border-default-200 focus-visible:border-primary-200 active:border-primary-200"
                  />
                  <p className="text-sm text-[#6D7175]">
                    Notifications will be sent immediately if no specific time
                    is selected or if a past time is chosen.
                  </p>
                </div>
              </div>
            )}
            <div className="flex w-full flex-col gap-3 md:flex-row">
              <div className="flex w-full flex-col gap-1">
                <Input
                  type="text"
                  name={`title`}
                  id={`title`}
                  label={"Message"}
                  isDisabled={isDisabled}
                  placeholder=""
                  startContent={<p className="text-pd-gray-400">Subject:</p>}
                  value={String(values?.title)}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.title && errors?.title ? errors?.title : ""
                  }
                />
                <TextArea
                  type="text"
                  name={`body`}
                  isDisabled={isDisabled}
                  id={`body`}
                  value={String(values?.body)}
                  onBlur={handleBlur}
                  onChange={async (e: React.ChangeEvent<HTMLInputElement>) => {
                    setCursorPosition(e.target.selectionStart || 0);
                    await setFieldValue("body", e.target.value);
                  }}
                  onSelect={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setCursorPosition(e.target.selectionStart || 0);
                  }}
                  errorMessage={
                    touched?.body && errors?.body ? errors?.body : ""
                  }
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <p>Insert:</p>
              <InsertValueButton value="{first_name}" title={"first name"} />
              <InsertValueButton value="{last_name}" title={"last name"} />
              <Button
                variant={
                  values.body.includes(couponValues?.code)
                    ? "solid"
                    : "bordered"
                }
                color={
                  values.body.includes(couponValues?.code)
                    ? "primary"
                    : "default"
                }
                onClick={async () => {
                  if (isCouponCodePresent) {
                    const outputStr = values.body.split("Use code");
                    await setFieldValue("body", outputStr[0] || "");
                  } else {
                    const discount =
                      couponValues?.amount_type === DISCOUNT_TYPE.PERCENTAGE
                        ? `${String(couponValues.amount)}%`
                        : `$${String(couponValues.amount)}`;

                    const couponString = `Use code "${String(
                      couponValues?.code,
                    )}" at checkout to enjoy a ${String(discount)} discount.`;
                    await setFieldValue(
                      "body",
                      `${values.body} ${couponString}`.slice(0, 100),
                    );
                  }
                }}
              >
                Coupon code
              </Button>
            </div>
            <div className="">
              <Divider />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CreateNotification;
