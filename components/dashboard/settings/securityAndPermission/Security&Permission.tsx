import { Image, Link } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Form, Formik, FormikHelpers } from "formik";
import getConfig from "next/config";
import NextImage from "next/image";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { IoLinkOutline } from "react-icons/io5";

import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import sessionConfig from "@/config/session";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { PublicRuntimeConfig, Store, User } from "@/types";
import { getFromLocalStorage } from "@/utils";
import { logout, squareAuthURL } from "@/utils/auth";
import { ChangePasswordSchema } from "@/validations";

import Logo from "../../../Logo";
import Chip from "../../../v2/Chip";
import ConfirmationModal from "../../../v2/ConfirmationModal";
import Input from "../../../v2/Input";
import Modal from "../../../v2/Modal";
import Spinner from "../../../v2/Spinner";
import SecurityFeatureFlags from "./SecurityFeatureFlags";

const { SQUARE_BASE_PATH, SQUARE_APPLICATION_ID, DEBUG_MODE, MERCHANT_SCOPES } =
  getConfig().publicRuntimeConfig as PublicRuntimeConfig;

type Password = {
  password: string;
  confirm_password: string;
};

const SecurityAndPermission = () => {
  const user = getFromLocalStorage<User>(sessionConfig?.user);
  const { data: store, isLoading } = useGetActiveStore();
  const router = useRouter();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const [disconnecting, setDisconnect] = useState(false);
  const [refreshingToken, setRefreshingToken] = useState(false);

  const disconnectModalController = useModal();
  const passwordModalController = useModal();
  const confirmationModalController = useModal();
  const { hasPermission } = usePermissions(user);
  const queryClient = useQueryClient();

  const updatePermissionSettingsPermissions = hasPermission(
    "permissionSettings:update",
  );

  useEffect(() => {
    if (!router.query?.store_id) {
      setLoading(false);
      return;
    }

    void (async () => {
      const result = await fetchStore(String(router.query?.store_id));
      localStorage.setItem(sessionConfig.store, JSON.stringify(result));
      queryClient.setQueryData(["store", result?.store_id], result);
    })();
  }, [router.query]);

  const fetchStore = useCallback(async (store_id: string) => {
    const { data } = await serverApi.get(`/stores/${store_id}`);
    setLoading(false);
    const store = data?.store as Store;
    return store;
  }, []);

  const disconnectPOS = useCallback(async () => {
    try {
      setDisconnect(true);
      const { data } = await serverApi.delete(
        `/stores/${String(store?.store_id)}/disconnect-pos`,
      );

      await serverApi.post(`/auth/set-access`, { active: data?.store?.active });
      setDisconnect(false);
      localStorage.setItem(sessionConfig?.store, JSON.stringify(data?.store));
      queryClient.setQueryData(["store", data?.store?.store_id], data?.store);
      localStorage.removeItem(sessionConfig?.products);
      localStorage.removeItem(sessionConfig?.customers);
      localStorage.removeItem(sessionConfig?.categories);
      toast.success("Store disconnected successfully");
      disconnectModalController.closeModal();
    } catch (error) {
      setDisconnect(false);
      disconnectModalController.closeModal();
      toast.error("An error occurred disconnecting your store.");
    }
  }, [disconnectModalController?.isOpen]);

  const isScopeExisting = MERCHANT_SCOPES.every((e: string) =>
    store?.permissions?.includes(e),
  );

  const missingPermissions = useMemo(
    () =>
      MERCHANT_SCOPES.filter((scope) => !store?.permissions?.includes(scope)),
    [store],
  );

  const authenticate = async () => {
    if (isScopeExisting) return;
    setRefreshingToken(true);
    setRedirecting(true);

    await serverApi.post("/set-refresh-permission", null);
    const url =
      `${SQUARE_BASE_PATH}/oauth2/authorize?client_id=` +
      `${SQUARE_APPLICATION_ID}&response_type=code&scope=${(
        MERCHANT_SCOPES as []
      ).join("+")}&state=${Date.now()}&session=${String(DEBUG_MODE)}`;
    window.location.replace(url);
    setRefreshingToken(false);
  };

  const submit = async (
    payload: Password,
    helpers: FormikHelpers<Password>,
  ) => {
    try {
      helpers.setSubmitting(true);
      const response = await serverApi.put(
        `/users/${String(user?.user_id)}`,
        payload,
      );
      localStorage.setItem(
        sessionConfig?.user,
        JSON.stringify(response?.data?.user),
      );
      passwordModalController.closeModal();
      toast.success("Password successfully changed.");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg: string = error?.response?.data?.message || error?.message;
        toast.error(msg);
      }
    } finally {
      helpers.setSubmitting(false);
    }
  };

  if (isLoading || loading) {
    return (
      <div className="flex min-h-[50dvh] w-full flex-col items-center justify-center">
        <Spinner loading size="lg" />
      </div>
    );
  }

  return (
    <div className="w-full">
      {store?.active ? (
        <div>
          <Spinner
            loading={refreshingToken}
            className="!font-medium"
            overlayEffect
            label="Refreshing Access Token"
            size="lg"
          />

          <div className="flex w-full flex-col gap-4 md:pt-2">
            <div className="border-1 md:rounded-xl">
              <Accordion
                className=" !rounded-none !border-none !bg-white !p-0 md:!rounded-xl"
                titleClass="!p-0 font-medium"
                title="Security"
              >
                <div>
                  <SecurityFeatureFlags />
                  <div className="flex flex-wrap items-center gap-2 pt-6">
                    <Button
                      className="whitespace-nowrap font-medium hover:bg-blue-900"
                      onClick={passwordModalController.openModal}
                      role="presentation"
                    >
                      <p className="break-all text-sm">Change Password</p>
                    </Button>
                    <Button
                      color="danger"
                      className="!bg-red-600 font-medium hover:!bg-red-800 "
                      onClick={confirmationModalController.openModal}
                      role="presentation"
                    >
                      Logout
                    </Button>
                  </div>
                </div>
              </Accordion>
            </div>
            <div className="border-1 md:rounded-xl">
              <Accordion
                contentClass="border-t border-pd-gray-300 !p-0 "
                className="!rounded-none !border-none !bg-white !p-0 md:!rounded-xl"
                title={
                  <div className="flex w-full flex-wrap  justify-between gap-2">
                    POS permissions
                    {missingPermissions?.length > 0 ? (
                      <Chip
                        className="border-none bg-[#FED3D1] font-medium"
                        color="danger"
                        variant="dot"
                      >
                        {missingPermissions.length} missing
                      </Chip>
                    ) : (
                      <Chip
                        className="border-none bg-[#AEE9D1] font-medium"
                        color="success"
                        startContent={
                          <span
                            className={`ml-1 size-2 rounded-full bg-[#007F5F]`}
                          />
                        }
                      >
                        Connected
                      </Chip>
                    )}
                  </div>
                }
              >
                {missingPermissions.length > 0 ? (
                  <div className="mb-2 flex w-full items-start gap-2 border-y border-[#D72C0D] bg-[#FED3D1] p-4 ">
                    <div className="size-[1.30rem] items-center sm:size-5 sm:items-start">
                      <Image
                        as={NextImage}
                        width={100}
                        height={100}
                        src="/svg/diamond-alert.svg"
                        alt="diamond"
                      />
                    </div>
                    <span className=" w-80 text-sm font-normal sm:w-full">
                      You have missing permissions. Refresh access token to
                      connect again.
                    </span>
                  </div>
                ) : (
                  <h3 className="px-4 py-2 text-sm font-normal">
                    All POS permissions are granted.
                  </h3>
                )}

                <div className="flex flex-wrap gap-2 px-4 py-2 md:gap-2 ">
                  <div>
                    <Button
                      onClick={authenticate}
                      className="w-40 whitespace-nowrap font-medium hover:bg-blue-900 md:min-w-[120px]"
                      isDisabled={
                        isScopeExisting ||
                        !store?.active ||
                        redirecting ||
                        !updatePermissionSettingsPermissions
                      }
                    >
                      <span>Refresh access token</span>
                    </Button>
                  </div>

                  <div>
                    <Button
                      className="!bg-red-600 font-medium hover:!bg-red-800 active:bg-transparent"
                      onClick={disconnectModalController.openModal}
                      isDisabled={!updatePermissionSettingsPermissions}
                    >
                      Disconnect
                    </Button>
                  </div>
                </div>
              </Accordion>
            </div>

            <ConfirmationModal
              onOpen={confirmationModalController.openModal}
              isOpen={confirmationModalController.isOpen}
              onOpenChange={confirmationModalController.onOpenChange}
              onClose={confirmationModalController.closeModal}
              title="Logout?"
              successButtonLoader={loading}
              handleSubmit={async () => {
                setLoading(true);
                await logout();
                void router.replace("/signin");
                confirmationModalController.closeModal();
              }}
            >
              <h1>Are you sure you want to logout of your account?</h1>
            </ConfirmationModal>

            <ConfirmationModal
              onOpen={disconnectModalController.openModal}
              isOpen={disconnectModalController.isOpen}
              onOpenChange={disconnectModalController.onOpenChange}
              onClose={disconnectModalController.closeModal}
              title="Disconnect from POS provider"
              successButtonLoader={disconnecting}
              handleSubmit={disconnectPOS}
            >
              <h1>Are you sure you want to perform this action?</h1>
            </ConfirmationModal>

            <ConfirmationModal
              onOpen={disconnectModalController.openModal}
              isOpen={disconnectModalController.isOpen}
              onOpenChange={disconnectModalController.onOpenChange}
              onClose={disconnectModalController.closeModal}
              title="Disconnect from POS provider"
              successButtonLoader={disconnecting}
              handleSubmit={disconnectPOS}
            >
              <h1>Are you sure you want to perform this action?</h1>
            </ConfirmationModal>
          </div>
          <div>
            <Formik
              initialValues={{ password: "", confirm_password: "" }}
              onSubmit={submit}
              validationSchema={ChangePasswordSchema}
              enableReinitialize
            >
              {({
                values,
                touched,
                handleSubmit,
                errors,
                handleChange,
                isSubmitting,
                handleBlur,
                dirty,
              }) => (
                <Modal
                  showOpenButton={false}
                  title="Change Password"
                  placement="top"
                  size="3xl"
                  successButtonLoader={isSubmitting}
                  successButtonLabel="Save"
                  handleSubmit={handleSubmit}
                  isDisabled={!dirty}
                  isOpen={passwordModalController.isOpen}
                  onOpenChange={passwordModalController.onOpenChange}
                  onClose={passwordModalController.closeModal}
                >
                  <Form className="mt-6 size-full space-y-8">
                    <Input
                      type="password"
                      name="password"
                      minLength={8}
                      id="password"
                      label="New Password"
                      isPassword
                      value={values.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      errorMessage={
                        touched.password && errors.password
                          ? errors.password
                          : ""
                      }
                    />

                    <Input
                      type="password"
                      name="confirm_password"
                      id="confirm_password"
                      label="Confirm Password"
                      minLength={8}
                      isPassword
                      value={values.confirm_password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      errorMessage={
                        touched.confirm_password && errors.confirm_password
                          ? errors.confirm_password
                          : ""
                      }
                    />
                  </Form>
                </Modal>
              )}
            </Formik>
          </div>
        </div>
      ) : (
        <>
          <div className=" fixed left-0 top-0 z-50 flex size-full flex-col items-center justify-center gap-4 bg-[#F0F0F0] px-2">
            <div className="flex w-full items-center justify-center gap-10">
              <Logo className="h-10 px-0 " />
              <IoLinkOutline size={30} />
              <Image
                as={NextImage}
                src={"/onboarding/SquareLogo.png"}
                width={40}
                height={40}
                alt="square_logo"
                className=" object-contain"
              />
            </div>
            <h1 className="px-2 text-center">
              Your account is currently disconnected from your POS
            </h1>
            <h1 className="px-2 text-center text-lg font-medium md:max-w-[35%] md:px-0 md:text-3xl md:font-semibold">
              Connect to Square
            </h1>

            <p className="px-2 text-center md:max-w-[35%] md:px-0">
              For a complete Per Diem experience, link your account with your
              Square POS. This will synchronize your items, categories,
              locations, and more, presenting them on your mobile app.
            </p>

            <Button
              isDisabled={!updatePermissionSettingsPermissions}
              onClick={() => {
                if (!updatePermissionSettingsPermissions) {
                  return toast.error(
                    "Insufficient permissions to perform this action",
                  );
                }
                const url = squareAuthURL();
                window.location.replace(url);
              }}
            >
              Connect to Square
            </Button>

            <Link
              onClick={async () => {
                await logout();
                void router.replace("/signin");
              }}
              className="cursor-pointer text-sm text-[#202223] underline underline-offset-2"
            >
              Logout
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

export default SecurityAndPermission;
