import axios from "axios";
import { Form, Formik, FormikHelpers } from "formik";
import { useRouter } from "next/router";
import React, { FC, ReactElement } from "react";

import useToast from "@/hooks/v2/useToast";
import Sentry from "@/lib/sentry";

import sessionConfig from "../../config/session";
import serverApi from "../../lib/apiInstances/serverApi";
import styles from "../../styles";
import { ForgotSchema } from "../../validations";
import Button from "../v2/Button";
import Input from "../v2/Input";

type ForgotPayload = {
  email: string;
};

const ForgotPasswordForm: FC<{ goToRoute?: string }> = ({
  goToRoute,
}): ReactElement => {
  const toast = useToast();
  const router = useRouter();

  const submit = async (
    payload: ForgotPayload,
    helpers: FormikHelpers<ForgotPayload>,
  ) => {
    try {
      helpers.setSubmitting(true);

      await serverApi.post("/auth/forgot-password", payload);

      localStorage.setItem(sessionConfig.tempEmail, payload.email);

      void router.push(goToRoute ? goToRoute : "/verify-code");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const msg: string = err?.response?.data?.message || err?.message;
        toast.error(msg);
        if ([401, 403].includes(Number(err.response?.status))) {
          helpers.setFieldError("email", "Incorrect email or password.");
          return;
        }
      }

      Sentry.captureException(err);
    } finally {
      helpers.setSubmitting(false);
    }
  };

  return (
    <Formik<ForgotPayload>
      initialValues={{
        email: "",
      }}
      onSubmit={submit}
      validationSchema={ForgotSchema}
    >
      {({
        isSubmitting,
        values,
        touched,
        errors,
        handleChange,
        handleBlur,
      }) => (
        <Form className={styles.form}>
          <div>
            <Input
              type="email"
              name="email"
              id="email"
              label="Email address"
              value={values.email}
              placeholder="Enter email address"
              onChange={handleChange}
              onBlur={handleBlur}
              required
              errorMessage={touched.email && errors.email ? errors.email : null}
            />
          </div>

          <Button
            type="submit"
            isDisabled={isSubmitting}
            isLoading={isSubmitting}
          >
            Send Code
          </Button>
        </Form>
      )}
    </Formik>
  );
};

export default ForgotPasswordForm;
