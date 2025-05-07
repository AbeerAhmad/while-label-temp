import getConfig from "next/config";
import React, { createContext, useContext, useMemo, useState } from "react";

import {
  ADVANCE_LAYOUT_THEME,
  BUSINESS_VERTICALS,
  defaultLanguage,
} from "@/config/constants";
import { AdvanceLayoutThemeType, Language, Slide } from "@/types/Store";

import { updateObject } from "../utils/updateObject";

const { CDN_URL } = getConfig().publicRuntimeConfig;

type AppInfo = {
  logo_url: string;
  primary_color: string;
};
type AppInfoKey = "logo_url" | "primary_color";
type Data = {
  theme: AdvanceLayoutThemeType;
  setTheme: (path: string, value: string | object) => void;
  initialaizeTheme: (
    value: AdvanceLayoutThemeType,
    info: AppInfo,
    language: Language,
  ) => void;
  isUnsavedChanges: boolean;
  setUnSavedChanges: (value: boolean) => void;
  appInfo: AppInfo;
  updateAppInfo: (path: AppInfoKey, value: string) => void;
  slidesData: Slide[];
  setSlidesData: React.Dispatch<React.SetStateAction<Slide[]>>;
  activeSlideIndex: number;
  setSlideIndex: React.Dispatch<React.SetStateAction<number>>;
  selectedVertical: string;
  setSelectedVertical: React.Dispatch<React.SetStateAction<string>>;
  defaultSlides: Slide[];
  setAppLanguage: (language: Language) => void;
  i18n: (key: string) => string;
};

const AdvanceStudio = createContext<Data>({
  theme: ADVANCE_LAYOUT_THEME,
  setTheme: () => null,
  initialaizeTheme: () => null,
  isUnsavedChanges: false,
  setUnSavedChanges: () => null,
  updateAppInfo: () => null,
  setAppLanguage: () => null,
  appInfo: {
    logo_url: "",
    primary_color: "",
  },
  slidesData: [],
  setSlidesData: () => null,
  activeSlideIndex: 0,
  setSlideIndex: () => null,
  selectedVertical: "",
  setSelectedVertical: () => null,
  defaultSlides: [],
  i18n: () => "",
});
const StudioProvider = ({ children }: any) => {
  const [theme, updateTheme] =
    useState<AdvanceLayoutThemeType>(ADVANCE_LAYOUT_THEME);
  const [isUnsavedChanges, setUnSavedChanges] = useState(false);
  const [appLanguage, setAppLanguage] = useState<Language>(defaultLanguage);
  const [appInfo, setAppInfo] = useState({
    logo_url: "",
    primary_color: "",
  });
  const [activeSlideIndex, setSlideIndex] = useState(0);
  const [slidesData, setSlidesData] = useState<Slide[]>([]);
  const [selectedVertical, setSelectedVertical] = useState(
    Object.keys(BUSINESS_VERTICALS).sort()[0],
  );
  const setTheme = (path: string, value: string | object) => {
    const updatedValue = updateObject(
      theme,
      path,
      value,
    ) as AdvanceLayoutThemeType;
    updateTheme(Object.assign({}, updatedValue));
    setUnSavedChanges(true);
  };
  const initialaizeTheme = (
    value: AdvanceLayoutThemeType,
    info: AppInfo,
    language: Language,
  ) => {
    const loader = value?.components?.loader;
    const updatedValue = updateObject(value, "components.loader", {
      checkout:
        loader?.checkout ?? ADVANCE_LAYOUT_THEME?.components?.loader?.checkout,
    }) as AdvanceLayoutThemeType;
    updateTheme(updatedValue);
    setAppInfo(info);
    setAppLanguage(language);
  };
  const updateAppInfo = (path: AppInfoKey, value: string) => {
    const updatedValue = updateObject(appInfo, path, value) as AppInfo;
    setAppInfo(Object.assign({}, updatedValue));
    setUnSavedChanges(true);
  };
  const imageUrlPrefix = `${String(CDN_URL)}/assets/vertical_images`;
  const defaultSlides = useMemo(
    () => [
      {
        heading: "Order ahead",
        body: "Finding your nearest location and placing an order is easier than ever",
        image_url: `${imageUrlPrefix}/${selectedVertical}/1.png`,
        active: true,
      },
      {
        heading: "Get rewards",
        body: "Keep track of your loyalty points balance as well as any rewards currently stored in your wallet for redemption",
        image_url: `${imageUrlPrefix}/${selectedVertical}/2.png`,
        active: true,
      },
      {
        heading: "Be a regular",
        body: "View your order history and 'order again' with the tap of a button",
        image_url: `${imageUrlPrefix}/${selectedVertical}/3.png`,
        active: true,
      },
    ],
    [selectedVertical],
  );
  const i18n = (key: string) => {
    return appLanguage?.value && appLanguage?.value[key]
      ? appLanguage?.value[key]
      : key;
  };
  return (
    <AdvanceStudio.Provider
      value={{
        theme,
        setTheme,
        initialaizeTheme,
        setUnSavedChanges,
        isUnsavedChanges,
        appInfo,
        updateAppInfo,
        // Onboarding Setup configuration
        slidesData,
        setSlidesData,
        activeSlideIndex,
        setSlideIndex,
        selectedVertical,
        setSelectedVertical,
        defaultSlides,
        i18n,
        setAppLanguage,
      }}
    >
      {children}
    </AdvanceStudio.Provider>
  );
};
const useAdvanceLayout = () => {
  return useContext(AdvanceStudio);
};
export { StudioProvider, useAdvanceLayout };
