import { Form, Formik, FormikHelpers } from "formik";
import type { FC } from "react";
import React from "react";

import { useUpdateUser } from "@/hooks/mutations/admin/user/useUserMutation";

import { ResetPassword, User } from "../../../types";
import { ModalHook } from "../../../types/UseModal";
import { ChangePasswordSchema } from "../../../validations";
import Input from "../../v2/Input";
import Modal from "../../v2/Modal";

const UserPasswordUpdateModal: FC<{
  controller: ModalHook;
  user: User | null;
}> = ({ controller, user }) => {
  const updateUser = useUpdateUser();

  const updateUserHandler = (
    payload: ResetPassword,
    helpers: FormikHelpers<ResetPassword>,
  ) => {
    helpers.setSubmitting(true);

    updateUser.mutate(
      { payload: payload, userId: String(user?.user_id) },
      {
        onSuccess: () => {
          controller.closeModal();
        },
        onSettled: () => {
          helpers.setSubmitting(false);
        },
      },
    );
  };

  return (
    <div>
      <Formik<ResetPassword>
        initialValues={{ password: "", confirm_password: "" }}
        validationSchema={ChangePasswordSchema}
        onSubmit={updateUserHandler}
      >
        {({
          isSubmitting,
          values,
          touched,
          handleSubmit,
          errors,
          handleChange,
          handleBlur,
          resetForm,
        }) => (
          <Modal
            wrapperClass="!w-full"
            showOpenButton={false}
            size="3xl"
            placement="top"
            backdropClass="!h-full !w-full"
            isOpen={controller.isOpen}
            onOpenChange={controller.onOpenChange}
            onClose={() => {
              resetForm();
              controller.closeModal();
            }}
            title={`Update password`}
            handleSubmit={handleSubmit}
            successButtonLabel="update"
            closeButtonLabel="cancel"
            successButtonLoader={isSubmitting}
          >
            <Form className="flex flex-col gap-3">
              <div className="py-6">
                <Input
                  type="password"
                  name="password"
                  id="password"
                  label="New Password"
                  isPassword
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.password && errors.password ? errors.password : null
                  }
                />
              </div>

              <div>
                <Input
                  type="password"
                  name="confirm_password"
                  id="confirm_password"
                  label="Confirm Password"
                  isPassword
                  value={values.confirm_password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.confirm_password && errors.confirm_password
                      ? errors.confirm_password
                      : null
                  }
                />
              </div>
            </Form>
          </Modal>
        )}
      </Formik>
    </div>
  );
};

export default UserPasswordUpdateModal;
