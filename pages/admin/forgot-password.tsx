import Link from "next/link";
import type { FunctionComponent } from "react";
import React from "react";
import { MdKeyboardBackspace } from "react-icons/md";

import ForgotPasswordForm from "../../components/forms/ForgotPasswordForm";
import AdminAuthLayout from "../../components/layouts/admin/AdminAuthLayout";
import { withSessionSsr } from "../../lib/withSession";

const ForgotPassword: FunctionComponent = () => {
  return (
    <AdminAuthLayout>
      <div className="mt-24">
        <Link href="/admin/signin">
          <div className="mb-4 cursor-pointer px-0 sm:px-8">
            <MdKeyboardBackspace
              className="rounded-full border p-1"
              color="#292D32"
              size={30}
            />
          </div>
        </Link>
        <h1 className="my-3 px-0 text-3xl font-semibold sm:px-8">
          Forgot Password?
        </h1>
        <p className="px-0 font-light sm:px-8">
          Provide your email address to get a verification code.
        </p>

        <ForgotPasswordForm goToRoute="/admin/verify-code" />
      </div>
    </AdminAuthLayout>
  );
};

export default ForgotPassword;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
