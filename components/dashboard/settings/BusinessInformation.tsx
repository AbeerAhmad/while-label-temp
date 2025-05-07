import { Form, Formik, FormikHelpers } from "formik";
import { useRouter } from "next/router";
import React, {
  ChangeEvent,
  FC,
  ReactElement,
  useEffect,
  useState,
} from "react";

import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import Sentry from "@/lib/sentry";

import sessionConfig from "../../../config/session";
import usePermissions from "../../../hooks/v2/usePermissions";
import useToast from "../../../hooks/v2/useToast";
import { User } from "../../../types";
import { getFromLocalStorage } from "../../../utils";
import { logout } from "../../../utils/auth";
import { UpdateStoreSchema } from "../../../validations";
import Accordion from "../../v2/Accordion";
import Button from "../../v2/Button";
import Input from "../../v2/Input";

type BusinessInformationForm = {
  phone: string;
  name: string;
  email: string;
  website: string;
  currency: string;
  country_code: string;
};

type StoreDetailsMutateType = {
  email: string;
  name: string;
  phone: string;
  website: string;
};

const BusinessInformation: FC = (): ReactElement => {
  const InitialData = {
    phone: "",
    name: "",
    email: "",
    website: "",
    currency: "USD",
    country_code: "",
  };
  const { data: store } = useGetActiveStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const [initialValues, setValues] =
    useState<BusinessInformationForm>(InitialData);
  const { hasPermission } = usePermissions(user);

  const updateBusinessInformationPermissions = hasPermission(
    "businessInformation:update",
  );

  const toast = useToast();
  const router = useRouter();
  const updateStore = useUpdateStore<StoreDetailsMutateType>();

  const handleNameChange = (
    e: ChangeEvent<HTMLInputElement>,
    setFieldValue: (field: string, value: string) => void,
  ) => {
    setFieldValue("name", e.target.value);
  };

  const submit = (
    payload: BusinessInformationForm,
    helpers: FormikHelpers<BusinessInformationForm>,
  ) => {
    const filteredData = Object.fromEntries(
      Object.entries(payload).filter(
        ([key]) => key !== "currency" && key !== "country_code",
      ),
    ) as StoreDetailsMutateType;

    updateStore.mutate(filteredData, {
      onSuccess: () => {
        toast.success("Business information updated successfully");
        helpers.resetForm({ values: payload });
      },
      onSettled: () => {
        helpers.setSubmitting(false);
      },
      onError: (err) => {
        Sentry.captureException(err);
      },
    });
  };

  useEffect(() => {
    if (!store?.store_id) {
      void (async () => {
        await logout();
        await router.replace("/signin");
      });
    }

    setValues({
      phone: store?.phone ?? "",
      name: store?.name ?? "",
      email: store?.email ?? "",
      website: store?.website ?? "",
      currency: store?.currency ?? "USD",
      country_code: store?.country_code ?? "",
    });
  }, [setValues]);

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
        handleBlur,
        setFieldValue,
        handleSubmit,
        dirty,
      }) => (
        <div className="w-full ">
          <Accordion
            className="border-none !px-0 md:border-1 md:border-solid md:border-pd-gray-300"
            title={
              <div className="flex w-full items-center justify-between gap-2 md:gap-0">
                <h1 className="text-lg font-medium">Business information`</h1>
                <Button
                  isLoading={isSubmitting}
                  isDisabled={
                    isSubmitting ||
                    !dirty ||
                    !updateBusinessInformationPermissions
                  }
                  onClick={() => handleSubmit()}
                  type="submit"
                >
                  Save
                </Button>
              </div>
            }
          >
            <Form className="w-full">
              <div className="flex flex-row flex-wrap justify-between gap-2 ">
                <Input
                  className="w-full lg:w-[49%]"
                  type="text"
                  name="name"
                  id="name"
                  label="Business name"
                  placeholder='e.g "Farm Fresh"'
                  isDisabled={!updateBusinessInformationPermissions}
                  value={values.name}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    handleNameChange(e, setFieldValue)
                  }
                  onBlur={handleBlur}
                  errorMessage={touched.name && errors.name ? errors.name : ""}
                />
                <Input
                  type="tel"
                  className="w-full lg:w-[49%]"
                  name="phone"
                  id="phone"
                  label="Phone number"
                  placeholder='e.g "+18888882223"'
                  isDisabled={!updateBusinessInformationPermissions}
                  value={values.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.phone && errors.phone ? errors.phone : ""
                  }
                />
                <Input
                  type="text"
                  name="email"
                  id="email"
                  label="Email"
                  className="w-full lg:w-[49%]"
                  placeholder="info@perdiemcoffee.com"
                  isDisabled={!updateBusinessInformationPermissions}
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.email && errors.email ? errors.email : ""
                  }
                />
                <Input
                  type="text"
                  name="website"
                  id="website"
                  className="w-full lg:w-[49%]"
                  label="Website"
                  placeholder="www.tryperdiem.com"
                  isDisabled={!updateBusinessInformationPermissions}
                  value={values.website}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.website && errors.website ? errors.website : ""
                  }
                />
                <div className="w-full lg:w-[49%]">
                  <div className="flex justify-between">
                    <label
                      className={`mb-1 text-sm text-pd-gray-600`}
                      htmlFor="Country"
                    >
                      Country
                    </label>
                  </div>
                  <h1 className="rounded-lg border border-[#D2D5D8] bg-[#FAFBFB] p-2 pl-4 align-middle text-sm leading-6 text-pd-gray-450">
                    {values.country_code}{" "}
                  </h1>
                </div>
                <div className="w-full lg:w-[49%]">
                  <div className="flex justify-between">
                    <label
                      className={`mb-1 text-sm text-pd-gray-600`}
                      htmlFor="Currency"
                    >
                      Currency
                    </label>
                  </div>
                  <h1 className="rounded-lg border border-[#D2D5D8] bg-[#FAFBFB] p-2 pl-4 align-middle text-sm leading-6 text-pd-gray-450">
                    {values.currency}
                  </h1>
                </div>
              </div>
            </Form>
          </Accordion>
        </div>
      )}
    </Formik>
  );
};

export default BusinessInformation;
