import { Divider } from "@nextui-org/react";
import { Form, Formik } from "formik";
import type { ChangeEvent, FC } from "react";
import React, { useEffect, useState } from "react";

import { DEFAULT_APP_TEXT_ORDER_AGAIN } from "@/config/constants";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";

import sessionConfig from "../../../config/session";
import usePermissions from "../../../hooks/v2/usePermissions";
import useToast from "../../../hooks/v2/useToast";
import { User } from "../../../types";
import { getFromLocalStorage } from "../../../utils";
import { OrderAgainCustomizationSchema } from "../../../validations/advanceLayout";
import Accordion from "../../v2/Accordion";
import Input from "../../v2/Input";
import AccordionTitle from "./AccordionTitle";

type OrderAgainTextType = {
  order_again: {
    title: string;
  };
};

const initialData: OrderAgainTextType = {
  order_again: {
    title: "",
  },
};

const OrderItAgain: FC = () => {
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store } = useGetActiveStore();

  const { setTheme } = useAdvanceLayout();

  const [initialValues, setInitialValues] =
    useState<OrderAgainTextType>(initialData);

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
        order_again: {
          title: store.theme?.components?.order_again?.title ?? "",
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
        validationSchema={OrderAgainCustomizationSchema}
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
                title="Order it Again"
                description="All past customer orders will be presented in this area, allowing them the option to make a repeat purchase."
                isAccordionOpen={isAccordionOpen}
                handleReset={() => {
                  void setValues({
                    order_again: {
                      ...DEFAULT_APP_TEXT_ORDER_AGAIN,
                    },
                  });
                  setTheme(
                    "components.order_again",
                    DEFAULT_APP_TEXT_ORDER_AGAIN,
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
                  name={`order_again.title`}
                  id={`order_again.title`}
                  label="Order it again"
                  placeholder="Subscribe and save"
                  descriptionClass="text-sm font-normal"
                  isDisabled={!updateAppTextsPermissions}
                  value={String(values?.order_again.title)}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    setTheme("components.order_again.title", e.target.value);
                    handleChange(e);
                  }}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.order_again?.title && errors?.order_again?.title
                      ? errors?.order_again?.title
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

export default OrderItAgain;
