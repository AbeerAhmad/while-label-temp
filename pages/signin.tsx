import { Link } from "@nextui-org/react";
import { useGoogleLogin } from "@react-oauth/google";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import type { FunctionComponent } from "react";
import React, { useState } from "react";

import SigninForm from "@/components/forms/SigninForm";
import GoogleLoginButton from "@/components/GoogleLoginButton";
import AuthLayout from "@/components/layouts/AuthLayout";
import PerDiemLogo from "@/components/PerDiemLogo";
import Spinner from "@/components/v2/Spinner";
import { USER_TYPES } from "@/config/constants";
import sessionConfig from "@/config/session";
import { unsubscribeToTopics } from "@/firebase";
import { useGoogleSignup } from "@/hooks/mutations/auth/googleSignup";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import Sentry from "@/lib/sentry";
import { withSessionSsr } from "@/lib/withSession";
import { Store, User } from "@/types";

const Signin: FunctionComponent = () => {
  const toast = useToast();
  const queryClient = useQueryClient();
  const googleSignup = useGoogleSignup();
  const [googleLoading, setGoogleLoading] = useState(false);
  const router = useRouter();

  const googleLogin = useGoogleLogin({
    onSuccess: (token) => {
      googleSignup.mutate(
        { token: token.code },
        {
          onSuccess: async (
            data: User & {
              token: string;
              stores?: Store[];
            },
          ) => {
            await unsubscribeToTopics();
            const { stores, ...user } = data;
            localStorage.setItem(sessionConfig.user, JSON.stringify(user));

            const { redirect_to } = router.query;

            if (data?.type === USER_TYPES.ADMIN) {
              return router.replace(
                `/select-store${
                  redirect_to ? `?redirect_to=${String(redirect_to)}` : ""
                }`,
              );
            }

            if (!stores?.length) {
              return router.replace("/onboarding/connect-pos");
            }

            if (stores.length > 1) {
              localStorage.setItem(
                sessionConfig.stores,
                JSON.stringify(data?.stores),
              );
              return await router.replace(
                `/select-store${
                  redirect_to ? `?redirect_to=${String(redirect_to)}` : ""
                }`,
              );
            }

            const userStore = stores[0];

            // set single store if user has only one store
            localStorage.setItem(sessionConfig.activeStore, userStore.store_id);
            queryClient.clear(); // Reset any previously stored cache queries

            localStorage.setItem(
              sessionConfig.store,
              JSON.stringify(userStore),
            );

            if (!userStore.active) {
              return router.replace("/no-access");
            }

            await serverApi.post("/auth/set-access", {
              active: userStore.active,
              trial_expired: false,
            });

            localStorage.setItem(
              sessionConfig.dashboardLayoutTabs,
              JSON.stringify({
                isOpen: true,
                id: "setup",
              }),
            );

            if (typeof redirect_to === "string") {
              await router.replace(redirect_to);
              return;
            }

            await router.replace("/dashboard");
          },
          onError: (error) => {
            setGoogleLoading(false);
            Sentry.captureException(error);
            toast.error("Error Signing up with google");
          },
        },
      );
    },
    onNonOAuthError: () => {
      setGoogleLoading(false);
    },
    onError: (error) => {
      setGoogleLoading(false);
      if (error && error?.error === "access_denied") {
        toast.error("Google sign-in cancelled. Please try again.");
      } else {
        Sentry.captureException(error);
        toast.error("Error Signing up with google");
      }
    },
    flow: "auth-code",
  });

  return (
    <AuthLayout>
      <div className="rounded-2xl bg-white p-8">
        <Spinner loading={googleLoading} overlayEffect />
        <div className="mb-5 flex flex-col items-center gap-3">
          <PerDiemLogo blue className="hidden h-16 px-0 sm:px-8 lg:block" />
          <h1 className="my-3 px-0 text-2xl font-semibold sm:px-8 sm:text-3xl">
            Login to your account
          </h1>
        </div>
        <SigninForm toast={toast} queryClient={queryClient} />

        <div className="flex w-full items-center px-8 pb-5">
          <hr className="w-full" />
          <span className="mx-5">or</span>
          <hr className="w-full" />
        </div>

        <div className="w-full sm:px-8">
          <GoogleLoginButton
            buttonLabel="Login with Google"
            loading={googleLoading}
            onClick={() => {
              setGoogleLoading(true);
              googleLogin();
            }}
          />
        </div>
        <p className="my-5 text-center text-xs sm:text-base">
          Don&apos;t have an account?&nbsp;
          <Link
            data-cy="signup_link"
            href="/signup"
            className="text-[#202223] underline"
          >
            Sign up now
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default Signin;

export const getServerSideProps = withSessionSsr(({ req }) => {
  const isLoggedIn = req.session[sessionConfig.isLoggedIn];
  if (isLoggedIn) {
    return {
      redirect: {
        destination: "/dashboard",
        permanent: false,
      },
    };
  }
  return {
    props: {},
  };
});
