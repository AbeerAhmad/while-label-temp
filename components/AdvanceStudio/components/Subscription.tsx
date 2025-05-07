import { Divider } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import type { ChangeEvent, FC } from "react";
import React, { useEffect, useState } from "react";

import { DEFAULT_APP_TEXT_SUBSCRIPTION } from "@/config/constants";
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
import { SubscriptionCustomizationSchema } from "../../../validations/advanceLayout";
import Accordion from "../../v2/Accordion";
import Input from "../../v2/Input";
import AccordionTitle from "./AccordionTitle";

type SubscriptionTextType = {
  subscription: {
    label_text: string;
  };
};

const initialData: SubscriptionTextType = {
  subscription: {
    label_text: "",
  },
};

const Subscription: FC = () => {
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const theme_subscription = store?.theme.components.subscription;

  const [initialValues, setInitialValues] =
    useState<SubscriptionTextType>(initialData);
  const toast = useToast();
  const { hasPermission } = usePermissions(user);
  const updateAppTextsPermissions = hasPermission("theme:update");
  const { setTheme, theme } = useAdvanceLayout();

  const submit = (
    values: SubscriptionTextType,
    helpers: FormikHelpers<SubscriptionTextType>,
  ) => {
    if (!updateAppTextsPermissions) {
      toast.error("Insufficient permission to update subscription");
      return;
    }

    try {
      const updatedValue = updateObject(
        theme,
        "components.subscription",
        values.subscription,
      ) as AdvanceLayoutThemeType;
      updateStore.mutate(
        {
          theme: updatedValue,
        },
        {
          onSuccess: () => {
            toast.success("Theme subscription updated successfully");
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
      setInitialValues({
        subscription: {
          label_text: theme_subscription?.label_text ?? "",
        },
      });
    }
  }, [store]);

  return (
    <div className="bg-white sm:p-0">
      <Formik
        initialValues={initialValues}
        onSubmit={submit}
        validateOnChange={true}
        validationSchema={SubscriptionCustomizationSchema}
        enableReinitialize
      >
        {({ values, touched, errors, handleChange, handleBlur, setValues }) => (
          <Accordion
            showOpenAccordion={false}
            textValue="Greetings"
            onSelectionChange={() => {
              setIsAccordionOpen(!isAccordionOpen);
            }}
            contentClass="px-0"
            baseClass="!py-1"
            title={
              <AccordionTitle
                title="Subscription"
                description="This section displays your promoted subscription."
                isAccordionOpen={isAccordionOpen}
                handleReset={() => {
                  void setValues({
                    subscription: {
                      ...DEFAULT_APP_TEXT_SUBSCRIPTION,
                    },
                  });
                  setTheme(
                    "components.subscription",
                    DEFAULT_APP_TEXT_SUBSCRIPTION,
                  );
                  toast.success("Reset successful. Save your changes");
                }}
              />
            }
            triggerClass="items-start"
          >
            <Divider className="m-auto w-[90%]" />
            <Form>
              <div className="flex flex-col gap-5 p-5">
                <Input
                  type="text"
                  name={`subscription.label_text`}
                  id={`subscription.label_text`}
                  label="Subscription"
                  placeholder="Subscribe and save"
                  descriptionClass="text-sm font-normal"
                  isDisabled={!updateAppTextsPermissions}
                  value={String(values?.subscription.label_text)}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    setTheme(
                      "components.subscription.label_text",
                      e.target.value,
                    );
                    handleChange(e);
                  }}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.subscription?.label_text &&
                    errors?.subscription?.label_text
                      ? errors?.subscription?.label_text
                      : ""
                  }
                />
              </div>
            </Form>
          </Accordion>
        )}
      </Formik>
    </div>
  );
};

export default Subscription;
