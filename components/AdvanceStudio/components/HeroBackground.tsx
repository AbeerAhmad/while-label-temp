import { Divider } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import type { FC } from "react";
import React, { useEffect, useState } from "react";

import {
  IMAGE_DIMENSIONS,
  MAX_IMAGE_SIZE,
  UPLOAD_TYPES,
} from "@/config/constants";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";
import useFileUpload from "@/hooks/useFileUpload";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { AdvanceLayoutThemeType } from "@/types/Store";
import { getErrorMessage, getFromLocalStorage } from "@/utils";
import { updateObject } from "@/utils/updateObject";
import { heroBackgroundSchema } from "@/validations/advanceLayout";

import Accordion from "../../v2/Accordion";
import ColorPiker from "../../v2/ColorPiker";
import FileUploadInput from "../../v2/FileUploadInput";
import Radio from "../../v2/Radio";
import RadioGroup from "../../v2/RadioGroup";
import AccordionTitle from "./AccordionTitle";

type SelectedValue = "color" | "image";

type HeroBackgroundCustomizationType = {
  background_color: string;
  text_color: string;
  type: SelectedValue;
  back_image: string;
};

const initialData: HeroBackgroundCustomizationType = {
  background_color: "#0171EA",
  text_color: "#FFFFFF",
  type: "color",
  back_image: "",
};

const HeroBackground: FC = () => {
  const { setTheme, theme } = useAdvanceLayout();
  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();

  const user = getFromLocalStorage<User>(sessionConfig.user);
  const hero_background = store?.theme?.components?.hero_background;
  const [initialValues, setInitialValues] =
    useState<HeroBackgroundCustomizationType>(initialData);
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  const toast = useToast();
  const { hasPermission } = usePermissions(user);
  const updateAppTextsPermissions = hasPermission("theme:update");
  const submit = (
    values: HeroBackgroundCustomizationType,
    helpers: FormikHelpers<HeroBackgroundCustomizationType>,
  ) => {
    if (!updateAppTextsPermissions) {
      toast.error("Insufficient permission to hero background settings");
      return;
    }
    try {
      const updatedValue = updateObject(
        theme,
        "components.hero_background",
        values,
      ) as AdvanceLayoutThemeType;
      updateStore.mutate(
        {
          theme: updatedValue,
        },
        {
          onSuccess: () => {
            toast.success("Hero background theme updated successfully");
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
    setInitialValues({
      background_color: hero_background?.background_color ?? "#0171EA",
      text_color: hero_background?.text_color ?? "#FFFFFF",
      type: hero_background?.type ?? "color",
      back_image: hero_background?.back_image ?? "",
    });
  }, [store]);

  const upload = useFileUpload({
    mimeTypes: ["image/png", "image/jpg", "image/jpeg"],
    maxSize: MAX_IMAGE_SIZE,
    maxDimension: IMAGE_DIMENSIONS.IMAGE_BACKGROUND,
  });

  return (
    <div className="bg-white sm:p-0">
      <Formik
        initialValues={initialValues}
        onSubmit={submit}
        validateOnChange={true}
        validationSchema={heroBackgroundSchema}
        enableReinitialize
      >
        {({ values, touched, errors, setFieldValue, setValues }) => (
          <Accordion
            showOpenAccordion={false}
            contentClass="px-0"
            textValue="Hero background"
            baseClass="!py-3"
            onSelectionChange={() => {
              setIsAccordionOpen(!isAccordionOpen);
            }}
            title={
              <AccordionTitle
                title="Hero background"
                isAccordionOpen={isAccordionOpen}
                handleReset={() => {
                  const initialData: HeroBackgroundCustomizationType = {
                    background_color: store?.primary_color ?? "#0171EA",
                    text_color: "#FFFFFF",
                    type: "color",
                    back_image: "",
                  };
                  void setValues(initialData);
                  setTheme("components.hero_background", initialData);
                  toast.success("Reset successful. Save your changes");
                }}
              />
            }
          >
            <Divider className="m-auto w-[90%]" />
            <div className="p-5">
              <Form>
                <RadioGroup
                  value={values.type}
                  onValueChange={async (value) => {
                    await setFieldValue("type", value);
                    setTheme("components.hero_background.type", value);
                  }}
                  isDisabled={!updateAppTextsPermissions}
                >
                  <Radio
                    value={"color"}
                    data-cy="color_type"
                    description={
                      <div>
                        <p className="text-sm font-normal leading-6 text-[#6D7175]">
                          This background utilizes the main color associated
                          with your brand, and you have the option to modify
                          this.
                        </p>
                      </div>
                    }
                    isDisabled={!updateAppTextsPermissions}
                    labelClass="!text-base font-medium text-[#202223] leading-6 mt-1"
                  >
                    Solid background
                  </Radio>
                  <div className="mb-3 ml-7">
                    <div className="flex flex-col gap-4">
                      <ColorPiker
                        title="Background color"
                        selectedColor={values.background_color}
                        setSelectedColor={async (value: string) => {
                          await setFieldValue("background_color", value);
                          setTheme(
                            "components.hero_background.background_color",
                            value,
                          );
                        }}
                      />
                      <ColorPiker
                        title="Text color"
                        selectedColor={values.text_color}
                        setSelectedColor={async (value: string) => {
                          await setFieldValue("text_color", value);
                          setTheme(
                            "components.hero_background.text_color",
                            value,
                          );
                        }}
                      />
                    </div>
                  </div>
                  <Radio
                    value={"image"}
                    description={
                      <div>
                        <p>This background makes use of a custom image.</p>
                      </div>
                    }
                    isDisabled={!updateAppTextsPermissions}
                    labelClass="!text-base font-medium text-[#202223] leading-6 mt-1"
                  >
                    Image background
                  </Radio>
                  <div className="ml-7">
                    <FileUploadInput
                      store_id={store?.store_id}
                      type={UPLOAD_TYPES.IMAGE_BACKGROUND}
                      upload={upload}
                      dimension={IMAGE_DIMENSIONS.IMAGE_BACKGROUND}
                      handleChange={async (url) => {
                        await setFieldValue("back_image", url);
                        setTheme("components.hero_background.back_image", url);
                      }}
                      value={values.back_image ?? ""}
                      showChangeImage
                      isDisabled={
                        !updateAppTextsPermissions || values?.type !== "image"
                      }
                    />
                  </div>
                </RadioGroup>
                {touched?.back_image && errors?.back_image && (
                  <div className="mt-2 text-[red]">{errors?.back_image}</div>
                )}
              </Form>
            </div>
          </Accordion>
        )}
      </Formik>
    </div>
  );
};

export default HeroBackground;
