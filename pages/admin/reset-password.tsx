import Link from "next/link";
import type { FunctionComponent } from "react";
import React from "react";
import { MdKeyboardBackspace } from "react-icons/md";

import ResetPasswordForm from "../../components/forms/ResetPasswordForm";
import AdminAuthLayout from "../../components/layouts/admin/AdminAuthLayout";
import sessionConfig from "../../config/session";
import { withSessionSsr } from "../../lib/withSession";

const ResetPassword: FunctionComponent = () => {
  return (
    <AdminAuthLayout>
      <div className="mt-24">
        <Link href="/admin/verify-code">
          <div className="mb-4 cursor-pointer px-0 sm:px-8">
            <MdKeyboardBackspace
              className="rounded-full border p-1"
              size={30}
              color="#292D32"
            />
          </div>
        </Link>
        <h1 className="my-3 px-0 text-3xl font-semibold sm:px-8">
          Reset Password
        </h1>
        <p className="mb-2 px-0 font-light sm:px-8">Choose a new password</p>

        <ResetPasswordForm goToRoute="/admin" />
      </div>
    </AdminAuthLayout>
  );
};

export default ResetPassword;

export const getServerSideProps = withSessionSsr(({ req }) => {
  const isLoggedIn = req.session[sessionConfig.isLoggedIn] || false;
  return {
    props: { isLoggedIn },
  };
});
