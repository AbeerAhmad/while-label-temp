import { useGoogleLogin } from "@react-oauth/google";
import { useRouter } from "next/router";
import type { FunctionComponent } from "react";
import React, { useState } from "react";

import GoogleLoginButton from "@/components/GoogleLoginButton";
import PerDiemLogo from "@/components/PerDiemLogo";
import Card from "@/components/v2/Card";
import { USER_TYPES } from "@/config/constants";
import { useGoogleSignup } from "@/hooks/mutations/auth/googleSignup";
import useToast from "@/hooks/v2/useToast";
import Sentry from "@/lib/sentry";
import { User } from "@/types";
import { getErrorMessage } from "@/utils";
import { logout } from "@/utils/auth";

import sessionConfig from "../../config/session";
import { withSessionSsr } from "../../lib/withSession";

const AdminSignin: FunctionComponent = () => {
  const toast = useToast();
  const googleSignup = useGoogleSignup();
  const router = useRouter();

  const [googleLoading, setGoogleLoading] = useState(false);
  const googleLogin = useGoogleLogin({
    onSuccess: (token) => {
      googleSignup.mutate(
        { token: token.code, is_admin: true },
        {
          onSuccess: async (
            data: User & {
              token: string;
            },
          ) => {
            if (data?.type !== USER_TYPES.ADMIN) {
              setGoogleLoading(false);
              await logout();
              return toast.error("Unauthorized access.");
            }

            localStorage.setItem(sessionConfig.user, JSON.stringify(data));

            await router.replace("/admin");
            setGoogleLoading(false);
          },
          onError: (error) => {
            setGoogleLoading(false);
            Sentry.captureException(error);
            toast.error(getErrorMessage(error));
          },
        },
      );
    },
    onError: (error) => {
      setGoogleLoading(false);
      Sentry.captureException(error);
      toast.error(getErrorMessage(error));
    },
    flow: "auth-code",
  });
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <Card className=" h-1/2 w-full max-w-fit px-2 sm:px-10 md:px-32 ">
        <div className="flex h-full flex-col items-center justify-center gap-5 ">
          <PerDiemLogo blue width={120} height={120} />
          <div className="flex flex-col gap-2 pt-2 text-center">
            <h1 className=" text-4xl font-semibold">Welcome Back</h1>
            <h4 className="text-sm text-gray-500">
              Sign in to access your admin panel
            </h4>
          </div>

          <div className="flex w-full items-center justify-center">
            <GoogleLoginButton
              buttonLabel="Login with Google"
              className="max-w-80 rounded-xl"
              loading={googleLoading}
              onClick={() => {
                setGoogleLoading(true);
                googleLogin();
              }}
            />
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AdminSignin;

export const getServerSideProps = withSessionSsr(({ req }) => {
  const isLoggedIn = req.session[sessionConfig.isLoggedIn];

  if (isLoggedIn) {
    return {
      redirect: {
        destination: "/admin/stores",
        permanent: false,
      },
    };
  }
  return {
    props: {},
  };
});
