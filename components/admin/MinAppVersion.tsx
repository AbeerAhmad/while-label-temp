import { Form, Formik } from "formik";
import { useRouter } from "next/router";
import type { FC } from "react";
import React, { useEffect, useState } from "react";

import { useAdminUpdateStore } from "@/hooks/mutations/admin/store/useAdminStoreMutation";
import useGetAdminStore from "@/hooks/queries/admin/store/useGetAdminStore";
import { useGetAppVersion } from "@/hooks/queries/appVersions/useAppVersionQuery";
import useToast from "@/hooks/v2/useToast";
import { AppVersionSchema } from "@/validations";

import Input from "../../components/v2/Input";
import { PageLayout } from "../../types";
import { RefreshIcon } from "../svg/RefreshIcon";
import Button from "../v2/Button";
import Spinner from "../v2/Spinner";

const MinAppVersion: FC<any> & PageLayout = () => {
  const router = useRouter();
  const { data: store } = useGetAdminStore(
    (router.query.store_id as string) ?? "",
  );
  const {
    data: currentAppVersion,
    isLoading,
    refetch,
    isFetching,
  } = useGetAppVersion({
    storeId: store?.store_id ?? "",
    iosBundleId: store?.ios_bundle_id ?? "",
    androidBundleId: store?.android_bundle_id ?? "",
    enabled: !!store,
  });
  const updateAdminStore = useAdminUpdateStore(store?.store_id ?? "");
  const [initialData, setInitialData] = useState({
    min_app_version: "",
    android_app_version: "",
    ios_app_version: "",
  });

  const toast = useToast();

  useEffect(() => {
    if (store || currentAppVersion) {
      setInitialData({
        ...initialData,
        ...currentAppVersion,
        min_app_version: store?.min_app_version ?? "",
      });
    }
  }, [store, currentAppVersion]);

  if (isLoading) {
    return (
      <div className="flex h-[300px] items-center justify-center">
        <Spinner loading={isLoading} />
      </div>
    );
  }
  const submit = (values: typeof initialData) => {
    updateAdminStore.mutate(
      { min_app_version: values?.min_app_version },
      {
        onSuccess: () => {
          toast.success("App version updated successfully");
        },
      },
    );
  };
  return (
    <div>
      <div className="mb-5">
        <h3 className="mb-2 text-xl font-bold">App version</h3>
      </div>
      <Formik
        validationSchema={AppVersionSchema}
        initialValues={initialData}
        onSubmit={submit}
        validateOnChange
        enableReinitialize
      >
        {({ values, touched, errors, handleChange, handleBlur, dirty }) => (
          <Form>
            <div className="flex flex-col gap-5">
              <div className="flex items-end gap-3">
                <div className="flex flex-1">
                  <Input
                    label="Current ios app version"
                    placeholder="0.0.0"
                    value={values?.ios_app_version}
                    isDisabled
                  />
                </div>
                <div className="flex flex-1">
                  <Input
                    label="Current android app version"
                    placeholder="0.0.0"
                    value={values?.android_app_version}
                    isDisabled
                  />
                </div>
                <Button
                  onClick={() => refetch()}
                  isLoading={isFetching}
                  isDisabled={isFetching}
                  variant="bordered"
                  size="md"
                  color="default"
                  isIconOnly
                >
                  <RefreshIcon />
                </Button>
              </div>
              <div className="flex flex-col gap-3">
                <Input
                  type="text"
                  name={`min_app_version`}
                  id={`min_app_version`}
                  label="Minimum app version"
                  placeholder="0.0.0"
                  value={values.min_app_version}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched?.min_app_version && errors?.min_app_version
                      ? errors?.min_app_version
                      : ""
                  }
                />
              </div>
              <div>
                <Button
                  type="submit"
                  isDisabled={!dirty || updateAdminStore?.isPending}
                  isLoading={updateAdminStore.isPending}
                >
                  Save
                </Button>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default MinAppVersion;
