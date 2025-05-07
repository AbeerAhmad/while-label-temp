import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Form, Formik, FormikHelpers } from "formik";
import { useRouter } from "next/router";
import React, { FunctionComponent, ReactElement } from "react";

import useToast from "@/hooks/v2/useToast";

import { USER_TYPES } from "../../config/constants";
import sessionConfig from "../../config/session";
import serverApi from "../../lib/apiInstances/serverApi";
import styles from "../../styles";
import { Store, User } from "../../types";
import { getFromLocalStorage } from "../../utils";
import { ChangePasswordSchema } from "../../validations";
import Button from "../v2/Button";
import Input from "../v2/Input";

type Password = {
  password: string;
  confirm_password: string;
};

const ResetPasswordForm: FunctionComponent<{ goToRoute?: string }> = ({
  goToRoute,
}): ReactElement => {
  const toast = useToast();
  const router = useRouter();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const queryClient = useQueryClient();

  const submit = async (
    payload: Password,
    helpers: FormikHelpers<Password>,
  ) => {
    try {
      helpers.setSubmitting(true);
      await serverApi.put(`/users/${String(user?.user_id)}`, payload);

      if (user?.type === USER_TYPES.ADMIN) {
        return router.replace("/select-store");
      }

      if (
        [USER_TYPES.MERCHANT].includes(String(user?.type)) &&
        user?.store_ids.length
      ) {
        const { data } = await serverApi.get(`/users/${user.user_id}/stores`);
        if (!data?.stores?.length) {
          return router.replace("/no-access");
        }

        if (data.stores.length > 1) {
          localStorage.setItem(
            sessionConfig.stores,
            JSON.stringify(data?.stores),
          );
          return await router.replace("/select-store");
        }

        const userStore = data?.stores[0] as Store;

        // set single store if user has only one store
        localStorage.setItem(sessionConfig.store, JSON.stringify(userStore));
        localStorage.setItem(sessionConfig.activeStore, userStore.store_id);
        queryClient.clear();
        queryClient.setQueryData(["store", userStore?.store_id], userStore);

        if (!userStore.active) {
          return router.replace("/no-access");
        }

        await serverApi.post("/auth/set-access", {
          active: userStore.active,
          trial_expired: false,
        });
      }

      toast.success("Password successfully changed.");
      await router.replace(goToRoute ? goToRoute : "/dashboard");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg: string = error?.response?.data?.message || error?.message;
        toast.error(msg);
      }
    } finally {
      helpers.setSubmitting(false);
    }
  };

  return (
    <Formik<Password>
      initialValues={{ password: "", confirm_password: "" }}
      validationSchema={ChangePasswordSchema}
      onSubmit={submit}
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
              type="password"
              name="password"
              id="password"
              label="New password"
              placeholder="Enter your password"
              isPassword
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              errorMessage={
                touched.password && errors.password ? errors.password : null
              }
            />
            <p className="mt-1 text-pd-gray-550">At least 8 characters </p>
          </div>

          <div>
            <Input
              type="password"
              name="confirm_password"
              id="confirm_password"
              label="Confirm password"
              placeholder="Enter your password"
              isPassword
              value={values.confirm_password}
              onChange={handleChange}
              onBlur={handleBlur}
              errorMessage={
                touched.confirm_password && errors.confirm_password
                  ? errors.confirm_password
                  : null
              }
            />
            <p className="mt-1 text-pd-gray-550">At least 8 characters </p>
          </div>
          <Button
            type="submit"
            className="is-large w-full"
            isDisabled={isSubmitting}
            isLoading={isSubmitting}
          >
            Reset
          </Button>
        </Form>
      )}
    </Formik>
  );
};

export default ResetPasswordForm;
