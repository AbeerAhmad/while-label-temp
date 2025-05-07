import { Divider } from "@nextui-org/react";
import classNames from "classnames";
import { Form, Formik, FormikHelpers } from "formik";
import type { ChangeEvent, FC } from "react";
import React, { Fragment, useEffect, useState } from "react";

import FileUploadInput from "@/components/v2/FileUploadInput";
import TextArea from "@/components/v2/TextArea";
import {
  DEFAULT_SUBSCRIPTION_TEXTS,
  IMAGE_DIMENSIONS,
  MAX_IMAGE_SIZE,
  UPLOAD_TYPES,
} from "@/config/constants";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useFileUpload from "@/hooks/useFileUpload";

import sessionConfig from "../../../config/session";
import { useAdvanceLayout } from "../../../hooks/useAdvanceLayout";
import usePermissions from "../../../hooks/v2/usePermissions";
import useToast from "../../../hooks/v2/useToast";
import { User } from "../../../types";
import { AdvanceLayoutThemeType } from "../../../types/Store";
import { getErrorMessage, getFromLocalStorage } from "../../../utils";
import { updateObject } from "../../../utils/updateObject";
import { LoaderCustomizationSchema } from "../../../validations/appCustomization";
import Title from "../../PageHeader";
import Spacer from "../../Spacer";
import Accordion from "../../v2/Accordion";
import Input from "../../v2/Input";
import AccordionTitle from "./AccordionTitle";
import AiButton from "@/components/AiButton";
import useModal from "@/hooks/v2/useModal";
import AiModal from "@/components/AiModal";

type AdvanceSubscriptionTextCustomizationType = {
  make_subscription_text: {
    image_url: string;
    heading: string;
    body: string;
  };
};

const initialData: AdvanceSubscriptionTextCustomizationType = {
  make_subscription_text: {
    image_url: "",
    heading: "",
    body: "",
  },
};
type DataType = {
  label: string;
  value: any;
};

const MakeSubscriptionText: FC = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store } = useGetActiveStore();
  const aiGeneratorModalController = useModal<DataType>();
  const updateStore = useUpdateStore();
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  const { setTheme, theme } = useAdvanceLayout();
  const [initialValues, setInitialValues] =
    useState<AdvanceSubscriptionTextCustomizationType>(initialData);
  const toast = useToast();
  const { hasPermission } = usePermissions(user);
  const updateSubscriptionTextPermissions = hasPermission("theme:update");

  const submit = (
    values: AdvanceSubscriptionTextCustomizationType,
    helpers: FormikHelpers<AdvanceSubscriptionTextCustomizationType>,
  ) => {
    if (!updateSubscriptionTextPermissions) {
      toast.error(
        "Insufficient permission to update the subscription text settings",
      );
    }
    try {
      const updatedValue = updateObject(
        theme,
        "components.make_subscription_text",
        values.make_subscription_text,
      ) as AdvanceLayoutThemeType;

      updateStore.mutate(
        {
          theme: updatedValue,
        },
        {
          onSuccess: () => {
            toast.success("Subscription text updated successfully");
            helpers.resetForm({ values });
          },
          onSettled: () => {
            helpers.setSubmitting(false);
          },
        },
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  useEffect(() => {
    const subscription =
      store?.theme?.components?.make_subscription_text || null;
    if (subscription) {
      setInitialValues({
        make_subscription_text: subscription,
      });
    } else {
      const defaultData = {
        ...DEFAULT_SUBSCRIPTION_TEXTS?.make_subscription_text,
        image_url: "",
      };
      setInitialValues({
        make_subscription_text: defaultData,
      });
      setTheme("components.make_subscription_text", defaultData);
    }
  }, [store]);
  const upload = useFileUpload({
    mimeTypes: ["image/png", "image/jpg", "image/jpeg"],
    maxSize: MAX_IMAGE_SIZE,
    maxDimension: IMAGE_DIMENSIONS.IMAGE_BACKGROUND,
  });
  return (
    <div className="hideScrollBar flex h-full flex-col gap-3 overflow-y-auto bg-white sm:p-0">
      <Title
        content="Set your subscription page texts"
        className={classNames("text-xl font-medium text-[#202223] leading-6")}
      />
      <Title
        content="Customize the texts on the subscription page of your mobile app."
        className={classNames("!text-sm font-normal text-[#202223] leading-6")}
      />
      <Spacer height={10} mdheight={30} />
      <Formik
        initialValues={initialValues}
        onSubmit={submit}
        validateOnChange={true}
        validationSchema={LoaderCustomizationSchema}
        enableReinitialize
      >
        {({
          values,
          touched,
          errors,
          handleChange,
          handleBlur,
          setValues,
          setFieldValue,
        }) => (
          <Fragment>
            <Form>
              <div className="flex items-center justify-between pb-3">
                <p className="text-sm font-semibold">Background image</p>
                <p
                  role="presentation"
                  className="text-sm text-[#2C6ECB]"
                  onClick={() => {
                    void setValues({
                      make_subscription_text: {
                        ...values.make_subscription_text,
                        image_url: "",
                      },
                    });
                    setTheme(
                      "components.make_subscription_text",
                      DEFAULT_SUBSCRIPTION_TEXTS?.make_subscription_text,
                    );
                    toast.success("Reset successful. Save your changes");
                  }}
                >
                  Reset
                </p>
              </div>
              <FileUploadInput
                store_id={store?.store_id}
                type={UPLOAD_TYPES.CUSTOM_VERTICAL}
                upload={upload}
                dimension={IMAGE_DIMENSIONS.IMAGE_BACKGROUND}
                handleChange={(url) => {
                  void setValues({
                    make_subscription_text: {
                      ...DEFAULT_SUBSCRIPTION_TEXTS?.make_subscription_text,
                      image_url: url,
                    },
                  });
                  setTheme("components.make_subscription_text.image_url", url);
                }}
                value={
                  theme?.components?.make_subscription_text?.image_url ?? ""
                }
                showChangeImage
                isDisabled={!updateSubscriptionTextPermissions}
                showCropper
              />
              <Spacer height={10} mdheight={30} />

              <Accordion
                showOpenAccordion={false}
                contentClass="px-0"
                textValue="Subscription text"
                baseClass="!py-1"
                onSelectionChange={() => {
                  setIsAccordionOpen(!isAccordionOpen);
                }}
                title={
                  <AccordionTitle
                    title="Text"
                    isAccordionOpen={isAccordionOpen}
                    handleReset={() => {
                      const data = {
                        ...DEFAULT_SUBSCRIPTION_TEXTS?.make_subscription_text,
                        image_url: values?.make_subscription_text?.image_url,
                      };
                      void setValues({
                        make_subscription_text: data,
                      });
                      setTheme("components.make_subscription_text", data);
                      toast.success("Reset successful. Save your changes");
                    }}
                  />
                }
              >
                <Divider className="m-auto w-[90%]" />
                <div className="p-5">
                  <div className="flex flex-col gap-2">
                    <div className=" pb-2 pt-6 flex flex-col items-center gap-4 md:flex-row">
                      <Input
                        type="text"
                        name={`make_subscription_text.heading`}
                        id={`make_subscription_text.heading`}
                        label="Heading"
                        placeholder="subscription heading"
                        isDisabled={!updateSubscriptionTextPermissions}
                        value={String(values?.make_subscription_text?.heading)}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setTheme(
                            "components.make_subscription_text.heading",
                            e.target.value,
                          );
                          handleChange(e);
                        }}
                        onBlur={handleBlur}
                        errorMessage={
                          touched?.make_subscription_text?.heading &&
                          errors?.make_subscription_text?.heading
                            ? errors?.make_subscription_text?.heading
                            : ""
                        }
                        showCharCountIndicator
                        maxLength={60}
                        endContent={
                          <AiButton
                            onClick={() =>
                              aiGeneratorModalController.openModal({
                                label: "make_subscriptiom_text",
                                value: "heading",
                              })
                            }
                            className="max-w-fit p-0 min-w-12 min-h-4 h-8"
                          />
                        }
                      />
                    </div>
                    <div className=" pt-4 relative w-full">
                      <TextArea
                        type="text"
                        name={`make_subscription_text.body`}
                        id={`make_subscription_text.body`}
                        label="Body"
                        placeholder="subscription description"
                        isDisabled={!updateSubscriptionTextPermissions}
                        value={String(values?.make_subscription_text?.body)}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setTheme(
                            "components.make_subscription_text.body",
                            e.target.value,
                          );
                          handleChange(e);
                        }}
                        onBlur={handleBlur}
                        errorMessage={
                          touched?.make_subscription_text?.body &&
                          errors?.make_subscription_text?.body
                            ? errors?.make_subscription_text?.body
                            : ""
                        }
                        maxLength={200}
                        showCharCountIndicator
                      />
                      <AiButton
                        title="Generate"
                        onClick={() =>
                          aiGeneratorModalController.openModal({
                            label: "make_subscriptiom_text",
                            value: "body",
                          })
                        }
                        className="ml-3 mb-3 p-2 absolute top-36"
                      />
                    </div>
                  </div>
                </div>
              </Accordion>
            </Form>
            {aiGeneratorModalController.isOpen && (
              <AiModal
                controller={aiGeneratorModalController}
                onPromptChange={(generatedText: string) => {
                  setFieldValue(
                    `${aiGeneratorModalController.modalData.label}.${aiGeneratorModalController.modalData.value}`,
                    generatedText,
                  );
                }}
              />
            )}
          </Fragment>
        )}
      </Formik>
    </div>
  );
};

export default MakeSubscriptionText;
