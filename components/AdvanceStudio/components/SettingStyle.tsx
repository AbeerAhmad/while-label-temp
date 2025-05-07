import { Image } from "@nextui-org/react";
import classNames from "classnames";
import { Form, Formik, FormikHelpers } from "formik";
import React, { useEffect, useState } from "react";

import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

import sessionConfig from "../../../config/session";
import { useAdvanceLayout } from "../../../hooks/useAdvanceLayout";
import usePermissions from "../../../hooks/v2/usePermissions";
import useToast from "../../../hooks/v2/useToast";
import { User } from "../../../types";
import { SidebarTab } from "../../../types/AdvanceStudioTypes";
import { AdvanceLayoutThemeType } from "../../../types/Store";
import { getErrorMessage, getFromLocalStorage } from "../../../utils";
import { updateObject } from "../../../utils/updateObject";
import { settingStyleSchema } from "../../../validations/advanceLayout";
import Title from "../../PageHeader";
import Spacer from "../../Spacer";
import ColorPiker from "../../v2/ColorPiker";

type HeroBackgroundCustomizationType = {
  logo_url: string;
  primary_color: string;
};

const initialData: HeroBackgroundCustomizationType = {
  logo_url: "",
  primary_color: "#0171EA",
};
interface Props {
  currentTab: SidebarTab;
}
export default function SettingStyle({ currentTab }: Props) {
  const [initialValues, setInitialValues] =
    useState<HeroBackgroundCustomizationType>(initialData);
  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();

  const user = getFromLocalStorage<User>(sessionConfig.user);

  const toast = useToast();
  const { theme, updateAppInfo } = useAdvanceLayout();

  const { hasPermission } = usePermissions(user);
  const updateAppTextsPermissions = hasPermission("appLogos:update");

  const submit = (
    values: HeroBackgroundCustomizationType,
    helpers: FormikHelpers<HeroBackgroundCustomizationType>,
  ) => {
    if (!updateAppTextsPermissions) {
      toast.error("Insufficient permission to update styles");
      return;
    }
    try {
      const updatedValue = updateObject(
        theme,
        "components.home_style",
        values,
      ) as AdvanceLayoutThemeType;
      updateStore.mutate(
        {
          theme: updatedValue,
        },
        {
          onSuccess: () => {
            toast.success("Theme style updated successfully");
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
      logo_url: store?.logo_url ?? "",
      primary_color: store?.primary_color ?? "",
    });
  }, [store]);

  return (
    <div className="grid h-[80vh] grid-cols-1 gap-[10px] overflow-y-auto">
      <Formik
        initialValues={initialValues}
        onSubmit={submit}
        validateOnChange={true}
        validationSchema={settingStyleSchema}
        enableReinitialize
      >
        {({ values, setFieldValue }) => (
          <Form>
            <Title
              content="Set your style"
              className={classNames(
                "text-xl font-medium text-[#202223] leading-6",
              )}
            />
            <Title
              content="Choose the color that uniquely matches your business and brand."
              className={classNames(
                "!text-sm font-normal text-[#202223] leading-6",
              )}
            />
            <Spacer height={10} mdheight={30} />
            {currentTab === "HOME" && (
              <>
                <Title
                  content="Business logo"
                  className={classNames(
                    "!text-base font-medium text-[#202223] leading-6",
                  )}
                />
                <Spacer height={10} mdheight={10} />

                <div
                  className={`border-2 border-dashed border-[#BABFC3] bg-white p-4 `}
                >
                  {values.logo_url ? (
                    <div className="flex flex-col items-center justify-center gap-2 ">
                      <Image
                        src={values.logo_url}
                        alt="Logo"
                        width={100}
                        height={100}
                      />
                      <p className="bg-[#E5EFFD mt-2 bg-[#E5EFFD] p-1 text-center text-sm font-semibold text-[#1F5199]">
                        If you want to change the logo, please contact support{" "}
                        <a
                          href="mailto:support@tryperdiem.com"
                          className="text-blue-500 underline"
                        >
                          support@tryperdiem.com
                        </a>{" "}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2">
                      <p className="text-center text-sm font-semibold text-[#1F5199]">
                        To upload a logo, please send it to{" "}
                        <a
                          href="mailto:support@tryperdiem.com"
                          className="text-blue-500 underline"
                        >
                          support@tryperdiem.com
                        </a>{" "}
                        with your store name, and we&apos;ll take care of it for
                        you.
                      </p>
                    </div>
                  )}
                </div>

                <Spacer height={10} mdheight={30} />
              </>
            )}
            <ColorPiker
              title="Brand color"
              selectedColor={values.primary_color}
              setSelectedColor={async (value: string) => {
                await setFieldValue("primary_color", value);
                updateAppInfo("primary_color", value);
              }}
              isDisabled={!updateAppTextsPermissions}
            />
          </Form>
        )}
      </Formik>
    </div>
  );
}
