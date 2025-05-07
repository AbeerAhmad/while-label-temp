import { Divider, Image, Link } from "@nextui-org/react";
import NextImage from "next/image";
import { useRouter } from "next/router";
import type { FC } from "react";
import React, { useEffect, useState } from "react";

import {
  IMAGE_DIMENSIONS,
  MAX_IMAGE_SIZE,
  UPLOAD_TYPES,
} from "@/config/constants";
import sessionConfig from "@/config/session";
import { useAdminUpdateStore } from "@/hooks/mutations/admin/store/useAdminStoreMutation";
import useGetAdminStore from "@/hooks/queries/admin/store/useGetAdminStore";
import useFileUpload from "@/hooks/useFileUpload";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { logger } from "@/lib/logger";
import { Store, User } from "@/types";
import { getFromLocalStorage } from "@/utils";

import Accordion from "../v2/Accordion";
import Button from "../v2/Button";
import Checkbox from "../v2/Checkbox";
import FileUploadInput from "../v2/FileUploadInput";
import Logo from "../v2/Logo";
import Modal from "../v2/Modal";
import PopoverPicker from "../v2/PopoverPicker";

const GeneralAdminCustomization: FC = () => {
  const router = useRouter();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store } = useGetAdminStore(
    (router.query.store_id as string) ?? "",
  );

  const updateAdminStore = useAdminUpdateStore(store?.store_id ?? "");

  const [logoUrl, setLogoUrl] = useState("");
  const [appIconUrl, setAppIconUrl] = useState("");
  const [primaryColor, setPrimaryColor] = useState("");
  const [splashScreenUrl, setSplashScreenUrl] = useState("");
  const [splashScreenColor, setSplashScreenColor] = useState("");
  const [useSameImageUrl, setUseSameImageUrl] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);

  const { hasPermission } = usePermissions(user);
  const logoUpload = useFileUpload({
    mimeTypes: ["image/png"],
    maxSize: MAX_IMAGE_SIZE,
    maxDimension: useSameImageUrl
      ? IMAGE_DIMENSIONS.APP_LAUNCH_DIMENSION
      : IMAGE_DIMENSIONS.BRAND_LOGO_DIMENSION,
    aspectRatio: 1,
  });
  const splashScreenUpload = useFileUpload({
    mimeTypes: ["image/jpeg", "image/png", "image/jpg"],
    maxSize: MAX_IMAGE_SIZE,
    maxDimension: IMAGE_DIMENSIONS.SPLASH_SCREEN_DIMENSION,
  });
  const appIconUpload = useFileUpload({
    mimeTypes: ["image/png"],
    maxSize: MAX_IMAGE_SIZE,
    checkTransparency: true,
    maxDimension: IMAGE_DIMENSIONS.APP_LAUNCH_DIMENSION,
  });
  const generalCustomizationController = useModal();
  const toast = useToast();
  const updateAppLogosPermissions = hasPermission("appLogos:update");

  useEffect(() => {
    const setValues = (payload: Store) => {
      setLogoUrl(payload?.logo_url ?? "");
      setAppIconUrl(payload?.app_icon_url ?? "");
      setSplashScreenUrl(payload?.splash_screen_image_url ?? "");
      setPrimaryColor(payload?.primary_color ?? "");
      setSplashScreenColor(payload?.splash_screen_background_color ?? "");
      setUseSameImageUrl(
        payload?.logo_url === payload?.splash_screen_image_url &&
          payload?.logo_url === payload?.app_icon_url,
      );
    };

    if (store) {
      setValues(store);
    }
  }, [store]);

  const submit = () => {
    if (!updateAppLogosPermissions) {
      toast.error("Insufficient permission to update the general settings");
    }
    setLoading(true);
    const payload = {
      logo_url: useSameImageUrl ? appIconUrl : logoUrl,
      splash_screen_image_url: useSameImageUrl ? appIconUrl : splashScreenUrl,
      app_icon_url: appIconUrl,
      splash_screen_background_color: splashScreenColor,
      primary_color: primaryColor,
    };
    logger.info(
      `StoreId: ${
        store?.store_id ?? ""
      }, Updating general customization settings`,
    );
    logger.info(`Data: ${JSON.stringify(payload)}`);
    logger.info(
      `UserId: ${user?.user_id ?? ""} & Email: ${
        user?.email ?? ""
      } updated the general customization settings`,
    );
    updateAdminStore.mutate(payload, {
      onSuccess: () => {
        toast.success("General customization settings updated successfully");
      },
      onSettled: () => {
        setLoading(false);
      },
    });
  };
  const isSame =
    store?.logo_url === store?.splash_screen_image_url &&
    store?.logo_url === store?.app_icon_url;
  const isDisabled =
    store?.logo_url === logoUrl &&
    store?.app_icon_url === appIconUrl &&
    store?.splash_screen_image_url === splashScreenUrl &&
    store?.primary_color === primaryColor &&
    store?.splash_screen_background_color === splashScreenColor &&
    isSame === useSameImageUrl;
  return (
    <div className="bg-white sm:p-0">
      <Accordion
        showOpenAccordion={true}
        contentClass="border-t border-pd-gray-300 px-0"
        textValue="Dynamic notifications"
        title={
          <div className="flex w-full flex-col  items-start justify-start gap-2 md:flex-row md:items-center md:justify-between md:gap-0">
            <h1 className="text-lg font-medium">General</h1>
            <Link
              className="text-sm text-[#2C6ECB]"
              onClick={generalCustomizationController.openModal}
            >
              Preview
            </Link>
          </div>
        }
      >
        <div className="flex flex-col">
          {/* General Logo */}
          <Accordion
            textValue="Advanced settings"
            variant="light"
            contentClass="px-4"
            titleClass="text-base font-medium"
            className="!border-none"
            title={"Logo"}
          >
            <div className="flex flex-col gap-3">
              <div>
                <Checkbox
                  isSelected={useSameImageUrl}
                  onValueChange={(value) => {
                    setUseSameImageUrl(value);
                  }}
                >
                  Use the same logo for all
                </Checkbox>
              </div>

              {useSameImageUrl ? (
                <div className="flex w-full flex-col gap-2">
                  <h1 className="text-sm text-[#202223]">
                    Brand logo & app launch icon
                  </h1>
                  <FileUploadInput
                    showChangeImage={true}
                    upload={logoUpload}
                    value={appIconUrl}
                    store_id={store?.store_id}
                    handleChange={(value) => {
                      setLogoUrl(value);
                      setSplashScreenUrl(value);
                      setAppIconUrl(value);
                      logoUpload.clear();
                    }}
                    dimension={IMAGE_DIMENSIONS.APP_LAUNCH_DIMENSION}
                  />
                </div>
              ) : (
                <div className="flex w-full flex-col gap-3 md:flex-row">
                  <div className="flex w-full flex-col gap-2">
                    <h1 className="text-sm text-[#202223]">Brand logo</h1>

                    <FileUploadInput
                      showChangeImage={true}
                      type={UPLOAD_TYPES.LOGO}
                      upload={logoUpload}
                      value={logoUrl}
                      store_id={store?.store_id}
                      handleChange={(value) => {
                        setLogoUrl(value);
                        logoUpload.clear();
                      }}
                      dimension={IMAGE_DIMENSIONS.BRAND_LOGO_DIMENSION}
                    />
                  </div>
                  <div className="flex w-full flex-col gap-2">
                    <h1 className="text-sm text-[#202223]">App launch icon</h1>

                    <FileUploadInput
                      showChangeImage={true}
                      type={UPLOAD_TYPES.APP_ICON}
                      upload={appIconUpload}
                      value={appIconUrl}
                      store_id={store?.store_id}
                      handleChange={(value) => {
                        setAppIconUrl(value);
                        appIconUpload.clear();
                      }}
                      dimension={IMAGE_DIMENSIONS.APP_LAUNCH_DIMENSION}
                    />
                  </div>
                </div>
              )}
            </div>
          </Accordion>
          <div className="p-4">
            <Divider />
          </div>
          {/* General Brand colors */}
          <Accordion
            textValue="Advanced settings"
            variant="light"
            contentClass="px-4"
            titleClass="text-base font-medium"
            className="!border-none"
            title={"Brand colors"}
          >
            <div className="flex w-full flex-col gap-3">
              <h1 className="text-[#202223]">
                Incorporate your brand&apos;s color palette to be utilized in
                other sections of the Per Diem Studio.
              </h1>

              <div className="flex flex-col gap-2">
                <h1 className="text-sm text-[#202223]">Primary color</h1>
                <PopoverPicker
                  buttonClass="max-w-[3rem] min-h-[3rem] min-w-0"
                  aria-label="order location"
                  colorHex={primaryColor}
                  setColorHex={(value: string) => {
                    setPrimaryColor(value);
                  }}
                />
              </div>
            </div>
          </Accordion>
          <div className="p-4">
            <Divider />
          </div>
          {/* General Splash Screen */}
          <Accordion
            textValue="Advanced settings"
            variant="light"
            contentClass="px-4"
            titleClass="text-base font-medium"
            className="!border-none"
            title={"Splash screen"}
          >
            <div className="flex w-full flex-col gap-3">
              <h1 className="text-[#202223]">
                Update your splash screen logo and background color
              </h1>
              <div className="flex w-full flex-col gap-2">
                <h1 className="text-sm text-[#202223]">Splash screen logo</h1>
                {useSameImageUrl ? (
                  <FileUploadInput
                    showChangeImage={true}
                    upload={logoUpload}
                    value={appIconUrl}
                    store_id={store?.store_id}
                    handleChange={(value) => {
                      setLogoUrl(value);
                      setSplashScreenUrl(value);
                      setAppIconUrl(value);
                      logoUpload.clear();
                    }}
                    dimension={IMAGE_DIMENSIONS.APP_LAUNCH_DIMENSION}
                  />
                ) : (
                  <FileUploadInput
                    showChangeImage={true}
                    type={UPLOAD_TYPES.SPLASH_SCREEN}
                    upload={splashScreenUpload}
                    value={splashScreenUrl}
                    store_id={store?.store_id}
                    handleChange={(value) => {
                      setSplashScreenUrl(value);
                      splashScreenUpload.clear();
                    }}
                    dimension={IMAGE_DIMENSIONS.SPLASH_SCREEN_DIMENSION}
                  />
                )}
              </div>
              <div className="flex flex-col gap-2">
                <h1 className="text-sm text-[#202223]">Background color</h1>
                <PopoverPicker
                  buttonClass="max-w-[3rem] min-h-[3rem] min-w-0"
                  aria-label="order location"
                  colorHex={splashScreenColor}
                  setColorHex={(value: string) => {
                    setSplashScreenColor(value);
                  }}
                />
              </div>
            </div>
          </Accordion>
          <div className="p-4">
            <Divider />
          </div>
          <div className="flex w-full justify-end px-4">
            <Button
              radius="sm"
              isLoading={loading}
              isDisabled={loading || !updateAppLogosPermissions || isDisabled}
              className="text-sm"
              onClick={() => {
                void submit();
              }}
            >
              Save
            </Button>
          </div>
        </div>
      </Accordion>
      <Modal
        onOpen={generalCustomizationController.openModal}
        isOpen={generalCustomizationController.isOpen}
        onOpenChange={generalCustomizationController.onOpenChange}
        onClose={generalCustomizationController.closeModal}
        size="full"
        title="Preview"
        baseClass="overflow-y-auto "
        showSuccessButton={false}
        showOpenButton={false}
        showModalFooter={false}
        showDivider={false}
      >
        <div className="relative flex flex-col items-center justify-center md:flex-row">
          <div className="relative h-full min-w-max">
            <Image
              as={NextImage}
              src={"/app-customization/Splash-BG-Frame.png"}
              width={350}
              height={350}
              alt="iphone-frame"
              className="object-contain"
            />
            <div
              style={{
                backgroundColor: splashScreenColor,
              }}
              className="absolute bottom-[2.8rem] left-[2.2rem] z-10 h-[89.5%] w-[17.5rem] rounded-[3.5rem] "
            >
              <Logo
                className="flex size-full items-center justify-center"
                height={65}
                width={65}
              />
            </div>
          </div>
          <div className="relative h-full min-w-max">
            <Image
              as={NextImage}
              src={"/app-customization/Home-Screen-BG.png"}
              width={350}
              height={350}
              alt="iphone-frame"
              className="object-contain"
            />
            <div className="absolute bottom-[2.8rem] left-[2.2rem] z-10 h-[89.5%] w-[17.5rem] rounded-[3.5rem] ">
              <Logo
                className="flex size-full items-center justify-center pl-14 pt-3"
                height={45}
                width={45}
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default GeneralAdminCustomization;
