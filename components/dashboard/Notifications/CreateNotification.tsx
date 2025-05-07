import { Divider, Link } from "@nextui-org/react";
import axios from "axios";
import {
  differenceInMilliseconds,
  endOfDay,
  format,
  isBefore,
  isSameMinute,
  isToday,
  setHours,
  setMinutes,
} from "date-fns";
import { Form, Formik, FormikHelpers } from "formik";
import type { FC } from "react";
import React, { Fragment, useEffect, useState } from "react";

import InfoBanner from "@/components/InfoBanner";
import DatePicker from "@/components/v2/DatePicker";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import Select from "@/components/v2/Select";
import TextArea from "@/components/v2/TextArea";
import { SQUARE_CUSTOMERS_URL } from "@/config/constants";
import useModal from "@/hooks/v2/useModal";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import {
  Customer,
  CustomerGroupsType,
  NotificationObject,
  Store,
} from "@/types";
import { ModalHook } from "@/types/UseModal";
import { getErrorMessage } from "@/utils";
import { CustomerNotificationsSchema } from "@/validations";

import PreviewNotification from "./PreviewNotification";
import AiButton from "@/components/AiButton";
import AiModal from "@/components/AiModal";

type SendToType = "all_customers" | "customer_groups";

type CustomerNotificationType = {
  start_date: string | undefined;
  title: string;
  body: string;
  selectedSendTo: SendToType;
  selectedCustomerGroup: string;
};

const initialData: CustomerNotificationType = {
  start_date: undefined,
  title: "",
  body: "",
  selectedSendTo: "all_customers",
  selectedCustomerGroup: "",
};

type Props = {
  selectedTemplate: NotificationObject;
  onChooseTemplate: () => void;
  sendNotificationModalController: ModalHook;
  store: Store | null | undefined;
  sendToCustomer?: boolean;
  customer?: Pick<
    Customer,
    "customer_id" | "first_name" | "last_name" | "email" | "phone"
  >;
};

const CreateNotification: FC<Props> = ({
  onChooseTemplate,
  sendNotificationModalController,
  selectedTemplate,
  store,
  sendToCustomer = false,
  customer,
}) => {
  const [initialState, setInitialState] =
    useState<CustomerNotificationType>(initialData);

  const [customerGroups, setCustomerGroups] = useState<CustomerGroupsType[]>(
    [],
  );
  const toast = useToast();
  const aiGeneratorModalController = useModal<string>();
  const customerNotificationPreviewController = useModal<{
    title: string;
    body: string;
  }>();
  const customerData =
    `${customer?.first_name ?? ""} ${customer?.last_name ?? ""}`.trim() ||
    customer?.email ||
    customer?.phone;

  useEffect(() => {
    setInitialState((initialState) => {
      return {
        ...initialState,
        title: selectedTemplate.title,
        body: selectedTemplate.body,
        start_date: initialState?.start_date,
        selectedCustomerGroup: initialState?.selectedCustomerGroup,
        selectedSendTo: initialState?.selectedSendTo,
      };
    });
  }, [selectedTemplate]);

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
    }
  }, [store]);

  const submit = async (
    values: CustomerNotificationType,
    helpers: FormikHelpers<CustomerNotificationType>,
  ) => {
    try {
      helpers.setSubmitting(true);

      const customerTopic = sendToCustomer ? customer?.customer_id : undefined;
      const groupTopic =
        values.selectedSendTo === "customer_groups"
          ? values.selectedCustomerGroup
          : undefined;

      const payload = {
        title: values.title,
        body: values.body,
        delay: values.start_date
          ? (() => {
              const diff = differenceInMilliseconds(
                new Date(values.start_date),
                Date.now(),
              );
              return diff > 0 ? diff : undefined;
            })()
          : undefined,
        topic: customerTopic ? customerTopic : groupTopic,
        data: {
          sent_to:
            values.selectedSendTo === "customer_groups"
              ? customerGroups.find(
                  (value) => value.id === values.selectedCustomerGroup,
                )?.name
              : customerData,
        },
      };

      await serverApi.post(`/stores/${String(store?.store_id)}/notifications`, {
        ...payload,
      });
      sendNotificationModalController.closeModal();
      helpers.resetForm();
      setInitialState(initialData);
      toast.success("Notification sent successfully");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg: string = error?.response?.data?.message || error?.message;
        return toast.error(msg);
      }
      toast.error(getErrorMessage(error));
    } finally {
      helpers.setSubmitting(false);
    }
  };

  return (
    <div>
      <Formik
        initialValues={initialState}
        onSubmit={submit}
        validateOnChange={true}
        validationSchema={CustomerNotificationsSchema}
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
        }) => (
          <Fragment>
            <Modal
              onOpen={sendNotificationModalController.openModal}
              isOpen={sendNotificationModalController.isOpen}
              onOpenChange={sendNotificationModalController.onOpenChange}
              onClose={sendNotificationModalController.closeModal}
              showOpenButton={false}
              successButtonLoader={isSubmitting}
              showFooterDivider={true}
              size="4xl"
              scrollBehavior="inside"
              placement="top"
              title={"Send notification"}
              successButtonLabel="Send"
              isDisabled={isSubmitting}
              handleSubmit={handleSubmit}
              successDataCy="create_notification_submit"
            >
              <Form>
                <div className="flex flex-col gap-4 pt-4">
                  <div className="flex flex-col items-baseline gap-2 md:flex-row">
                    {sendToCustomer ? (
                      <Input
                        type="text"
                        label={"Send to"}
                        isDisabled
                        value={customerData}
                      />
                    ) : (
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
                    )}
                    {values.selectedSendTo === "customer_groups" ? (
                      <div className="flex w-full flex-col gap-2">
                        <Select
                          id="groups"
                          data={customerGroups?.map(
                            (value: CustomerGroupsType) => {
                              return {
                                key: value.id,
                                value: value.id,
                                label: value.name,
                              };
                            },
                          )}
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
                  <div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="datePicker" className="text-sm">
                        Select Date and Time
                      </label>
                      <DatePicker
                        id="datePicker"
                        minDate={new Date()}
                        minTime={
                          isToday(new Date(String(values?.start_date))) ||
                          !values.start_date
                            ? new Date()
                            : setHours(setMinutes(new Date(), 0), 0)
                        }
                        maxTime={setHours(
                          setMinutes(endOfDay(new Date()), 59),
                          23,
                        )}
                        customInput={
                          <div className="p-2 text-sm">
                            {values?.start_date &&
                            !isSameMinute(
                              new Date(values?.start_date),
                              new Date(),
                            )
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
                        Notifications will be sent immediately if no specific
                        time is selected or if a past time is chosen.
                      </p>
                    </div>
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
                          startContent={
                            <p className="text-pd-gray-400">Subject:</p>
                          }
                          value={String(values?.title)}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          errorMessage={
                            touched?.title && errors?.title ? errors?.title : ""
                          }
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
                          id={`body`}
                          value={String(values?.body)}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          errorMessage={
                            touched?.body && errors?.body ? errors?.body : ""
                          }
                        />
                        <AiButton
                          title="Generate"
                          onClick={() =>
                            aiGeneratorModalController.openModal("body")
                          }
                          className="ml-3 mb-3 p-2 absolute top-28"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="">
                    <Divider />
                  </div>
                  <div className="flex flex-col justify-between pb-4 pt-3 md:flex-row">
                    <Link
                      data-cy="choose_notification_template"
                      onClick={() => {
                        setInitialState((initialState) => {
                          return {
                            ...initialState,
                            start_date: values?.start_date,
                            selectedSendTo: values.selectedSendTo,
                            selectedCustomerGroup: values.selectedCustomerGroup,
                          };
                        });
                        onChooseTemplate();
                      }}
                      className="cursor-pointer  text-sm text-[#2C6ECB]"
                    >
                      Choose from existing message templates
                    </Link>
                    <Link
                      isDisabled={!values?.title?.length || !values.body.length}
                      onClick={() => {
                        customerNotificationPreviewController.openModal({
                          title: values?.title,
                          body: values?.body,
                        });
                      }}
                      className="cursor-pointer  text-sm text-[#2C6ECB]"
                    >
                      Preview notification
                    </Link>
                  </div>
                </div>
              </Form>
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

      {customerNotificationPreviewController.isOpen && (
        <PreviewNotification
          controller={customerNotificationPreviewController}
        />
      )}
    </div>
  );
};

export default CreateNotification;
