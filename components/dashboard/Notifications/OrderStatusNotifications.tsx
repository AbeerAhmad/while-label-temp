import { Divider } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import type { FC } from "react";
import React, { useEffect, useState } from "react";

import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import Checkbox from "@/components/v2/Checkbox";
import InfoBanner from "@/components/v2/InfoBanner";
import Input from "@/components/v2/Input";
import TextArea from "@/components/v2/TextArea";
import {
  DEFAULT_PUSH_NOTIFICATIONS_TEXT,
  PUSH_NOTIFICATIONS_TITLE_DESCRIPTIONS,
} from "@/config/constants";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { Notifications, User } from "@/types";
import { getFromLocalStorage } from "@/utils";
import { NotificationsSchema } from "@/validations";
import AiModal from "@/components/AiModal";
import AiButton from "@/components/AiButton";
import useModal from "@/hooks/v2/useModal";

const initialState = {
  order_placed: {
    title: "",
    body: "",
  },
  order_in_progress: {
    title: "",
    body: "",
  },
  order_ready: {
    title: "",
    body: "",
  },
  order_completed: {
    title: "",
    body: "",
    auto_fulfillment_time_in_minutes: "",
  },
};
type ModalData = {
  key: string;
  value: string;
};

const OrderStatusNotifications: FC = () => {
  const [notifications, setNotifications] =
    useState<Notifications>(initialState);
  const [autoFulfill, setAutoFulfill] = useState(false);

  const { data: store } = useGetActiveStore();

  const updateStore = useUpdateStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const toast = useToast();

  const { hasPermission } = usePermissions(user);
  const aiGeneratorModalController = useModal<ModalData>();
  const updateOrderNotificationsPermissions = hasPermission(
    "orderStatusNotifications:update",
  );

  const submit = (
    values: typeof notifications,
    helpers: FormikHelpers<typeof notifications>,
  ) => {
    if (!updateOrderNotificationsPermissions) {
      toast.error(
        "Insufficient permission to update order status notifications",
      );
      return;
    }

    if (!autoFulfill) {
      delete values.order_completed.auto_fulfillment_time_in_minutes;
    }

    Object.entries(values).forEach(([k]) => {
      const validKeys = Object.keys(initialState);

      if (!validKeys.includes(k)) {
        delete (values as { [key: string]: any })[k];
      }
    });

    updateStore.mutate(
      { notifications: values },
      {
        onSuccess: () => {
          toast.success("Order status notifications updated successfully");
          helpers.resetForm({ values });
        },
        onSettled: () => {
          helpers.setSubmitting(false);
        },
      },
    );
  };

  useEffect(() => {
    setNotifications({
      ...DEFAULT_PUSH_NOTIFICATIONS_TEXT,
      ...(store?.notifications && store?.notifications),
    });

    setAutoFulfill(
      !!store?.notifications.order_completed?.auto_fulfillment_time_in_minutes,
    );
  }, [store]);

  return (
    <div>
      <Formik
        initialValues={notifications}
        onSubmit={submit}
        validateOnChange={true}
        validationSchema={NotificationsSchema}
        enableReinitialize
      >
        {({
          isSubmitting,
          values,
          touched,
          errors,
          handleChange,
          handleBlur,
          dirty,
          setFieldValue,
        }) => (
          <div className=" bg-white sm:p-0">
            <Accordion
              className="border-1 border-pd-gray-300"
              title={"Order status notifications"}
              showOpenAccordion={false}
              data-cy={"order_status_notifications"}
            >
              <Form>
                <div className="flex flex-col gap-4">
                  {Object.keys(initialState).map((key, index) => (
                    <div className="flex flex-col gap-4" key={index} id={key}>
                      <div className="w-full">
                        <div>
                          <h1 className="pb-1 text-lg font-medium">
                            {
                              PUSH_NOTIFICATIONS_TITLE_DESCRIPTIONS[
                                key as keyof Notifications
                              ].title
                            }
                          </h1>
                          <p className="pb-1 font-light">
                            {
                              PUSH_NOTIFICATIONS_TITLE_DESCRIPTIONS[
                                key as keyof Notifications
                              ].description
                            }
                          </p>
                        </div>
                        <div className=" flex w-full flex-col gap-10 md:flex-row">
                          <div className="flex w-full flex-col gap-2">
                            <h3>Message</h3>
                            <div className=" pb-2 pt-6 flex flex-col items-center gap-4 md:flex-row">
                              <Input
                                type="text"
                                name={`${key}.title`}
                                id={`${key}.title`}
                                dataCyKey={`input_${key}_title`}
                                startContent={
                                  <p className="text-pd-gray-400">Subject:</p>
                                }
                                isDisabled={
                                  !updateOrderNotificationsPermissions
                                }
                                value={String(
                                  values[key as keyof Notifications]?.title,
                                )}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                errorMessage={
                                  touched[key as keyof Notifications]?.title &&
                                  errors[key as keyof Notifications]?.title
                                    ? errors[key as keyof Notifications]?.title
                                    : ""
                                }
                                showCharCountIndicator
                                maxLength={48}
                                endContent={
                                  <AiButton
                                    onClick={() =>
                                      aiGeneratorModalController.openModal({
                                        key: key as keyof Notifications,
                                        value: "title",
                                      })
                                    } // Pass 'body' or any name here
                                    className="max-w-fit p-0 min-w-12 min-h-4 h-8"
                                  />
                                }
                              />
                            </div>
                            <div className=" pt-4 relative w-full">
                              <TextArea
                                type="text"
                                name={`${key}.body`}
                                id={`${key}.body`}
                                dataCyKey={`${key}_body`}
                                isDisabled={
                                  !updateOrderNotificationsPermissions
                                }
                                value={String(
                                  values[key as keyof Notifications]?.body,
                                )}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                errorMessage={
                                  touched[key as keyof Notifications]?.body &&
                                  errors[key as keyof Notifications]?.body
                                    ? errors[key as keyof Notifications]?.body
                                    : ""
                                }
                              />
                              <AiButton
                                title="Generate"
                                onClick={() =>
                                  aiGeneratorModalController.openModal({
                                    key: key as keyof Notifications,
                                    value: "body",
                                  })
                                } // Pass 'body' or any name here
                                className="ml-3 mb-3 p-2 absolute top-28"
                              />
                            </div>
                          </div>
                        </div>

                        {key === "order_completed" && (
                          <div className="mt-[10px]">
                            <div className="mb-1 flex items-center gap-1">
                              <Checkbox
                                isSelected={
                                  !!values.order_completed
                                    .auto_fulfillment_time_in_minutes
                                }
                                onClick={async () => {
                                  if (
                                    values.order_completed
                                      .auto_fulfillment_time_in_minutes
                                  ) {
                                    const obj = { ...values.order_completed };
                                    delete obj.auto_fulfillment_time_in_minutes;
                                    await setFieldValue("order_completed", obj);
                                    setAutoFulfill(false);
                                  } else {
                                    await setFieldValue("order_completed", {
                                      ...values.order_completed,
                                      auto_fulfillment_time_in_minutes: "5",
                                    });
                                    setAutoFulfill(true);
                                  }
                                }}
                              />
                              <span>Automatically mark order as picked up</span>
                              <Input
                                name={`${key}.auto_fulfillment_time_in_minutes`}
                                id={`${key}.auto_fulfillment_time_in_minutes`}
                                type="number"
                                className="w-[107px]"
                                disabled={
                                  !autoFulfill ||
                                  !updateOrderNotificationsPermissions
                                }
                                value={String(
                                  values[key]?.auto_fulfillment_time_in_minutes,
                                )}
                                onChange={handleChange}
                                onBlur={handleBlur}
                              />
                              <span> minutes after the prep time ends</span>
                            </div>
                            {touched[key]?.auto_fulfillment_time_in_minutes &&
                              errors[key]?.auto_fulfillment_time_in_minutes && (
                                <InfoBanner
                                  bannerVariant="error"
                                  iconColor="#D72C0D"
                                  iconVariant="diamondInfo"
                                  message={
                                    errors[key]
                                      ?.auto_fulfillment_time_in_minutes
                                  }
                                />
                              )}
                          </div>
                        )}
                      </div>
                      <Divider />
                    </div>
                  ))}
                  <div className="flex w-full flex-row-reverse">
                    <Button
                      type="submit"
                      radius="sm"
                      color="primary"
                      isLoading={isSubmitting}
                      isDisabled={
                        isSubmitting ||
                        !dirty ||
                        !updateOrderNotificationsPermissions
                      }
                      data-cy={"create_order_notification_submit"}
                    >
                      Save
                    </Button>
                  </div>
                </div>
              </Form>
            </Accordion>
            {aiGeneratorModalController.isOpen && (
              <AiModal
                controller={aiGeneratorModalController}
                onPromptChange={(generatedText: string) => {
                  if (aiGeneratorModalController.modalData) {
                    setFieldValue(
                      `${aiGeneratorModalController.modalData.key}.${aiGeneratorModalController.modalData.value}`,
                      generatedText,
                    );
                  }
                }}
              />
            )}
          </div>
        )}
      </Formik>
    </div>
  );
};

export default OrderStatusNotifications;
