import { Form, Formik, FormikHelpers } from "formik";
import React, { FC, Fragment, useState } from "react";

import { useCreateMerchantNotifications } from "@/hooks/mutations/admin/merchantNotifications/useMerchantNotificationsMutation";
import { Store } from "@/types";
import { ModalHook } from "@/types/UseModal";
import { MerchantNotificationsSchema } from "@/validations";

import Checkbox from "../v2/Checkbox";
import Input from "../v2/Input";
import Modal from "../v2/Modal";
import Select from "../v2/Select";
import TextArea from "../v2/TextArea";
import AiButton from "../AiButton";
import useModal from "@/hooks/v2/useModal";
import AiModal from "../AiModal";

type props = {
  merchantNotificationController: ModalHook<{ store: Store }>;
};
type SeverityType = "normal" | "warning" | "alert";
const SendAdminNotification: FC<props> = ({
  merchantNotificationController,
}) => {
  const [initialData] = useState({
    title: "",
    body: "",
    sendToAllStores: false,
    severity: "normal" as SeverityType,
  });

  const createMerchantNotification = useCreateMerchantNotifications();
  const aiGeneratorModalController = useModal<string>();
  const submit = (
    values: typeof initialData,
    helpers: FormikHelpers<typeof initialData>,
  ) => {
    helpers.setSubmitting(true);
    createMerchantNotification.mutate(
      {
        title: values.title,
        body: values.body,
        store_id: values.sendToAllStores
          ? null
          : merchantNotificationController.modalData?.store?.store_id,
        all_stores: values.sendToAllStores,
        severity: values.severity,
        show_at: new Date(), // always send the notification immediately
      },
      {
        onSuccess: () => {
          merchantNotificationController.closeModal();
        },
        onSettled: () => {
          helpers.setSubmitting(false);
        },
      },
    );
  };

  return (
    <>
      <Formik
        validationSchema={MerchantNotificationsSchema}
        initialValues={initialData}
        onSubmit={submit}
        validateOnChange
        enableReinitialize
      >
        {({
          values,
          touched,
          errors,
          handleChange,
          handleBlur,
          setFieldValue,
          handleSubmit,
          isSubmitting,
          dirty,
        }) => (
          <Fragment>
            <Modal
              onOpen={merchantNotificationController.openModal}
              isOpen={merchantNotificationController.isOpen}
              onOpenChange={merchantNotificationController.onOpenChange}
              onClose={merchantNotificationController.closeModal}
              showOpenButton={false}
              successButtonLoader={isSubmitting}
              size="3xl"
              scrollBehavior="inside"
              placement="center"
              title={`Send notification to ${
                values.sendToAllStores
                  ? "all stores"
                  : (merchantNotificationController?.modalData?.store.name ??
                    "")
              }`}
              successButtonLabel="Send"
              closeButtonLabel="Cancel"
              isDisabled={isSubmitting || !dirty}
              handleSubmit={handleSubmit}
            >
              <Form>
                <div className="flex flex-col gap-4">
                  <div className=" pb-2 pt-6 flex flex-col items-center gap-4 md:flex-row">
                    <Input
                      type="text"
                      name={`title`}
                      id={`title`}
                      label={"Title"}
                      placeholder="Enter notification title"
                      maxLength={50}
                      showCharCountIndicator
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
                      label="Body"
                      value={String(values?.body)}
                      placeholder="Message notification message"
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
                  <Select
                    id="severity"
                    name="severity"
                    label="Severity"
                    placeholder="Select"
                    disallowEmptySelection
                    data={[
                      { key: "normal", value: "normal", label: "Normal" },
                      { key: "warning", value: "warning", label: "Warning" },
                      { key: "alert", value: "alert", label: "Alert" },
                    ]}
                    onChange={async (e) => {
                      await setFieldValue("severity", e.target.value);
                    }}
                    errorMessage={
                      touched.severity && errors.severity ? errors.severity : ""
                    }
                    value={values.severity}
                    selectedKeys={[values?.severity]}
                    defaultSelectedKeys={["normal"]}
                  />

                  <Checkbox
                    isSelected={values.sendToAllStores}
                    onValueChange={(value) => {
                      void setFieldValue("sendToAllStores", value);
                    }}
                  >
                    Send this to all active stores
                  </Checkbox>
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
    </>
  );
};

export default SendAdminNotification;
