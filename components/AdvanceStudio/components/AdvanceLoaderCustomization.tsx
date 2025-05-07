import { Divider } from "@nextui-org/react";
import classNames from "classnames";
import { Form, Formik, FormikHelpers } from "formik";
import type { ChangeEvent, FC } from "react";
import React, { Fragment, useEffect, useState } from "react";

import { DEFAULT_LOADER_TEXTS } from "@/config/constants";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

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
import AiModal from "@/components/AiModal";
import useModal from "@/hooks/v2/useModal";

type AdvanceLoaderCustomizationType = {
  checkout: {
    order_calculation: string;
    payment_processing: string;
  };
};
type DataType = {
  label: string;
  value: any;
};

const initialData: AdvanceLoaderCustomizationType = {
  checkout: {
    order_calculation: "",
    payment_processing: "",
  },
};

const AdvanceLoaderCustomization: FC = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  const { setTheme, theme } = useAdvanceLayout();
  const [initialValues, setInitialValues] =
    useState<AdvanceLoaderCustomizationType>(initialData);
  const toast = useToast();
  const { hasPermission } = usePermissions(user);
  const updateLoaderPermissions = hasPermission("theme:update");
  const aiGeneratorModalController = useModal<DataType>();
  const submit = (
    values: AdvanceLoaderCustomizationType,
    helpers: FormikHelpers<AdvanceLoaderCustomizationType>,
  ) => {
    if (!updateLoaderPermissions) {
      toast.error("Insufficient permission to update the loader text settings");
    }
    try {
      const updatedValue = updateObject(
        theme,
        "components.loader.checkout",
        values.checkout,
      ) as AdvanceLayoutThemeType;

      updateStore.mutate(
        {
          theme: updatedValue,
        },
        {
          onSuccess: () => {
            toast.success("Loader setting updated successfully");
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
    const loader = store?.theme?.components?.loader;
    if (loader?.checkout) {
      setInitialValues({
        checkout: {
          order_calculation: loader?.checkout?.order_calculation ?? "",
          payment_processing: loader?.checkout?.payment_processing ?? "",
        },
      });
    }
  }, [store]);

  return (
    <div className="bg-white sm:p-0">
      <Title
        content="Set your loader text"
        className={classNames("text-xl font-medium text-[#202223] leading-6")}
      />
      <Title
        content="Define suitable text content for the loaders within your app."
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
          setFieldValue,
          setValues,
        }) => (
          <Fragment>
            <Form>
              <Accordion
                showOpenAccordion={false}
                contentClass="px-0"
                textValue="Checkout loader"
                baseClass="!py-1"
                onSelectionChange={() => {
                  setIsAccordionOpen(!isAccordionOpen);
                }}
                title={
                  <AccordionTitle
                    title="Checkout loader"
                    isAccordionOpen={isAccordionOpen}
                    handleReset={() => {
                      void setValues({
                        ...DEFAULT_LOADER_TEXTS,
                      });
                      setTheme("components.loader", DEFAULT_LOADER_TEXTS);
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
                        data-cy="order_loader_text"
                        type="text"
                        name={`checkout.order_calculation`}
                        id={`checkout.order_calculation`}
                        label="Payment Processing loader text"
                        placeholder="Calculating your order"
                        isDisabled={!updateLoaderPermissions}
                        value={String(values?.checkout?.payment_processing)}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setTheme(
                            "components.loader.checkout.order_calculation",
                            e.target.value,
                          );
                          handleChange(e);
                        }}
                        onBlur={handleBlur}
                        errorMessage={
                          touched?.checkout?.order_calculation &&
                          errors?.checkout?.order_calculation
                            ? errors?.checkout?.order_calculation
                            : ""
                        }
                        showCharCountIndicator
                        maxLength={50}
                        endContent={
                          <AiButton
                            onClick={() =>
                              aiGeneratorModalController.openModal({
                                label: "checkout",
                                value: "payment_processing",
                              })
                            }
                            className="max-w-fit p-0 min-w-12 min-h-4 h-8 "
                          />
                        }
                      />
                    </div>{" "}
                    <div className=" pb-2 pt-6 flex flex-col items-center gap-4 md:flex-row">
                      <Input
                        data-cy="order_loader_text"
                        type="text"
                        name={`checkout.order_calculation`}
                        id={`checkout.order_calculation`}
                        label="Order calculation loader text"
                        placeholder="Calculating your order"
                        isDisabled={!updateLoaderPermissions}
                        value={String(values?.checkout?.order_calculation)}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setTheme(
                            "components.loader.checkout.order_calculation",
                            e.target.value,
                          );
                          handleChange(e);
                        }}
                        onBlur={handleBlur}
                        errorMessage={
                          touched?.checkout?.order_calculation &&
                          errors?.checkout?.order_calculation
                            ? errors?.checkout?.order_calculation
                            : ""
                        }
                        showCharCountIndicator
                        maxLength={50}
                        endContent={
                          <AiButton
                            onClick={() =>
                              aiGeneratorModalController.openModal({
                                label: "checkout",
                                value: "order_calculation",
                              })
                            }
                            className="max-w-fit p-0 min-w-12 min-h-4 h-8"
                          />
                        }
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

export default AdvanceLoaderCustomization;
