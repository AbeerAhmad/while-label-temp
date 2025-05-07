import { useRouter } from "next/router";
import type { FunctionComponent } from "react";
import React from "react";

import BackButton from "../components/BackButton";
import ForgotPasswordForm from "../components/forms/ForgotPasswordForm";
import AuthLayout from "../components/layouts/AuthLayout";
import sessionConfig from "../config/session";
import { withSessionSsr } from "../lib/withSession";
import { User } from "../types";
import { getFromLocalStorage } from "../utils";
import { logout } from "../utils/auth";

const ForgotPassword: FunctionComponent = () => {
  const router = useRouter();
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const backButtonAction = async () => {
    if (user) {
      await logout();
      return router.replace("/signin");
    }

    return router.replace("/signin");
  };

  return (
    <AuthLayout>
      <div className="rounded-2xl bg-white p-8">
        <BackButton
          backButtonAction={backButtonAction}
          label="Forgot Password"
          labelParagraph="Provide your email address to get a verification code."
        />
        <ForgotPasswordForm />
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
