import { Divider } from "@nextui-org/react";
import { Form, Formik } from "formik";
import type { ChangeEvent, FC } from "react";
import React, { useEffect, useState } from "react";

import { DEFAULT_APP_TEXT_GIFTCARD } from "@/config/constants";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";

import sessionConfig from "../../../config/session";
import usePermissions from "../../../hooks/v2/usePermissions";
import useToast from "../../../hooks/v2/useToast";
import { User } from "../../../types";
import { getFromLocalStorage } from "../../../utils";
import { GiftCardCustomizationSchema } from "../../../validations/advanceLayout";
import Accordion from "../../v2/Accordion";
import Input from "../../v2/Input";
import AccordionTitle from "./AccordionTitle";

type GiftCardTextType = {
  giftcard: {
    title: string;
    sub_heading: string;
  };
};

const initialData: GiftCardTextType = {
  giftcard: {
    title: "",
    sub_heading: "",
  },
};

const GiftCard: FC = () => {
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store } = useGetActiveStore();

  const [initialValues, setInitialValues] =
    useState<GiftCardTextType>(initialData);
  const { setTheme } = useAdvanceLayout();

  const toast = useToast();
  const { hasPermission } = usePermissions(user);
  const updateAppTextsPermissions = hasPermission("appTexts:update");

  const submit = () => {
    if (!updateAppTextsPermissions) {
      toast.error("Insufficient permission to update Homepage settings");
      return;
    }
  };

  useEffect(() => {
    if (store) {
      setInitialValues({
        giftcard: {
          title: store.theme?.components?.giftcard?.title ?? "Gift Card",
          sub_heading:
            store.theme?.components?.giftcard?.sub_heading ??
            "Link your cherished individuals with the things they love most. Spread affection among friends and family. Personalize and purchase a gift card.",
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
        validationSchema={GiftCardCustomizationSchema}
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
                title="Gift Card"
                isAccordionOpen={isAccordionOpen}
                handleReset={() => {
                  void setValues({
                    giftcard: {
                      ...DEFAULT_APP_TEXT_GIFTCARD,
                    },
                  });
                  setTheme("components.giftcard", DEFAULT_APP_TEXT_GIFTCARD);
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
                  name={`giftcard.title`}
                  id={`giftcard.title`}
                  label="Gift Card title"
                  placeholder="Gift Card"
                  isDisabled={!updateAppTextsPermissions}
                  value={String(values?.giftcard?.title)}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    setTheme("components.giftcard.title", e.target.value);
                    handleChange(e);
                  }}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.giftcard?.title && errors?.giftcard?.title
                      ? errors?.giftcard?.title
                      : ""
                  }
                />
                <Input
                  type="text"
                  name={`giftcard.sub_heading`}
                  id={`giftcard.sub_heading`}
                  label="Gift card sub heading"
                  placeholder="Link your cherished individuals with the things they love most. Spread affection among friends and family. Personalize and purchase a gift card."
                  isDisabled={!updateAppTextsPermissions}
                  value={String(values?.giftcard?.sub_heading)}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    setTheme("components.giftcard.sub_heading", e.target.value);
                    handleChange(e);
                  }}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.giftcard?.sub_heading &&
                    errors?.giftcard?.sub_heading
                      ? errors?.giftcard?.sub_heading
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

export default GiftCard;
