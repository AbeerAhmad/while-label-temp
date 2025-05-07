import { Divider } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import type { ChangeEvent, FC } from "react";
import React, { useEffect, useState } from "react";

import { DEFAULT_APP_TEXT_GREETINGS } from "@/config/constants";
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
import { GreetingCustomizationSchema } from "../../../validations/advanceLayout";
import Accordion from "../../v2/Accordion";
import Input from "../../v2/Input";
import AccordionTitle from "./AccordionTitle";

type GreetingTextType = {
  greeting: {
    morning: string;
    afternoon: string;
    evening: string;
    night: string;
  };
};

const initialData: GreetingTextType = {
  greeting: {
    evening: "",
    morning: "",
    afternoon: "",
    night: "",
  },
};

const Greetings: FC = () => {
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const { setTheme, theme } = useAdvanceLayout();
  const theme_greeting = store?.theme.components.greeting;
  const { hasPermission } = usePermissions(user);
  const [initialValues, setInitialValues] =
    useState<GreetingTextType>(initialData);
  const updateAppTextsPermissions = hasPermission("theme:update");
  const toast = useToast();

  const submit = (
    values: GreetingTextType,
    helpers: FormikHelpers<GreetingTextType>,
  ) => {
    if (!updateAppTextsPermissions) {
      toast.error("Insufficient permission to update greeting settings");
      return;
    }
    try {
      const updatedValue = updateObject(theme, "components.greeting", {
        ...values.greeting,
      }) as AdvanceLayoutThemeType;
      updateStore.mutate(
        {
          theme: updatedValue,
        },
        {
          onSuccess: () => {
            toast.success("Theme greeting updated successfully");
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
        greeting: {
          morning: theme_greeting?.morning ?? "",
          afternoon: theme_greeting?.afternoon ?? "",
          evening: theme_greeting?.evening ?? "",
          night: theme_greeting?.night ?? "",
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
        validationSchema={GreetingCustomizationSchema}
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
                title="Greetings"
                description=" This section is dynamic, implying that the salutation changes based on the time of day."
                isAccordionOpen={isAccordionOpen}
                handleReset={() => {
                  void setValues({
                    greeting: {
                      ...DEFAULT_APP_TEXT_GREETINGS,
                    },
                  });
                  setTheme("components.greeting", DEFAULT_APP_TEXT_GREETINGS);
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
                  name={`greeting.morning`}
                  id={`greeting.morning`}
                  label="Morning greeting"
                  placeholder="Good Morning"
                  description="This will be used between the hours of 12:00 AM and 11:59 AM"
                  descriptionClass="text-sm font-normal"
                  isDisabled={!updateAppTextsPermissions}
                  value={String(values?.greeting?.morning)}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    setTheme("components.greeting.morning", e.target.value);
                    handleChange(e);
                  }}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.greeting?.morning && errors?.greeting?.morning
                      ? errors?.greeting?.morning
                      : ""
                  }
                  maxLength={15}
                  showCharCountIndicator
                />
                <Input
                  type="text"
                  name={`greeting.afternoon`}
                  id={`greeting.afternoon`}
                  label="Afternoon greeting"
                  placeholder="Good Afternoon"
                  description="This will be used between the hours of 12:00 PM and 4:59 PM"
                  isDisabled={!updateAppTextsPermissions}
                  value={String(values?.greeting?.afternoon)}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    setTheme("components.greeting.afternoon", e.target.value);
                    handleChange(e);
                  }}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.greeting?.afternoon && errors?.greeting?.afternoon
                      ? errors?.greeting?.afternoon
                      : ""
                  }
                  descriptionClass="text-sm font-normal"
                  maxLength={15}
                  showCharCountIndicator
                />
                <Input
                  type="text"
                  name={`greeting.evening`}
                  id={`greeting.evening`}
                  label="Evening greeting"
                  placeholder="Good Evening"
                  description="This will be used between the hours of 5:00 PM and 11:59 PM"
                  isDisabled={!updateAppTextsPermissions}
                  value={String(values?.greeting?.evening)}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    setTheme("components.greeting.evening", e.target.value);
                    handleChange(e);
                  }}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.greeting?.evening && errors?.greeting?.evening
                      ? errors?.greeting?.evening
                      : ""
                  }
                  descriptionClass="text-sm font-normal"
                  maxLength={15}
                  showCharCountIndicator
                />
                <Input
                  type="text"
                  name={`greeting.night`}
                  id={`greeting.night`}
                  label="Night greeting"
                  placeholder="Good night"
                  description="This will be used between the hours of 5:00 PM and 11:59 PM"
                  isDisabled={!updateAppTextsPermissions}
                  value={String(values?.greeting?.night)}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    setTheme("components.greeting.night", e.target.value);
                    handleChange(e);
                  }}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.greeting?.night && errors?.greeting?.night
                      ? errors?.greeting?.night
                      : ""
                  }
                  descriptionClass="text-sm font-normal"
                  maxLength={15}
                  showCharCountIndicator
                />
              </div>
            </Form>
          </Accordion>
        )}
      </Formik>
    </div>
  );
};

export default Greetings;
