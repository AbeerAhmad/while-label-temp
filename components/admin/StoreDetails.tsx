import { Form, Formik, FormikHelpers } from "formik";
import { useRouter } from "next/router";
import React, { ChangeEvent, ReactElement, useEffect, useState } from "react";

import { STORE_COUNTRIES } from "@/config/constants";
import { useAdminUpdateStore } from "@/hooks/mutations/admin/store/useAdminStoreMutation";
import useGetAdminStore from "@/hooks/queries/admin/store/useGetAdminStore";
import useToast from "@/hooks/v2/useToast";
import Sentry from "@/lib/sentry";
import { StoreCurrency } from "@/types/Store";

import { UpdateStoreSchema } from "../../validations";
import Title from "../PageHeader";
import Button from "../v2/Button";
import Input from "../v2/Input";
import PhoneNumberInput from "../v2/PhoneNumberInput";
import Select from "../v2/Select";
import Spinner from "../v2/Spinner";
import Switch from "../v2/Switch";

const InitialData = {
  phone: "",
  name: "",
  email: "",
  website: "",
  app_name: "",
  ios_bundle_id: "",
  android_bundle_id: "",
  country_code: "",
};

type BusinessInformationForm = {
  phone: string;
  name: string;
  email: string;
  website: string;
  app_name: string;
  ios_bundle_id: string;
  android_bundle_id: string;
  country_code: string;
  currency?: StoreCurrency;
};

const StoreDetails = (): ReactElement => {
  const router = useRouter();
  useEffect(() => {
    if (!router.query?.store_id) {
      router.back();
    }
  }, [router]);

  const { data: store, isPending } = useGetAdminStore(
    (router.query.store_id as string) ?? "",
  );

  const updateAdminStore = useAdminUpdateStore(store?.store_id ?? "");

  const [editToggle, setEditToggle] = useState(false);
  const toast = useToast();
  const [initialValues, setValues] =
    useState<BusinessInformationForm>(InitialData);
  const submit = (
    payload: BusinessInformationForm,
    helpers: FormikHelpers<BusinessInformationForm>,
  ) => {
    const modifyPayload = {
      ...payload,
      name: payload.name?.trim(),
      app_name: payload.app_name?.trim(),
    };
    updateAdminStore.mutate(modifyPayload, {
      onSuccess: () => {
        toast.success("Store Details Updated successfully.");
      },
      onError: (err) => {
        Sentry.captureException(err);
      },
      onSettled: () => {
        helpers.setSubmitting(false);
      },
    });
  };

  useEffect(() => {
    setValues({
      phone: store?.phone || "",
      name: store?.name || "",
      email: store?.email || "",
      website: store?.website || "",
      ios_bundle_id: store?.ios_bundle_id || "",
      android_bundle_id: store?.android_bundle_id || "",
      app_name: store?.app_name || "",
      country_code: store?.country_code || "US",
      currency: store?.currency || "USD",
    });
  }, [store]);

  if (isPending) {
    return <Spinner loading={isPending} overlayEffect />;
  }

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={submit}
      validateOnChange={false}
      validationSchema={UpdateStoreSchema}
      enableReinitialize
    >
      {({
        isSubmitting,
        values,
        touched,
        errors,
        handleChange,
        setFieldValue,
        setValues,
      }) => (
        <Form className="">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex w-full items-center justify-between gap-2">
              <Title content="Store details" />
              <div className="flex items-center gap-1">
                <span className="font-semibold">Edit</span>
                <Switch
                  name="edit_fields"
                  isSelected={editToggle}
                  onValueChange={(value) => {
                    setEditToggle(value);
                  }}
                />
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-8">
            <div className="flex w-full flex-col items-center gap-4 md:flex-row">
              <Input
                type="text"
                name="name"
                id="name"
                label="Business name"
                placeholder='e.g "Farm Fresh"'
                value={values.name}
                onChange={async (e: ChangeEvent<HTMLInputElement>) => {
                  await setFieldValue("name", e.target.value);
                }}
                errorMessage={touched.name && errors.name ? errors.name : ""}
                isDisabled={!editToggle}
              />
              <PhoneNumberInput
                label="Phone number"
                errMsg={touched.phone && errors.phone ? errors.phone : ""}
                value={values?.phone}
                onChange={async (phone) => {
                  await setFieldValue("phone", phone);
                }}
                onlyCountries={STORE_COUNTRIES?.map((country) => country?.code)}
                disabled={!editToggle}
              />
            </div>

            <div className="flex w-full flex-col items-center gap-4 md:flex-row">
              <Input
                type="text"
                name="website"
                id="website"
                label="Website"
                placeholder='e.g "https//farm-fresh.com"'
                value={values.website}
                onChange={handleChange}
                errorMessage={
                  touched.website && errors.website ? errors.website : ""
                }
                isDisabled={!editToggle}
              />
              <Input
                type="text"
                name="email"
                id="email"
                label="Email"
                value={values.email}
                onChange={handleChange}
                errorMessage={touched.email && errors.email ? errors.email : ""}
                isDisabled={!editToggle}
              />
            </div>
            <Input
              type="text"
              name="app_name"
              id="app_name"
              label="App Name"
              placeholder='e.g "Per Diem"'
              value={values.app_name}
              onChange={async (e: ChangeEvent<HTMLInputElement>) => {
                await setFieldValue("app_name", e.target.value);
              }}
              errorMessage={
                touched.app_name && errors.app_name ? errors.app_name : ""
              }
              isDisabled={!editToggle}
            />
            <div className="flex w-full flex-col items-center gap-3 md:flex-row">
              <Input
                type="text"
                name="ios_bundle_id"
                id="ios_bundle_id"
                label="IOS Bundle Id"
                placeholder="com.tryperdiem.wh.perdiemcoffee"
                value={values.ios_bundle_id}
                onChange={handleChange}
                errorMessage={
                  touched.ios_bundle_id && errors.ios_bundle_id
                    ? errors.ios_bundle_id
                    : ""
                }
                isDisabled={!editToggle}
              />
              <Input
                type="text"
                name="android_bundle_id"
                id="android_bundle_id"
                label="Android Bundle Id"
                placeholder="com.tryperdiem.wh.perdiemcoffee"
                value={values.android_bundle_id}
                onChange={handleChange}
                errorMessage={
                  touched.android_bundle_id && errors.android_bundle_id
                    ? errors.android_bundle_id
                    : ""
                }
                isDisabled={!editToggle}
              />
            </div>
            <div className="flex w-full flex-col items-center gap-4 md:flex-row">
              <Select
                id="country_code"
                name="country_code"
                label="Country"
                placeholder="Select"
                value={"Pakistan"}
                isDisabled={!editToggle}
                selectedKeys={[String(values.country_code)]}
                onChange={(e) => {
                  const country = STORE_COUNTRIES?.find(
                    (country) => country.code === e.target.value,
                  );
                  void setValues({
                    ...values,
                    country_code: country?.code ?? "US",
                    currency: (country?.currency as StoreCurrency) ?? "USD",
                  });
                }}
                data={STORE_COUNTRIES.map((item) => ({
                  key: item.code,
                  value: item.code,
                  label: item.name,
                }))}
              />
              <Input
                type="text"
                name="currency"
                id="currency"
                label="Currency"
                placeholder="com.tryperdiem.wh.perdiemcoffee"
                value={values.currency}
                isDisabled={true}
              />
            </div>
            <div>
              <Button
                type="submit"
                isLoading={isSubmitting}
                isDisabled={isSubmitting || !editToggle}
              >
                Save
              </Button>
            </div>
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default StoreDetails;
