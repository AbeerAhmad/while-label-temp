import { Link } from "@nextui-org/react";
import axios from "axios";
import type { FormikHelpers } from "formik";
import { Form, Formik } from "formik";
import { useRouter } from "next/router";
import type { FunctionComponent } from "react";
import React from "react";

import { FREE_DEMO } from "@/config/constants";
import sessionConfig from "@/config/session";
import { useSignup } from "@/hooks/mutations/auth/signup";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import Sentry from "@/lib/sentry";
import { clearUndefinedAndNull, getErrorMessage } from "@/utils";
import { squareAuthURL } from "@/utils/auth";
import { SignupSchema } from "@/validations";

import Button from "../v2/Button";
import Input from "../v2/Input";

const SignupForm: FunctionComponent<{
  freeDemo?: boolean;
  disabled?: boolean;
}> = ({ freeDemo = false, disabled }) => {
  const initialValues = {
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    force_duplicate: false,
  };
  const toast = useToast();

  const router = useRouter();
  const signup = useSignup();

  const submit = (
    payload: typeof initialValues,
    helpers: FormikHelpers<typeof initialValues>,
  ) => {
    const { setFieldError } = helpers;

    const response = signup.mutate(
      clearUndefinedAndNull<typeof payload>(payload),
      {
        onSuccess: async () => {
          localStorage.setItem(sessionConfig.user, JSON.stringify(response));

          if (freeDemo) {
            await serverApi.put(`/auth/set-stripe-session`, {
              session_id: FREE_DEMO,
            });

            // redirect to square oauth page
            const url = squareAuthURL();
            window.location.replace(url);
            return;
          }

          if (router.query?.session_id) {
            await router.replace(
              `/onboarding/confirm-payment?session_id=${String(
                router.query.session_id,
              )}`,
            );
            return;
          }

          await router.replace("/onboarding/pricing");
        },
        onError: (error) => {
          if (axios.isAxiosError(error)) {
            if ([409].includes(Number(error.response?.status))) {
              return setFieldError("email", "Email is already in use.");
            }
          }
          toast.error(getErrorMessage(error));
          Sentry.captureException(error);
        },
      },
    );
  };

  return (
    <Formik
      onSubmit={submit}
      initialValues={initialValues}
      validateOnChange={true}
      validationSchema={SignupSchema}
      enableReinitialize
    >
      {({ values, touched, errors, handleBlur, handleChange }) => {
        return (
          <Form>
            <div className="mb-2 flex w-full flex-col gap-2">
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="first_name"
                  name="first_name"
                  id="first_name"
                  placeholder="Enter your first name"
                  className="rounded-lg border-none bg-white"
                  value={values.first_name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.first_name && errors.first_name
                      ? errors.first_name
                      : ""
                  }
                />

                <Input
                  type="last_name"
                  name="last_name"
                  id="last_name"
                  placeholder="Enter your last name"
                  className="rounded-lg border-none bg-white"
                  value={values.last_name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.last_name && errors.last_name
                      ? errors.last_name
                      : ""
                  }
                />
              </div>

              <Input
                type="email"
                name="email"
                id="email"
                placeholder="email@domain.com"
                className="rounded-lg border-none bg-white"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                errorMessage={
                  touched.email && errors.email ? (
                    errors.email === "Email is already in use." ? (
                      <div>
                        Email already in use. Please{" "}
                        <Link
                          size="sm"
                          className="cursor-pointer"
                          onClick={() => router.push("/signin")}
                        >
                          Log in
                        </Link>{" "}
                        or use a different email.
                      </div>
                    ) : (
                      errors.email
                    )
                  ) : (
                    ""
                  )
                }
              />

              <div className="flex flex-col gap-1">
                <Input
                  type="password"
                  name="password"
                  id="password"
                  placeholder="Enter your password"
                  className="rounded-lg border-none bg-white"
                  isPassword
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.password && errors.password ? errors.password : ""
                  }
                />
              </div>
            </div>
            <div className="flex w-full items-center justify-center">
              <Button
                size="lg"
                className="w-full"
                type="submit"
                isLoading={signup.isPending}
                isDisabled={signup.isPending || disabled}
              >
                Sign up
              </Button>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default SignupForm;
