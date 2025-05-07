import { Divider, Tab } from "@nextui-org/react";
import classNames from "classnames";
import { Form, Formik, FormikHelpers } from "formik";
import type { ChangeEvent, FC } from "react";
import React, { Fragment, useEffect, useState } from "react";

import { DEFAULT_FULFILLMENT_TEXT } from "@/config/constants";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

import sessionConfig from "../../../config/session";
import { useAdvanceLayout } from "../../../hooks/useAdvanceLayout";
import usePermissions from "../../../hooks/v2/usePermissions";
import useToast from "../../../hooks/v2/useToast";
import { User } from "../../../types";
import {
  AdvanceLayoutThemeType,
  FulfillmentInstructionType,
} from "../../../types/Store";
import { getErrorMessage, getFromLocalStorage } from "../../../utils";
import { updateObject } from "../../../utils/updateObject";
import { FulfillmentInstructionCustomizationSchema } from "../../../validations/appCustomization";
import Title from "../../PageHeader";
import Spacer from "../../Spacer";
import Accordion from "../../v2/Accordion";
import Input from "../../v2/Input";
import Tabs from "../../v2/Tabs";
import TextArea from "../../v2/TextArea";
import AccordionTitle from "./AccordionTitle";
import AiModal from "@/components/AiModal";
import AiButton from "@/components/AiButton";
import useModal from "@/hooks/v2/useModal";

const initialData: FulfillmentInstructionType = {
  pickup: {
    heading: "",
    body: "",
  },
  delivery: {
    heading: "",
    body: "",
  },
  shipping: {
    heading: "",
    body: "",
  },
};

const AdvanceFulfillmentInstructionCustomization: FC = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  const { setTheme, theme } = useAdvanceLayout();
  const [initialValues, setInitialValues] =
    useState<FulfillmentInstructionType>(initialData);

  const toast = useToast();
  const { hasPermission } = usePermissions(user);
  const updateFulfillmentInstructionsPermissions =
    hasPermission("theme:update");
  const submit = (
    values: FulfillmentInstructionType,
    helpers: FormikHelpers<FulfillmentInstructionType>,
  ) => {
    if (!updateFulfillmentInstructionsPermissions) {
      toast.error(
        "Insufficient permission to update the fulfillment instructions settings",
      );
    }

    try {
      const updatedValue = updateObject(
        theme,
        "components.fulfillment_instructions",
        values,
      ) as AdvanceLayoutThemeType;

      updateStore.mutate(
        {
          theme: updatedValue,
        },

        {
          onSuccess: () => {
            toast.success("Fulfillment Instruction updated successfully");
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
    if (store) {
      if (store.theme?.components?.fulfillment_instructions) {
        setInitialValues(store.theme?.components?.fulfillment_instructions);
      }
    }
  }, [store]);
  type DataType = {
    label: string;
    value: any;
  };
  const aiGeneratorModalController = useModal<DataType>();

  return (
    <div className="bg-white sm:p-0">
      <Title
        content="Set your fulfillment instructions"
        className={classNames("text-xl font-medium text-[#202223] leading-6")}
      />
      <Title
        content="Provide your customers with accurate instructions on how to fulfill their orders after purchasing through your app."
        className={classNames("!text-sm font-normal text-[#202223] leading-6")}
      />
      <Spacer height={10} mdheight={30} />
      <Formik
        initialValues={initialValues}
        onSubmit={submit}
        validateOnChange={true}
        validationSchema={FulfillmentInstructionCustomizationSchema}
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
              <Accordion
                showOpenAccordion={false}
                contentClass="px-0"
                textValue="Instructions"
                baseClass="!py-1"
                onSelectionChange={() => {
                  setIsAccordionOpen(!isAccordionOpen);
                }}
                title={
                  <AccordionTitle
                    title="Instructions"
                    isAccordionOpen={isAccordionOpen}
                    handleReset={() => {
                      const initialData = {
                        ...DEFAULT_FULFILLMENT_TEXT,
                        shipping: {
                          heading: "",
                          body: "",
                        },
                      };
                      void setValues(initialData);
                      setTheme(
                        "components.fulfillment_instructions",
                        initialData,
                      );
                      toast.success("Reset successful. Save your changes");
                    }}
                  />
                }
              >
                <Divider className="m-auto w-[90%]" />
                <div className="mt-4 flex flex-col gap-2 px-4">
                  <Tabs baseClass="w-full pt-2">
                    <Tab title="Pickup" key={"Pickup"}>
                      <div className="flex flex-col gap-2">
                        <div className=" pb-2 pt-6 flex flex-col items-center gap-4 md:flex-row">
                          <Input
                            data-cy="pickup_heading"
                            type="text"
                            name={`pickup.heading`}
                            id={`pickup.heading`}
                            label="Heading"
                            placeholder="Pick up in store"
                            isDisabled={
                              !updateFulfillmentInstructionsPermissions
                            }
                            value={String(values?.pickup?.heading)}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                              setTheme(
                                "components.fulfillment_instructions.pickup.heading",
                                e.target.value,
                              );
                              handleChange(e);
                            }}
                            onBlur={handleBlur}
                            errorMessage={
                              touched?.pickup?.heading &&
                              errors?.pickup?.heading
                                ? errors?.pickup?.heading
                                : ""
                            }
                            showCharCountIndicator
                            maxLength={40}
                            endContent={
                              <AiButton
                                onClick={() =>
                                  aiGeneratorModalController.openModal({
                                    label: "pickup",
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
                            data-cy="pickup_body"
                            type="text"
                            name={`pickup.body`}
                            id={`pickup.body`}
                            label="Body"
                            placeholder="Head to the counter in-store and ask the barista for your order. State your name for proper identification."
                            isDisabled={
                              !updateFulfillmentInstructionsPermissions
                            }
                            value={String(values?.pickup?.body)}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                              setTheme(
                                "components.fulfillment_instructions.pickup.body",
                                e.target.value,
                              );
                              handleChange(e);
                            }}
                            onBlur={handleBlur}
                            errorMessage={
                              touched?.pickup?.body && errors?.pickup?.body
                                ? errors?.pickup?.body
                                : ""
                            }
                          />
                          <AiButton
                            title="Generate"
                            onClick={() =>
                              aiGeneratorModalController.openModal({
                                label: "pickup",
                                value: "body",
                              })
                            }
                            className="ml-3 mb-3 p-2 absolute top-36"
                          />
                        </div>
                      </div>
                    </Tab>
                    <Tab
                      title="Delivery"
                      key={"Delivery"}
                      data-cy="delivery_tab"
                    >
                      <div className="flex flex-col gap-2">
                        <div className=" pb-2 pt-6 flex flex-col items-center gap-4 md:flex-row">
                          <Input
                            data-cy="delivery_heading"
                            type="text"
                            name={`delivery.heading`}
                            id={`delivery.heading`}
                            label="Heading"
                            placeholder="Order on it's way"
                            isDisabled={
                              !updateFulfillmentInstructionsPermissions
                            }
                            value={String(values?.delivery?.heading)}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                              setTheme(
                                "components.fulfillment_instructions.delivery.heading",
                                e.target.value,
                              );
                              handleChange(e);
                            }}
                            onBlur={handleBlur}
                            errorMessage={
                              touched?.delivery?.heading &&
                              errors?.delivery?.heading
                                ? errors?.delivery?.heading
                                : ""
                            }
                            showCharCountIndicator
                            maxLength={40}
                            endContent={
                              <AiButton
                                onClick={() =>
                                  aiGeneratorModalController.openModal({
                                    label: "delivery",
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
                            data-cy="delivery_body"
                            type="text"
                            name={`delivery.body`}
                            id={`delivery.body`}
                            label="Body"
                            placeholder="Kindly ensure that you are available at the provided delivery address."
                            isDisabled={
                              !updateFulfillmentInstructionsPermissions
                            }
                            value={String(values?.delivery?.body)}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                              setTheme(
                                "components.fulfillment_instructions.delivery.body",
                                e.target.value,
                              );
                              handleChange(e);
                            }}
                            onBlur={handleBlur}
                            errorMessage={
                              touched?.delivery?.body && errors?.delivery?.body
                                ? errors?.delivery?.body
                                : ""
                            }
                          />
                          <AiButton
                            title="Generate"
                            onClick={() =>
                              aiGeneratorModalController.openModal({
                                label: "delivery",
                                value: "body",
                              })
                            }
                            className="ml-3 mb-3 p-2 absolute top-36"
                          />
                        </div>
                      </div>
                    </Tab>
                  </Tabs>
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

export default AdvanceFulfillmentInstructionCustomization;
