import { Form, Formik, FormikHelpers } from "formik";
import type { FC } from "react";
import React from "react";

import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import useModal from "@/hooks/v2/useModal";
import useToast from "@/hooks/v2/useToast";

import AdminSettingsLayout from "../../../components/layouts/admin/AdminSettingsLayout";
import sessionConfig from "../../../config/session";
import serverApi from "../../../lib/apiInstances/serverApi";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout, User } from "../../../types";
import { getErrorMessage, getFromLocalStorage } from "../../../utils";
import { ChangePasswordSchema } from "../../../validations";

type Password = {
  password: string;
  confirm_password: string;
};

const Security: FC & PageLayout = () => {
  const passwordModalController = useModal();
  const toast = useToast();
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const submit = async (
    payload: Password,
    helpers: FormikHelpers<Password>,
  ) => {
    try {
      helpers.setSubmitting(true);
      const response = await serverApi.put(
        `/users/${String(user?.user_id)}`,
        payload,
      );
      localStorage.setItem(
        sessionConfig.user,
        JSON.stringify(response?.data?.user),
      );
      passwordModalController.closeModal();
      toast.success("Password was successfully updated.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      helpers.setSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <h3 className="mb-2 text-xl font-bold">Security</h3>
      </div>
      <div className="flex items-center space-x-6">
        <p
          className="cursor-pointer font-medium text-pd-blue-500"
          onClick={passwordModalController.openModal}
          role="presentation"
        >
          Change Password
        </p>
      </div>
      <Formik
        initialValues={{ password: "", confirm_password: "" }}
        onSubmit={submit}
        validationSchema={ChangePasswordSchema}
      >
        {({
          values,
          touched,
          errors,
          handleChange,
          isSubmitting,
          handleSubmit,
          handleBlur,
        }) => (
          <Modal
            onOpen={passwordModalController.openModal}
            isOpen={passwordModalController.isOpen}
            onOpenChange={passwordModalController.onOpenChange}
            onClose={passwordModalController.closeModal}
            showOpenButton={false}
            successButtonLoader={isSubmitting}
            isDisabled={isSubmitting}
            handleSubmit={handleSubmit}
            successButtonLabel="Update"
            placement="top"
            size="xl"
            title="Change Password"
          >
            <Form className="space-y-4">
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
                  touched.password && errors.password ? errors.password : ""
                }
              />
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
                    : ""
                }
              />
            </Form>
          </Modal>
        )}
      </Formik>
    </div>
  );
};

Security.PageLayout = AdminSettingsLayout;

export default Security;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
