import { toZonedTime } from "date-fns-tz";
import { Form, Formik, FormikHelpers } from "formik";
import React, { FC } from "react";
import { LuCalendarDays } from "react-icons/lu";

import DatePicker from "@/components/v2/DatePicker";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import sessionConfig from "@/config/session";
import { useUpdateCustomer } from "@/hooks/mutations/customers/useCustomerMutation";
import { useMediaQuery } from "@/hooks/v2/useMediaQuery";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { Customer, User } from "@/types";
import { ModalHook } from "@/types/UseModal";
import { getFromLocalStorage } from "@/utils";

type Props = {
  controller: ModalHook<Customer>;
};
const UpdateCustomerModal: FC<Props> = ({ controller }) => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const matches = useMediaQuery("(max-width: 600px)");
  const { hasPermission } = usePermissions(user);
  const updateCustomerPermission = hasPermission("customer:update");
  const toast = useToast();

  const updateCustomer = useUpdateCustomer();

  const initialData = {
    first_name: controller.modalData?.first_name ?? "",
    last_name: controller.modalData?.last_name ?? "",
    email: controller.modalData?.email ?? "",
    birthday: controller.modalData?.birthday ?? "",
  };

  return (
    <Formik
      initialValues={initialData}
      onSubmit={(values, helpers: FormikHelpers<typeof initialData>) => {
        updateCustomer.mutate(
          {
            customer_id: controller.modalData?.customer_id,
            first_name: values.first_name,
            last_name: values.last_name,
            ...(values.birthday && { birthday: values.birthday }),
          },
          {
            onSuccess: () => {
              helpers.setSubmitting(false);
              helpers.resetForm({ values });
              toast.success("Customer updated successfully");
              controller.closeModal();
            },
          },
        );
      }}
      validateOnChange
      enableReinitialize
    >
      {({
        values,
        dirty,
        handleBlur,
        handleChange,
        touched,
        errors,
        setFieldValue,
        handleSubmit,
        isSubmitting,
      }) => (
        <Modal
          onOpen={controller.openModal}
          isOpen={controller.isOpen}
          onOpenChange={controller.onOpenChange}
          onClose={controller.closeModal}
          placement="top"
          size={matches ? "full" : "4xl"}
          isDisabled={!updateCustomerPermission || isSubmitting || !dirty}
          successButtonLoader={isSubmitting || updateCustomer.isPending}
          title={"Update customer details"}
          scrollBehavior="inside"
          showOpenButton={false}
          handleSubmit={handleSubmit}
        >
          <Form>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col items-center gap-4 md:flex-row">
                <Input
                  id="first_name"
                  name="first_name"
                  label="First name"
                  placeholder="First name"
                  isDisabled={!updateCustomerPermission}
                  value={values.first_name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.first_name && errors?.first_name
                      ? errors?.first_name
                      : ""
                  }
                />
                <Input
                  id="last_name"
                  name="last_name"
                  label="Last name"
                  placeholder="Last name"
                  isDisabled={!updateCustomerPermission}
                  value={values.last_name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.last_name && errors?.last_name
                      ? errors?.last_name
                      : ""
                  }
                />
              </div>
              <div className="flex flex-col items-center gap-4 md:flex-row">
                <Input
                  id="email"
                  name="email"
                  label="Email"
                  placeholder="Customer email"
                  isDisabled
                  isReadOnly
                  value={values.email}
                />

                <div className="flex w-full flex-col gap-2">
                  <DatePicker
                    id="datePicker"
                    maxDate={new Date()}
                    selected={
                      values.birthday
                        ? toZonedTime(new Date(values.birthday), "UTC")
                        : null
                    }
                    placeholderText="Select birthday"
                    customInput={
                      <Input
                        label="Birthday"
                        endContent={<LuCalendarDays color="#5C5F62" />}
                      />
                    }
                    showMonthDropdown
                    showYearDropdown
                    onChange={async (date) => {
                      if (date) {
                        await setFieldValue(
                          "birthday",
                          date.setHours(12, 0, 0, 0),
                        );
                      }
                    }}
                    className="rounded-lg border-none "
                  />
                </div>
              </div>
            </div>
          </Form>
        </Modal>
      )}
    </Formik>
  );
};

export default UpdateCustomerModal;
