import axios from "axios";
import type { FormikProps } from "formik";
import { withFormik } from "formik";
import type { WithRouterProps } from "next/dist/client/with-router";
import Link from "next/link";
import { withRouter } from "next/router";
import type { FunctionComponent } from "react";
import React from "react";

import Button from "@/components/v2/Button";
import Input from "@/components/v2/Input";
import Sentry from "@/lib/sentry";

import { USER_TYPES } from "../../../config/constants";
import sessionConfig from "../../../config/session";
import serverApi from "../../../lib/apiInstances/serverApi";
import styles from "../../../styles";
import { ToastHook } from "../../../types";
import { logout } from "../../../utils/auth";
import { SigninSchema } from "../../../validations";

type SigninPayload = {
  email: string;
  password: string;
  toast: ToastHook;
};

const AdminSigninForm: FunctionComponent<
  WithRouterProps & FormikProps<SigninPayload>
> = ({
  isSubmitting,
  values,
  touched,
  errors,
  handleChange,
  handleSubmit,
  handleBlur,
}) => {
  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div>
        <Input
          type="email"
          name="email"
          id="email"
          label="Email"
          placeholder=""
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          errorMessage={touched.email && errors.email ? errors.email : null}
        />
      </div>

      <div>
        <Input
          type="password"
          name="password"
          id="password"
          label="Password"
          placeholder=""
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          errorMessage={
            touched.password && errors.password ? errors.password : null
          }
        />
      </div>

      <p>
        <Link
          href="/admin/forgot-password"
          className="float-right font-semibold text-pd-blue-500"
        >
          <span className="mr-1">Forgot Password?</span>
        </Link>
      </p>

      <Button type="submit" isLoading={isSubmitting} isDisabled={isSubmitting}>
        Sign In
      </Button>
    </form>
  );
};

export default withRouter(
  withFormik<WithRouterProps & { toast: ToastHook }, SigninPayload>({
    mapPropsToValues: ({ toast }) => ({
      email: "",
      password: "",
      toast,
    }),
    validationSchema: SigninSchema,
    handleSubmit: async (
      payload: SigninPayload,
      { setSubmitting, setFieldError, props },
    ) => {
      const { toast, ...rest } = payload;
      try {
        const { data } = await serverApi.post("/auth/signin", rest);

        if (data?.user?.type !== USER_TYPES.ADMIN) {
          await logout();
          return toast.error("Unauthorized access.");
        }

        localStorage.setItem(sessionConfig.user, JSON.stringify(data?.user));

        await props.router.replace("/admin");
      } catch (err) {
        if (axios.isAxiosError(err)) {
          if ([401, 403].includes(Number(err.response?.status))) {
            setFieldError("email", "Incorrect email or password.");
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
  })(AdminSigninForm),
);
