import { Divider } from "@nextui-org/react";
import { Formik, FormikHelpers } from "formik";
import React, { FunctionComponent, useEffect, useState } from "react";

import { DISCOUNT_TYPE } from "@/config/constants";
import {
  useCreateStoreCreditPlan,
  useUpdateStoreCreditPlan,
} from "@/hooks/mutations/storeCredit/useStoreCreditMutation";
import useToast from "@/hooks/v2/useToast";
import Sentry from "@/lib/sentry";
import { Plan } from "@/types/Plan";
import { ModalHook } from "@/types/UseModal";
import { getErrorMessage } from "@/utils";
import { CreatePlanSchema } from "@/validations";

import Input from "../v2/Input";
import InputWithSelect from "../v2/InputWithSelect";
import Modal from "../v2/Modal";

type CreatePlanProps = {
  plan: Plan | undefined;
  callback: () => void;
  title: string;
  controller: ModalHook;
  createPlanSuccessModal: ModalHook;
  updatePlanSuccessModal: ModalHook;
  isEdit: boolean;
  isDisabled: boolean;
  setIsEdit: React.Dispatch<React.SetStateAction<boolean>>;
};

const InitialData = {
  name: "",
  label: "",
  price: "" as string | number,
  discount_amount: "" as string | number,
  discount_type: DISCOUNT_TYPE.FIXED,
  auto_renew: true,
  ui_order: 0,
};

const CreatePlanForm: FunctionComponent<CreatePlanProps> = ({
  callback,
  plan,
  title,
  controller,
  updatePlanSuccessModal,
  isEdit,
  setIsEdit,
  isDisabled = false,
}) => {
  const [initialValues, setValues] = useState(InitialData);
  const createPlan = useCreateStoreCreditPlan();
  const updatePlan = useUpdateStoreCreditPlan();
  const toast = useToast();

  const selectData = [
    {
      key: "fixed",
      label: "$",
      value: "fixed",
    },
    {
      key: "percentage",
      label: "%",
      value: "percentage",
    },
  ];

  const submit = async (
    values: typeof initialValues,
    helpers?: FormikHelpers<typeof initialValues>,
  ) => {
    if (isDisabled) {
      toast.error(
        `Insufficient permission to ${
          isEdit ? "update" : "create"
        } a store credit`,
      );
      return;
    }

    try {
      const payload = {
        ...values,
        price: (values.price as number) * 100,
        discount_amount:
          values.discount_type === DISCOUNT_TYPE.PERCENTAGE
            ? values.discount_amount
            : (values.discount_amount as number) * 100,
      };
      if (isEdit && plan) {
        await updatePlan.mutateAsync({ ...payload, plan_id: plan.plan_id });
        updatePlanSuccessModal.openModal();
      } else {
        await createPlan.mutateAsync(payload);
      }
      callback();
    } catch (err) {
      Sentry.captureException(err);
      toast.error(getErrorMessage(err));
    } finally {
      setValues(InitialData);
      helpers?.setSubmitting(false);
      helpers?.resetForm();
    }
  };

  useEffect(() => {
    if (isEdit && plan) {
      setValues({
        name: plan.name,
        label: plan.label,
        price: Number(String(plan.price)?.replace("$", "")) ?? plan.price,
        discount_amount: plan.discount_amount
          ? plan.discount_type === DISCOUNT_TYPE.FIXED
            ? Number(plan.discount_amount_display)
            : Number(plan.discount_amount_display)
          : "0",
        discount_type: plan.discount_type ?? DISCOUNT_TYPE.FIXED,
        auto_renew: plan.auto_renew,
        ui_order: plan.ui_order,
      });
    } else {
      setValues(InitialData);
    }
  }, [plan]);

  return (
    <div>
      <Formik
        onSubmit={submit}
        initialValues={initialValues}
        validateOnChange={true}
        validationSchema={CreatePlanSchema}
        enableReinitialize
      >
        {({
          values,
          touched,
          errors,
          handleSubmit,
          handleChange,
          resetForm,
          handleBlur,
          setFieldValue,
        }) => (
          <Modal
            title={title}
            size="3xl"
            placement="top"
            isDisabled={isDisabled}
            showOpenButton={false}
            successButtonLabel={isEdit ? "Update" : "Add"}
            closeButtonLabel="Cancel"
            isOpen={controller.isOpen}
            onClose={() => {
              resetForm();
              setIsEdit(false);
              controller.closeModal();
            }}
            onOpenChange={(isOpen: boolean) => {
              if (!isOpen) {
                resetForm();
                setIsEdit(false);
              }
              controller.onOpenChange();
            }}
            handleSubmit={handleSubmit}
            successButtonLoader={updatePlan.isPending || createPlan.isPending}
            successDataCy="submit_store_credit_plan"
          >
            <div className="flex flex-col gap-4">
              <div className="sm:flex sm:flex-row sm:space-x-4">
                <div className="sm:w-1/2">
                  <Input
                    type="text"
                    name="name"
                    id="name"
                    label="Plan name"
                    placeholder="Basic plan"
                    isDisabled={isDisabled}
                    value={values.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    errorMessage={
                      touched.name && errors.name ? errors.name : null
                    }
                  />
                </div>
                <div className="sm:w-1/2">
                  <Input
                    type="text"
                    name="label"
                    id="label"
                    label="Plan label (optional)"
                    placeholder="Pay $80, Get $100"
                    isDisabled={isDisabled}
                    value={values.label}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    errorMessage={
                      touched.label && errors.label ? errors.label : ""
                    }
                    dataCyKey={"input_plan_label"}
                  />
                </div>
              </div>

              <div className="sm:flex sm:flex-row sm:space-x-4">
                <div className="sm:w-1/2">
                  <Input
                    type="number"
                    name="price"
                    id="price"
                    label="Amount in USD"
                    placeholder="$100"
                    isDisabled={isDisabled}
                    value={String(values.price)}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    errorMessage={
                      touched.price && errors.price ? errors.price : null
                    }
                  />
                </div>
                <div className="sm:w-1/2">
                  <InputWithSelect
                    id="discount_amount"
                    placeholder="0"
                    label="Discount"
                    type="number"
                    value={values.discount_amount}
                    data={selectData}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    selectedKeys={String(values?.discount_type)}
                    onSelectChange={async (e) => {
                      await setFieldValue("discount_type", e.target.value);
                    }}
                    errorMessage={
                      touched.discount_amount && errors.discount_amount
                        ? errors.discount_amount
                        : touched.discount_type && errors.discount_type
                          ? errors.discount_type
                          : ""
                    }
                    data-cy={"input_store_credit_discount"}
                  />
                </div>
              </div>
            </div>
            <Divider />
          </Modal>
        )}
      </Formik>
    </div>
  );
};

export default CreatePlanForm;
