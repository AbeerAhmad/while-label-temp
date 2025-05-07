import "react-datepicker/dist/react-datepicker.css";

import { Link } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import type { FC } from "react";
import React, { Fragment, useEffect, useMemo, useState } from "react";

import InfoBanner from "@/components/InfoBanner";
import Button from "@/components/v2/Button";
import FilterableSelect from "@/components/v2/FilterableSelect";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import Select from "@/components/v2/Select";
import TextArea from "@/components/v2/TextArea";
import { DISCOUNT_TYPE, SQUARE_CUSTOMERS_URL } from "@/config/constants";
import {
  useCreateNotificationTemplate,
  useUpdateNotificationTemplate,
} from "@/hooks/mutations/notifications/useNotificationTemplateMutation";
import { useGetCoupons } from "@/hooks/queries/coupon/useCouponQuery";
import useModal from "@/hooks/v2/useModal";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { CustomerGroupsType, Store } from "@/types";
import { DynamicNotificationsTemplatesType } from "@/types/Notification";
import { ModalHook } from "@/types/UseModal";
import { getErrorMessage } from "@/utils";
import { DynamicNotificationsSchema } from "@/validations";

import SelectCouponCode from "./SelectCouponCode";
import AiModal from "@/components/AiModal";
import AiButton from "@/components/AiButton";

type SendToType = "all_customers" | "customer_groups";

type DynamicNotificationType = {
  title: string;
  body: string;
  type: "birthday";
  selectedSendTo: SendToType;
  selectedCustomerGroup: string[];
};
type InsertIntoBtn = {
  insertKeys: ("title" | "body")[];
  values: DynamicNotificationType;
  setFieldValue: (field: keyof DynamicNotificationType, value: string) => void;
  value: string;
  title: string;
};
const initialData: DynamicNotificationType = {
  title: "",
  body: "",
  type: "birthday",
  selectedSendTo: "all_customers",
  selectedCustomerGroup: [],
};

type Props = {
  dynamicNotificationController: ModalHook<{
    isEdit: boolean;
    template: DynamicNotificationsTemplatesType | undefined;
  }>;
  store: Store | null | undefined;
  isDisabled: boolean;
};

const CreateDynamicNotification: FC<Props> = ({
  dynamicNotificationController,
  store,
  isDisabled,
}) => {
  const [initialState, setInitialState] =
    useState<DynamicNotificationType>(initialData);
  const selectCouponCodeController = useModal();
  const [selectedCouponId, setSelectedCouponId] = useState<string>("");
  const [customerGroups, setCustomerGroups] = useState<CustomerGroupsType[]>(
    [],
  );
  const aiGeneratorModalController = useModal<string>();
  const { data: couponsList } = useGetCoupons("", "desc", "active", "birthday");
  const toast = useToast();
  const createNotificationTemplate = useCreateNotificationTemplate();
  const updateNotificationTemplate = useUpdateNotificationTemplate();
  const isEdit = dynamicNotificationController.modalData?.isEdit;
  const [cursorPosition, setCursorPosition] = useState(0);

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
    void getCustomerGroups();
  }, []);

  const submit = (
    values: DynamicNotificationType,
    helpers: FormikHelpers<DynamicNotificationType>,
  ) => {
    if (isDisabled) {
      return toast.error(
        `Insufficient permission to ${
          isEdit ? "update" : "create"
        } the dynamic notification template`,
      );
    }
    const payload = {
      title: values.title,
      body: values.body,
      type: values.type,
      ...(selectedCouponId && {
        coupon_id: selectedCouponId,
      }),
      data: {
        group_ids:
          values.selectedSendTo === "customer_groups"
            ? values.selectedCustomerGroup
            : undefined,
        sent_to:
          values.selectedSendTo === "customer_groups"
            ? customerGroups
                .filter((group) =>
                  values.selectedCustomerGroup.includes(group.id),
                )
                .map((group) => group.name)
                .join(", ")
            : "All customers",
      },
    };
    if (isEdit) {
      const notificationId =
        dynamicNotificationController.modalData?.template
          ?.notification_template_id;
      updateNotificationTemplate.mutate(
        {
          notification_template_id: notificationId,
          ...payload,
        } as DynamicNotificationsTemplatesType,
        {
          onSuccess: () => {
            toast.success("Template updated");
            dynamicNotificationController.closeModal();
            helpers.resetForm();
          },
        },
      );
    } else {
      createNotificationTemplate.mutate(
        payload as DynamicNotificationsTemplatesType,
        {
          onSuccess: () => {
            toast.success("New template created");
            dynamicNotificationController.closeModal();
            helpers.resetForm();
          },
        },
      );
    }
  };

  useEffect(() => {
    if (isEdit) {
      const template = dynamicNotificationController.modalData?.template;
      if (template) {
        setInitialState({
          body: template?.body,
          title: template?.title,
          selectedCustomerGroup: template?.data?.group_ids,
          selectedSendTo: template?.data?.group_ids
            ? "customer_groups"
            : "all_customers",
          type: template.type,
        });
        setSelectedCouponId(template?.coupon_id);
      }
    } else {
      setInitialState(initialData);
    }
  }, [dynamicNotificationController.modalData]);
  const InsertInto: FC<InsertIntoBtn> = ({
    insertKeys,
    values,
    setFieldValue,
    value,
    title,
  }) => {
    const shouldInclude = insertKeys.every((key) =>
      values[key]?.includes(value),
    );
    return (
      <Button
        variant={shouldInclude ? "solid" : "bordered"}
        color={shouldInclude ? "primary" : "default"}
        onClick={() => {
          insertKeys.forEach((key) => {
            const include = values[key]?.includes(value) || false;
            if (include) {
              setFieldValue(key, values[key].replaceAll(value, ""));
            } else {
              const inputValue = values[key].trim();
              const newInputValue =
                inputValue.substring(0, cursorPosition).trim() +
                " " +
                value +
                " " +
                inputValue.substring(cursorPosition);
              setFieldValue(key, newInputValue);
            }
          });
        }}
      >
        {title}
      </Button>
    );
  };
  const selectedCouponInfo = useMemo(() => {
    const selectedCoupon = couponsList?.coupons?.find(
      (item) => item?.coupon_id === selectedCouponId,
    );
    const discount =
      selectedCoupon?.amount_type === DISCOUNT_TYPE.PERCENTAGE
        ? `${String(selectedCoupon.amount)}%`
        : String(Number(selectedCoupon?.amount) / 100);
    return {
      discount,
      coupon: selectedCoupon ?? null,
    };
  }, [couponsList, selectedCouponId]);
  return (
    <div>
      <Formik
        initialValues={initialState}
        onSubmit={submit}
        validateOnChange={true}
        validationSchema={DynamicNotificationsSchema}
        enableReinitialize
      >
        {({
          isSubmitting,
          values,
          touched,
          errors,
          handleChange,
          handleBlur,
          setFieldValue,
          handleSubmit,
          dirty,
        }) => (
          <Fragment>
            <Modal
              onOpen={dynamicNotificationController.openModal}
              isOpen={dynamicNotificationController.isOpen}
              onOpenChange={dynamicNotificationController.onOpenChange}
              onClose={dynamicNotificationController.closeModal}
              showOpenButton={false}
              successButtonLoader={createNotificationTemplate.isPending}
              showFooterDivider={true}
              size="4xl"
              scrollBehavior="inside"
              placement="top"
              title={isEdit ? "Edit template" : "Create a template"}
              successButtonLabel="Save"
              isDisabled={isSubmitting || !dirty || isDisabled}
              handleSubmit={handleSubmit}
              successDataCy={"dynamic_notification_template_submit"}
            >
              <Form>
                <div className="flex flex-col gap-4 pt-4">
                  <Select
                    id="type"
                    name="type"
                    data={[
                      {
                        key: "birthday",
                        value: "birthday",
                        label: "Birthday",
                      },
                    ]}
                    placeholder="select"
                    label={"Notification type"}
                    isDisabled={isDisabled}
                    selectedKeys={[values.type]}
                    defaultSelectedKeys={[values.type]}
                    errorMessage={
                      touched?.selectedSendTo && errors?.selectedSendTo
                        ? errors?.selectedSendTo
                        : ""
                    }
                    data-cy={"dynamic_notification_type"}
                    selectItemCyLabel={"dynamic_notification_type"}
                  />
                  <div className="flex flex-col items-start gap-2 md:flex-row ">
                    <Select
                      id="send_to"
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
                      isDisabled={isDisabled}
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
                        <FilterableSelect
                          id="groups"
                          placement="bottom"
                          buttonLabel="Select"
                          selectionMode="multiple"
                          useSelectStyle
                          selectStyleLabel="Groups"
                          aria-label="customer groups"
                          data={customerGroups?.map(
                            (value: CustomerGroupsType) => {
                              return {
                                key: value.id,
                                value: value.name,
                                label: value.name,
                              };
                            },
                          )}
                          defaultSelectedKeys={
                            values.selectedCustomerGroup
                              ? values.selectedCustomerGroup
                              : undefined
                          }
                          onSelectionChange={async (keys: string[]) => {
                            await setFieldValue("selectedCustomerGroup", keys);
                          }}
                        />
                        {touched.selectedCustomerGroup &&
                        errors.selectedCustomerGroup ? (
                          <div className=" text-xs text-pd-danger-500">
                            {touched.selectedCustomerGroup &&
                              errors.selectedCustomerGroup}
                          </div>
                        ) : null}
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
                  <div className="flex w-full flex-col gap-3 md:flex-row">
                    <div className="flex w-full flex-col gap-1">
                      <div className=" pb-2 pt-6 flex flex-col items-center gap-4 md:flex-row">
                        <Input
                          type="text"
                          name={`title`}
                          id={`title`}
                          label={"Message"}
                          placeholder=""
                          isDisabled={isDisabled}
                          startContent={
                            <p className="text-pd-gray-400">Subject:</p>
                          }
                          value={String(values?.title)}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          maxLength={48}
                          showCharCountIndicator
                          errorMessage={
                            touched?.title && errors?.title ? errors?.title : ""
                          }
                          dataCyKey="dynamic_template_subject"
                          endContent={
                            <AiButton
                              onClick={() =>
                                aiGeneratorModalController.openModal("title")
                              }
                              className="max-w-fit p-0 min-w-12 min-h-4 h-8"
                            />
                          }
                        />
                      </div>
                      <div className=" pt-4 relative w-full">
                        <TextArea
                          type="text"
                          name={`body`}
                          label={`body`}
                          id={`body`}
                          maxLength={100}
                          isDisabled={isDisabled}
                          value={String(values?.body)}
                          onChange={async (
                            e: React.ChangeEvent<HTMLInputElement>,
                          ) => {
                            setCursorPosition(e.target.selectionStart || 0);
                            await setFieldValue("body", e.target.value);
                          }}
                          onSelect={(
                            e: React.ChangeEvent<HTMLInputElement>,
                          ) => {
                            setCursorPosition(e.target.selectionStart || 0);
                          }}
                          onBlur={handleBlur}
                          errorMessage={
                            touched?.body && errors?.body ? errors?.body : ""
                          }
                          dataCyKey="dynamic_template_body"
                        />

                        <AiButton
                          title="Generate"
                          onClick={() =>
                            aiGeneratorModalController.openModal("body")
                          }
                          className="ml-3 mb-3 p-2 absolute top-36"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p>Insert:</p>
                    <InsertInto
                      insertKeys={["body"]}
                      values={values}
                      setFieldValue={setFieldValue}
                      value="{first_name}"
                      title={"first name"}
                    />
                    <InsertInto
                      insertKeys={["body"]}
                      values={values}
                      setFieldValue={setFieldValue}
                      value="{last_name}"
                      title={"last name"}
                    />
                    <Button
                      variant={
                        selectedCouponInfo &&
                        values.body.includes(
                          selectedCouponInfo?.coupon?.code as string,
                        )
                          ? "solid"
                          : "bordered"
                      }
                      color={
                        selectedCouponInfo &&
                        values.body.includes(
                          selectedCouponInfo?.coupon?.code as string,
                        )
                          ? "primary"
                          : "default"
                      }
                      onClick={async () => {
                        const codeInclude = values.body.includes("Use code");
                        if (codeInclude) {
                          const outputStr = values.body.split("Use code");
                          await setFieldValue("body", outputStr[0] || "");
                          setSelectedCouponId("");
                        } else {
                          selectCouponCodeController.openModal();
                        }
                      }}
                    >
                      Coupon code
                    </Button>
                  </div>
                </div>
              </Form>
            </Modal>
            <Modal
              onOpen={selectCouponCodeController.openModal}
              isOpen={selectCouponCodeController.isOpen}
              onOpenChange={selectCouponCodeController.onOpenChange}
              onClose={selectCouponCodeController.closeModal}
              scrollBehavior="inside"
              baseClass={"max-w-full sm:m-0 overflow-y-auto  min-h-[88dvh] m-0"}
              bodyClass="sm:px-6 px-0"
              size="5xl"
              placement="bottom"
              successDataCy="subscription_plan_assign_free_items_success_button"
              showOpenButton={false}
              showFooterDivider
              title="Attach coupon code"
              handleSubmit={async () => {
                const couponString = `Use code "${String(
                  selectedCouponInfo?.coupon?.code,
                )}" at checkout to enjoy a ${String(
                  selectedCouponInfo.discount,
                )} discount.`;
                await setFieldValue("body", `${values.body} ${couponString}`);
                selectCouponCodeController.closeModal();
              }}
              successButtonLabel="Done"
            >
              <SelectCouponCode
                selectedCouponId={selectedCouponId}
                setSelectedCouponId={(value) => setSelectedCouponId(value)}
              />
            </Modal>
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
          </Fragment>
        )}
      </Formik>
    </div>
  );
};

export default CreateDynamicNotification;
