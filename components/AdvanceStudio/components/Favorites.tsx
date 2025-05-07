import { Divider } from "@nextui-org/react";
import { Form, Formik } from "formik";
import type { ChangeEvent, FC } from "react";
import React, { useEffect, useState } from "react";

import { DEFAULT_APP_TEXT_FAVORITES } from "@/config/constants";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";

import sessionConfig from "../../../config/session";
import usePermissions from "../../../hooks/v2/usePermissions";
import useToast from "../../../hooks/v2/useToast";
import { User } from "../../../types";
import { getFromLocalStorage } from "../../../utils";
import { FavoritesCustomizationSchema } from "../../../validations/advanceLayout";
import Accordion from "../../v2/Accordion";
import Input from "../../v2/Input";
import AccordionTitle from "./AccordionTitle";

type FavoritesTextType = {
  favorites: {
    title: string;
  };
};

const initialData: FavoritesTextType = {
  favorites: {
    title: "",
  },
};

const Favorites: FC = () => {
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store } = useGetActiveStore();
  const { setTheme } = useAdvanceLayout();

  const [initialValues, setInitialValues] =
    useState<FavoritesTextType>(initialData);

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
        favorites: {
          title: store.theme?.components?.favorites?.title ?? "Favorites",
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
        validationSchema={FavoritesCustomizationSchema}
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
                title="Favorites"
                description="All products marked as favorites by a customer will be showcased within this section"
                isAccordionOpen={isAccordionOpen}
                handleReset={() => {
                  void setValues({
                    favorites: {
                      ...DEFAULT_APP_TEXT_FAVORITES,
                    },
                  });
                  setTheme("components.favorites", DEFAULT_APP_TEXT_FAVORITES);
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
                  name={`favorites.title`}
                  id={`favorites.title`}
                  label="Favorites"
                  placeholder="Subscribe and save"
                  descriptionClass="text-sm font-normal"
                  isDisabled={!updateAppTextsPermissions}
                  value={String(values?.favorites.title)}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    setTheme("components.favorites.title", e.target.value);
                    handleChange(e);
                  }}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.favorites?.title && errors?.favorites?.title
                      ? errors?.favorites?.title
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

export default Favorites;
