import classNames from "classnames";
import { Form, Formik, FormikHelpers } from "formik";
import React, { ChangeEvent, useEffect, useState } from "react";

import { DEFAULT_APP_TEXT_FLOATING_BUTTON } from "@/config/constants";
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
import { FloatingButtonsSchema } from "../../../validations/advanceLayout";
import Title from "../../PageHeader";
import ColorPiker from "../../v2/ColorPiker";
import Input from "../../v2/Input";

type FloatingButtonsCustomizationType = {
  button_text: string;
  background_color: string;
  text_color: string;
  icon_color: string;
};

const initialData: FloatingButtonsCustomizationType = {
  button_text: "",
  background_color: "#0171EA",
  text_color: "#FFFFFF",
  icon_color: "#FFFFFF",
};
export default function FloationButtons() {
  const { setTheme, theme } = useAdvanceLayout();
  const [initialValues, setInitialValues] =
    useState<FloatingButtonsCustomizationType>(initialData);
  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const toast = useToast();
  const { hasPermission } = usePermissions(user);
  const updateAppTextsPermissions = hasPermission("theme:update");

  const submit = (
    values: FloatingButtonsCustomizationType,
    helpers: FormikHelpers<FloatingButtonsCustomizationType>,
  ) => {
    if (!updateAppTextsPermissions) {
      toast.error("Insufficient permission to update colors");
      return;
    }
    try {
      const updatedValue = updateObject(
        theme,
        "components.floating_button",
        values,
      ) as AdvanceLayoutThemeType;

      updateStore.mutate(
        {
          theme: updatedValue,
        },

        {
          onSuccess: () => {
            toast.success("Theme colors updated successfully");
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
    store;
    setInitialValues({
      button_text: store?.theme?.components?.floating_button?.button_text ?? "",
      background_color:
        store?.theme?.components?.floating_button?.background_color ??
        "#0171EA",
      text_color:
        store?.theme?.components?.floating_button?.text_color ?? "#FFFFFF",
      icon_color:
        store?.theme?.components?.floating_button?.icon_color ?? "#FFFFFF",
    });
  }, []);
  return (
    <div className="hideScrollBar grid h-[80vh] grid-cols-1 gap-[10px] overflow-y-auto">
      <Formik
        initialValues={initialValues}
        onSubmit={submit}
        validateOnChange={true}
        validationSchema={FloatingButtonsSchema}
        enableReinitialize
      >
        {({
          values,
          setFieldValue,
          handleChange,
          handleBlur,
          touched,
          errors,
          setValues,
        }) => (
          <Form>
            <Title
              content="Set your style"
              className={classNames(
                "text-xl font-medium text-[#202223] leading-6",
              )}
            />
            <Title
              content="Select appropriate colors for the floating buttons in your app."
              className={classNames(
                "!text-sm font-normal text-[#202223] leading-6",
              )}
            />

            <div className="mt-8 flex flex-col gap-8">
              <div>
                <Input
                  type="text"
                  name={`button_text`}
                  id={`button_text`}
                  label="Order button text"
                  placeholder="Place order"
                  isDisabled={!updateAppTextsPermissions}
                  value={String(values.button_text)}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    setTheme(
                      "components.floating_button.button_text",
                      e.target.value,
                    );
                    handleChange(e);
                  }}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.button_text && errors?.button_text
                      ? errors?.button_text
                      : ""
                  }
                  showCharCountIndicator
                  maxLength={20}
                  labelClass={
                    "!text-base !font-medium !text-[#202223] !leading-6"
                  }
                />
              </div>
              <ColorPiker
                title="Background color"
                selectedColor={values.background_color}
                setSelectedColor={async (value: string) => {
                  await setFieldValue("background_color", value);
                  setTheme(
                    "components.floating_button.background_color",
                    value,
                  );
                }}
                showReset
                isDisabled={!updateAppTextsPermissions}
                ResetHandler={() => {
                  void setValues({
                    ...values,
                    background_color:
                      DEFAULT_APP_TEXT_FLOATING_BUTTON.background_color,
                  });
                  setTheme(
                    "components.floating_button.background_color",
                    DEFAULT_APP_TEXT_FLOATING_BUTTON.background_color,
                  );
                  toast.success("Reset successful. Save your changes");
                }}
              />
              <ColorPiker
                title="Text color"
                selectedColor={values.text_color}
                setSelectedColor={async (value: string) => {
                  await setFieldValue("text_color", value);
                  setTheme("components.floating_button.text_color", value);
                }}
                showReset
                isDisabled={!updateAppTextsPermissions}
                ResetHandler={() => {
                  void setValues({
                    ...values,
                    text_color: DEFAULT_APP_TEXT_FLOATING_BUTTON.text_color,
                  });
                  setTheme(
                    "components.floating_button.text_color",
                    DEFAULT_APP_TEXT_FLOATING_BUTTON.text_color,
                  );
                  toast.success("Reset successful. Save your changes");
                }}
              />
              <ColorPiker
                title="Icon color"
                selectedColor={values.icon_color}
                setSelectedColor={async (value: string) => {
                  await setFieldValue("icon_color", value);
                  setTheme("components.floating_button.icon_color", value);
                }}
                showReset
                isDisabled={!updateAppTextsPermissions}
                ResetHandler={() => {
                  void setValues({
                    ...values,
                    icon_color: DEFAULT_APP_TEXT_FLOATING_BUTTON.icon_color,
                  });
                  setTheme(
                    "components.floating_button.icon_color",
                    DEFAULT_APP_TEXT_FLOATING_BUTTON.icon_color,
                  );
                  toast.success("Reset successful. Save your changes");
                }}
              />
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}
