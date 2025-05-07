import { Form, Formik } from "formik";
import React, { ChangeEvent, FC, useState } from "react";

import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import TextArea from "@/components/v2/TextArea";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { PageLayout, User } from "@/types";
import { getFromLocalStorage } from "@/utils";
import { smsTemplateSchema } from "@/validations";
import AiButton from "@/components/AiButton";
import useModal from "@/hooks/v2/useModal";
import AiModal from "@/components/AiModal";

const Sms: FC & PageLayout = () => {
  const { data: store } = useGetActiveStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const toast = useToast();
  const { hasPermission } = usePermissions(user);
  const updateSmsPermissions = hasPermission("sms:update");
  const updateStore = useUpdateStore();
  const [message, setMessage] = useState(
    store?.sms_templates?.verification_sms || "",
  );
  const aiGeneratorModalController = useModal();

  const defaultMessage = `Your ${
    store?.name ?? ""
  } verification code is: {code}`;

  const handleSubmit = (values: { message: string }) => {
    if (!updateSmsPermissions) {
      return toast.error("You don't have permission to update SMS");
    }

    updateStore.mutate(
      {
        sms_templates: {
          ...store?.sms_templates,
          verification_sms: values.message,
        },
      },
      {
        onSuccess: () => {
          toast.success("SMS updated successfully");
        },
      },
    );
  };

  return (
    <div className="p-4">
      <h3 className="pb-4 text-xl font-semibold">SMS</h3>

      <div className="flex flex-col gap-6">
        <Formik
          initialValues={{
            message,
          }}
          onSubmit={handleSubmit}
          validationSchema={smsTemplateSchema}
          enableReinitialize
          validateOnChange
        >
          {({ errors, handleChange, values, setFieldValue }) => (
            <>
              <Form>
                <Accordion
                  baseClass="bg-white rounded-[0.75rem] p-0 m-0"
                  title="Verification code SMS"
                >
                  <div className="flex flex-col gap-2 pt-3">
                    <div className="flex justify-end">
                      <Button
                        onClick={() => {
                          void setFieldValue("message", defaultMessage);
                        }}
                        variant="bordered"
                        color="default"
                      >
                        Default message
                      </Button>
                    </div>
                    <div className=" pt-4 relative w-full">
                      <TextArea
                        label={"Message"}
                        name="message"
                        value={values.message}
                        errorMessage={errors.message}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          handleChange(e);
                          setMessage(e.target.value);
                        }}
                      />
                      <AiButton
                        title="Generate"
                        onClick={() =>
                          aiGeneratorModalController.openModal("message")
                        }
                        className="ml-3 mb-3 p-2 absolute top-36"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                      {!values.message.includes("{code}") && (
                        <>
                          <h1>Insert:</h1>
                          <Button
                            onClick={() => {
                              void setFieldValue(
                                "message",
                                (values.message += "{code}"),
                              );
                            }}
                            variant="bordered"
                            color="default"
                          >
                            code
                          </Button>
                        </>
                      )}
                    </div>
                    <div className="flex w-full justify-end">
                      <Button
                        type="submit"
                        isLoading={updateStore.isPending}
                        isDisabled={
                          !updateSmsPermissions || updateStore.isPending
                        }
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                </Accordion>
              </Form>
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
            </>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default Sms;
