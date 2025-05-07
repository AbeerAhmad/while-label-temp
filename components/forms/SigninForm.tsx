import { QueryClient } from "@tanstack/react-query";
import axios from "axios";
import type { FormikProps } from "formik";
import { withFormik } from "formik";
import type { WithRouterProps } from "next/dist/client/with-router";
import { withRouter } from "next/router";
import type { FunctionComponent } from "react";
import React from "react";

import { USER_TYPES } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import Sentry from "@/lib/sentry";
import styles from "@/styles";
import { Store, ToastHook } from "@/types";
import { SigninSchema } from "@/validations";

import Button from "../v2/Button";
import Checkbox from "../v2/Checkbox";
import Input from "../v2/Input";

type SigninPayload = {
  email: string;
  password: string;
  toast: ToastHook;
};

const SigninForm: FunctionComponent<
  WithRouterProps & FormikProps<SigninPayload>
> = ({
  isSubmitting,
  values,
  touched,
  errors,
  handleChange,
  handleSubmit,
  handleBlur,
  router,
}) => {
  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div>
        <Input
          dataCyKey="email_input"
          type="email"
          name="email"
          id="email"
          label="Email address"
          placeholder="Enter email address"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          errorMessage={touched.email && errors.email ? errors.email : null}
        />
      </div>

      <div>
        <Input
          dataCyKey="password_input"
          type="password"
          name="password"
          id="password"
          label="Password"
          isPassword
          placeholder="Enter your password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          errorMessage={
            touched.password && errors.password ? errors.password : null
          }
        />
      </div>

      <div className="flex justify-between">
        <Checkbox className="text-[#202223]">Remember me</Checkbox>
        <span
          data-cy="forgot_password_link"
          role="presentation"
          onClick={() => void router.push("/forgot-password")}
          className="cursor-pointer text-xs text-[#2C6ECB] sm:text-sm"
        >
          Forgot password?
        </span>
      </div>

      <Button
        data-cy="login_button"
        className="font-medium"
        size="lg"
        type="submit"
        isLoading={isSubmitting}
        isDisabled={isSubmitting}
      >
        Login
      </Button>
    </form>
  );
};

export default withRouter(
  withFormik<
    WithRouterProps & { toast: ToastHook; queryClient: QueryClient },
    SigninPayload
  >({
    mapPropsToValues: ({ toast }) => ({
      email: "",
      password: "",
      toast,
    }),
    validationSchema: SigninSchema,
    handleSubmit: async (payload: SigninPayload, { setSubmitting, props }) => {
      const { toast, ...rest } = payload;
      const { router, queryClient } = props;
      const { redirect_to } = router.query;
      try {
        const { data } = await serverApi.post("/auth/signin", rest);
        localStorage.setItem(sessionConfig.user, JSON.stringify(data?.user));

        if (data?.user?.type === USER_TYPES.ADMIN) {
          return router.replace(
            `/select-store${
              redirect_to ? `?redirect_to=${String(redirect_to)}` : ""
            }`,
          );
        }

        if (!data?.stores?.length) {
          return router.replace("/onboarding/connect-pos");
        }
        if (data.stores.length > 1) {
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

        const userStore = data?.stores[0] as Store;

        // set single store if user has only one store
        localStorage.setItem(sessionConfig.activeStore, userStore.store_id);
        queryClient.clear(); // Reset any previously stored cache queries

        localStorage.setItem(sessionConfig.store, JSON.stringify(userStore));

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
      } catch (err) {
        if (axios.isAxiosError(err)) {
          if ([401, 403, 400].includes(Number(err.response?.status))) {
            toast.error("Incorrect email or password.");
            return;
          }

          const msg = err.response?.data?.message || err.message;
          toast.error(msg as string);
        }

        Sentry.captureException(err);
      } finally {
        setSubmitting(false);
      }
    },
  })(SigninForm),
);
