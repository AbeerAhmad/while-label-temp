import { Link } from "@nextui-org/react";
import classNames from "classnames";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { useState } from "react";

import Title from "@/components/PageHeader";
import Button from "@/components/v2/Button";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import FilterableSelect from "@/components/v2/FilterableSelect";
import { languageList } from "@/config/constants";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import {
  clearUndefinedAndNull,
  getErrorMessage,
  getFromLocalStorage,
} from "@/utils";

type NavbarProps = {
  className?: string;
};

const StudioNavbar: React.FC<NavbarProps> = ({ className = "" }) => {
  const router = useRouter();

  const [loader, setloader] = useState(false);
  const {
    theme,
    setUnSavedChanges,
    isUnsavedChanges,
    appInfo,
    setAppLanguage,
    defaultSlides,
    slidesData,
  } = useAdvanceLayout();
  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { hasPermission } = usePermissions(user);
  const updateAppTextsPermissions = hasPermission("theme:update");
  const toast = useToast();
  const languageConfirm = useModal<{
    lang: string;
  }>();
  const [currentLang, setCurrentLang] = useState(store?.language?.name ?? "en");
  const onSave = () => {
    setloader(true);
    try {
      const temp = [...slidesData];
      const payload = temp.map((data) => {
        return clearUndefinedAndNull<(typeof defaultSlides)[0]>(data);
      });
      let errorKey;
      const isValid = slidesData.every((data) =>
        Object.entries(data).every(([k, v]) => {
          if (typeof v === "boolean") return true;
          if (!v?.length) {
            if (k === "image_url") {
              errorKey = "image";
            } else {
              errorKey = k;
            }
          }
          return v.length > 0;
        }),
      );
      if (!isValid && errorKey) {
        if (errorKey === "image") {
          toast.error("You must upload images on all onboarding slides.");
        } else {
          toast.error(`${errorKey as string} is required in onboarding setup.`);
        }
        return;
      }

      updateStore.mutate(
        {
          theme: theme,
          logo_url: appInfo?.logo_url,
          primary_color: appInfo?.primary_color,
          onboarding_config: payload,
        },
        {
          onSuccess: () => {
            setUnSavedChanges(false);
            toast.success("Theme updated successfully");
          },
          onSettled: () => {
            setloader(false);
          },
        },
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };
  const languageListData = languageList.map((item) => {
    return {
      label: (
        <div className="flex items-center gap-2">
          <div className="size-6">
            <Image
              src={`/svg/flag-${item?.key}.svg`}
              alt="emoji"
              width={25}
              height={25}
            />
          </div>
          <p>{item?.value}</p>
        </div>
      ),
      value: `Language - ${item?.value}`,
      key: item?.key,
    };
  });
  const selectLanguage = (lang: string) => {
    updateStore.mutate(
      {
        language: lang,
      },
      {
        onSuccess: (data) => {
          if (data?.language) {
            setAppLanguage(data?.language);
            setCurrentLang(lang);
          }
          languageConfirm?.closeModal();
          toast.success("Language updated successfully");
        },
        onError: () => {
          languageConfirm?.closeModal();
        },
      },
    );
  };
  return (
    <>
      <div
        className={`fixed z-20 flex h-[76px] w-full items-center justify-between border-b border-gray-300 bg-white px-5 md:border-none md:drop-shadow-md ${className}`}
      >
        <div className="flex items-center gap-2">
          <Link
            className=" flex h-full cursor-pointer items-center gap-3 py-4 pl-3  md:w-[150px]"
            onClick={() => router.push(`/dashboard/app-customization`)}
          >
            <div>
              <Image
                width={25}
                height={25}
                src={"/svg/back-button-exit.svg"}
                alt="exit"
              />
            </div>
            <h1 className="hidden text-black md:block">Back</h1>
          </Link>
          <Title
            content="Customize"
            className={classNames(
              "w-[200px] md:w-full inline-block whitespace-nowrap overflow-hidden overflow-ellipsis",
            )}
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex">
            <FilterableSelect
              useSelectStyle
              showSearchBar={false}
              triggerClass="!w-[159px] !h-[50px]"
              aria-label="language selection"
              id="language_selection"
              data={languageListData}
              onSelectionChange={(value) => {
                languageConfirm?.openModal({ lang: value[0] });
              }}
              // defaultSelectedKeys={[store?.language?.name ?? "en"]}
              buttonLabel="Select language"
              parentSelectedKeys={[currentLang]}
            />
          </div>
          <Button
            data-cy="theme_save"
            onClick={onSave}
            isLoading={loader}
            isDisabled={!updateAppTextsPermissions || !isUnsavedChanges}
          >
            <span>Save</span>
          </Button>
        </div>
      </div>
      <ConfirmationModal
        isOpen={languageConfirm.isOpen}
        onOpenChange={languageConfirm.onOpenChange}
        onClose={languageConfirm.closeModal}
        title={`Change mobile app language to ${
          languageConfirm?.modalData?.lang === "fr" ? "French" : "English"
        }?`}
        successButtonLoader={updateStore?.status === "pending"}
        handleSubmit={() => selectLanguage(languageConfirm?.modalData?.lang)}
      >
        <h3 className="py-2">
          Are you sure you want to change the language on your mobile app to{" "}
          {languageConfirm?.modalData?.lang === "fr" ? "French" : "English"}?
        </h3>
      </ConfirmationModal>
    </>
  );
};

export default StudioNavbar;
