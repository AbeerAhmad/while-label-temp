import type { FunctionComponent } from "react";
import React from "react";

import ResetPasswordForm from "../components/forms/ResetPasswordForm";
import AuthLayout from "../components/layouts/AuthLayout";
import { withSessionSsr } from "../lib/withSession";

const ResetPassword: FunctionComponent<any> = () => {
  return (
    <AuthLayout>
      <div className="rounded-2xl bg-white p-8">
        <h1 className="my-3 px-0 text-2xl font-medium sm:px-8 sm:text-3xl">
          Reset Password
        </h1>
        <p className="mb-4 px-0 text-sm font-light text-pd-gray-550 sm:px-8 sm:text-base">
          Choose a new password
        </p>

        <ResetPasswordForm />
      </div>
    </AuthLayout>
  );
};

export default ResetPassword;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
