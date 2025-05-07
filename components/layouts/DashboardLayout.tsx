import { useQueryClient } from "@tanstack/react-query";
import classNames from "classnames";
import getConfig from "next/config";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import React, {
  FC,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { MdClose } from "react-icons/md";
import { RiTimerFill } from "react-icons/ri";
import { RxCaretDown, RxCaretUp } from "react-icons/rx";

import { ACTIVE_TAB_COLOR, USER_TYPES } from "@/config/constants";
import sessionConfig from "@/config/session";
import { unsubscribeToTopics } from "@/firebase";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useFcmToken from "@/hooks/useFcmToken";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { logger } from "@/lib/logger";
import KBarCustomProvider from "@/providers/KBarProvider";
import { DashboardLayoutTabs, PublicRuntimeConfig, Store, User } from "@/types";
import { NotificationBannerType } from "@/types/Store";
import { TabType } from "@/types/Tab";
import { getFromLocalStorage, join, setSentryUser } from "@/utils";
import { resetLocalStorage } from "@/utils/auth";
import shouldHideTab from "@/utils/shouldHideTab";

import NotificationBanner from "../dashboard/NotificationBanner";
import Logo from "../Logo";
import Navbar from "../navBar/Navbar";
import FreeModeBanner from "../v2/FreeModeBanner";
import InfoBanner from "../v2/InfoBanner";
import Select from "../v2/Select";

const { SUBSCRIPTION_WAIVER_ID, MERCHANT_SCOPES } = getConfig()
  .publicRuntimeConfig as PublicRuntimeConfig;

const TABS: TabType[] = [
  {
    name: "Home",
    initialRoute: "Home",
  },
  {
    name: "Items",
    initialRoute: "Items",
  },
  {
    name: "Categories",
    initialRoute: "Categories",
  },
  {
    name: "Store credit",
    initialRoute: "Store credit",
  },
  {
    name: "Gift cards",
    initialRoute: "Gift cards",
  },
  {
    name: "Integrations",
    initialRoute: "Integrations",
  },
  {
    name: "Subscription plans",
    initialRoute: "Subscription plans",
  },
  {
    name: "App customization",
    initialRoute: "App customization",
  },
  {
    name: "Settings",
    initialRoute: "Settings",
  },
  {
    name: "Operations",
    children: [
      {
        name: "Category schedules",
      },
      {
        name: "Locations",
      },
      {
        name: "Business hours",
      },
      {
        name: "Order placement",
      },
      {
        name: "Operational times",
      },
      {
        name: "Delivery",
      },
    ],
    initialRoute: "Category schedules",
  },
  {
    name: "Marketing",
    children: [
      {
        name: "Banners",
      },
      {
        name: "Coupons",
      },
      {
        name: "Rewards",
      },
      {
        name: "Push notifications",
      },
      {
        name: "Emails",
      },
      {
        name: "SMS",
      },
      {
        name: "Posts",
      },
    ],
    initialRoute: "Banners",
  },
  {
    name: "Reporting",
    children: [
      {
        name: "Orders",
      },
      {
        name: "Order reviews",
      },
      {
        name: "Customers",
      },
      {
        name: "Referrals",
      },
    ],

    initialRoute: "Orders",
  },
];

const DashboardLayout: FC<
  PropsWithChildren<unknown> & { bgWhite?: boolean }
> = ({ bgWhite = true, children }) => {
  const router = useRouter();
  const paths = router.pathname.split("/");
  const [isOpen, setOpen] = useState(false);
  const dashboardTabOptions = getFromLocalStorage<DashboardLayoutTabs>(
    sessionConfig.dashboardLayoutTabs,
  )!;
  const [tabOptions, setTabOptions] = useState({ isOpen: false, id: "" });

  const toast = useToast();
  useFcmToken();

  const userObj = getFromLocalStorage<User>(sessionConfig.user);
  const activeStore = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data: store } = useGetActiveStore();
  const stores = getFromLocalStorage<Store[]>(sessionConfig.stores);
  const [user, setUser] = useState<User>();
  const [selectedStore, setSelectedStore] = useState<Store>();
  const [merchantStores, setMerchantStores] = useState<Store[]>([]);
  const [notification, setNotification] = useState<NotificationBannerType>();
  const [isFreeMode, setIsFreeMode] = useState<boolean | null>(null);

  const queryClient = useQueryClient();

  const toggleTab = (tab: TabType) => {
    if (tabOptions?.id === join(tab.name)) {
      if (tabOptions?.isOpen) {
        setTabOptions({
          isOpen: false,
          id: join(tab.name),
        });
        localStorage.setItem(
          sessionConfig.dashboardLayoutTabs,
          JSON.stringify({
            isOpen: false,
            id: join(tab.name),
          }),
        );
      } else {
        setTabOptions({
          isOpen: true,
          id: join(tab.name),
        });
        localStorage.setItem(
          sessionConfig.dashboardLayoutTabs,
          JSON.stringify({
            isOpen: true,
            id: join(tab.name),
          }),
        );
      }
    } else {
      setTabOptions({
        isOpen: true,
        id: join(tab.name),
      });
      localStorage.setItem(
        sessionConfig.dashboardLayoutTabs,
        JSON.stringify({
          isOpen: true,
          id: join(tab.name),
        }),
      );
    }
  };

  useEffect(() => {
    if (store) {
      setSelectedStore(store);
      setIsFreeMode(
        store?.stripe_subscription_id &&
          store.stripe_subscription_id !== SUBSCRIPTION_WAIVER_ID
          ? false
          : true,
      );
      if (store.notification_banner) {
        setNotification(store.notification_banner);
      }
    }
    if (stores || store) {
      setMerchantStores(stores || ([store] as Store[]));
    }
  }, [setSelectedStore, setMerchantStores, store]);

  useEffect(() => {
    if (dashboardTabOptions) {
      setTabOptions(dashboardTabOptions);
    }

    if (userObj) {
      setUser(userObj);
    }

    // Handle case when migrating to use store id stored in active store
    if (!activeStore) {
      if (store) {
        localStorage.setItem(sessionConfig.activeStore, store.store_id);
      } else {
        void router.replace("/signout");
      }
    }
  }, []);

  const goToRoute = (route: string) => {
    void router.push(`/dashboard/${join(route)}`);
  };

  const toggleOpen = useCallback(() => {
    setOpen(!isOpen);
  }, [isOpen]);

  const selectStore = async (value: string) => {
    const [selectedStore] = merchantStores.filter(
      (store) => store.name === value,
    );
    if (!selectedStore) {
      return;
    }

    if (selectedStore?.store_id === store?.store_id) {
      return;
    }

    try {
      let result = selectedStore;
      const { data } = await serverApi.get(
        `/stores/${String(selectedStore?.store_id)}`,
      );

      if (data?.store) {
        result = data.store;
      }

      await unsubscribeToTopics();
      localStorage.setItem(sessionConfig.store, JSON.stringify(result));
      localStorage.setItem(sessionConfig.activeStore, result.store_id);
      queryClient.clear();
      resetLocalStorage();
      void router.push("/dashboard");
    } catch (error) {
      logger.error(error);
      toast.error("Something went wrong");
    }
  };

  const hasExpired = (expiry: string | null) => {
    if (!expiry) {
      return false;
    }

    return new Date(expiry) < new Date();
  };

  // TODO: Handle this using the react query too.
  const getUser = async () => {
    try {
      const { data } = await serverApi.get(`/users/current`);
      localStorage.setItem(
        sessionConfig.user,
        JSON.stringify({ ...userObj, ...data?.user }),
      );
      setSentryUser(data?.user as User);
    } catch (error) {
      logger.error(error);
    }
  };

  const missingPermissions = useMemo(
    () =>
      MERCHANT_SCOPES.filter((scope) => !store?.permissions?.includes(scope)),
    [store],
  );

  useEffect(() => {
    void getUser();
  }, []);

  return (
    <>
      <KBarCustomProvider>
        <div
          className={`${
            bgWhite ? "bg-pd-gray-50 sm:bg-white" : " bg-pd-gray-50"
          } "min-h-full border-gray-400" relative border-r`}
        >
          <div className={classNames("min-h-screen flex w-full z-40 relative")}>
            <Navbar toggleOpen={toggleOpen} />
            <div
              className={classNames(
                "fixed py-0 md:py-4 z-[101] md:z-50  h-[100dvh]  w-[100%] bg-black/30 md:bg-[#F6F6F7] md:border-r md:border-gray-300  md:w-64 mr-10  md:pt-20",
                {
                  "hidden md:block": !isOpen,
                  "block fixed": isOpen,
                },
              )}
            >
              <div className=" flex size-full">
                <div className="flex h-full w-[90%] flex-col justify-between border-r border-gray-300 bg-[#F6F6F7] sm:border-r-0 md:w-full">
                  <ul
                    className={classNames(
                      "h-full overflow-x-auto overflow-y-auto",
                    )}
                  >
                    <div className="flex w-full flex-col">
                      <div>
                        <div className="text-[11px]">
                          <div className="mb-2 flex h-[4.5rem] items-center border-b border-gray-300 bg-white px-4 md:hidden">
                            <Logo blue className="h-10" />
                          </div>
                          {user?.type !== USER_TYPES.ADMIN && (
                            <div>
                              <div className="my-4 px-4 md:px-2">
                                <Select
                                  aria-label="Sidebar select"
                                  value={selectedStore?.name}
                                  data={merchantStores.map((store) => ({
                                    key: store?.name,
                                    value: store?.name,
                                    label: store?.name,
                                  }))}
                                  selectedKeys={
                                    selectedStore?.name
                                      ? [selectedStore?.name]
                                      : undefined
                                  }
                                  onChange={async (e) => {
                                    await selectStore(e.target.value);
                                  }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {TABS.map((tab, tabIndex) => {
                        const hasChildren = tab?.children?.length;
                        const hideTab = shouldHideTab(tab, selectedStore!);

                        if (hasChildren) {
                          return (
                            <div
                              key={tabIndex}
                              className={classNames(`${String(tab.styling)}`)}
                            >
                              <li
                                onClick={() => {
                                  toggleTab(tab);
                                }}
                                role="presentation"
                                className={`mt-2 flex cursor-pointer items-center justify-between space-x-2 rounded-xl px-1 text-pd-gray-500 md:mt-0
                          `}
                              >
                                <div className="flex w-full items-center justify-between gap-2 px-4  md:pt-6">
                                  <span className="text-sm font-medium md:text-[0.75rem]">
                                    {tab?.name}
                                  </span>
                                  <div>
                                    {tabOptions?.id === join(tab?.name) &&
                                    tabOptions?.isOpen ? (
                                      <RxCaretUp
                                        className="rotate-90 md:rotate-0"
                                        size={24}
                                      />
                                    ) : (
                                      <RxCaretDown size={24} />
                                    )}
                                  </div>
                                </div>
                              </li>

                              <div className="flex flex-col ">
                                {tab?.children?.map((child, childIndex) => (
                                  <li
                                    key={childIndex}
                                    onClick={() => goToRoute(child.name)}
                                    role="presentation"
                                    className={classNames(
                                      `py-1 cursor-pointer ${String(
                                        child.styling,
                                      )}`,
                                      {
                                        "text-pd-blue-450": paths.includes(
                                          join(child.name),
                                        ),
                                        "text-black": !paths.includes(
                                          join(child.name),
                                        ),
                                        hidden:
                                          tabOptions?.id !== join(tab?.name) ||
                                          !tabOptions?.isOpen,
                                      },
                                    )}
                                  >
                                    <div className="flex w-full">
                                      {paths.includes(join(child.name)) && (
                                        <div className=" h-10 rotate-180 rounded-l-md border-l-3 border-[rgb(46,114,210)]"></div>
                                      )}
                                      <div
                                        className={`flex w-full  cursor-pointer items-center space-x-2 px-4 ${
                                          paths.includes(join(child.name))
                                            ? " !px-1 text-pd-blue-450"
                                            : "text-black"
                                        }
                      `}
                                      >
                                        <div
                                          className={`flex w-full items-center gap-[0.3125rem] py-1 ${
                                            paths.includes(join(child.name))
                                              ? " rounded-md bg-pd-gray-225 !px-2 !py-[0.6rem] !font-medium"
                                              : "text-black"
                                          }`}
                                        >
                                          <Image
                                            style={{
                                              filter: paths.includes(
                                                join(child.name),
                                              )
                                                ? ACTIVE_TAB_COLOR
                                                : "",
                                            }}
                                            width={23}
                                            height={23}
                                            src={`/svg/${join(child.name)}.svg`}
                                            alt="item"
                                          />
                                          <span
                                            className={classNames(
                                              `text-base md:text-sm ${
                                                paths.includes(join(child.name))
                                                  ? `font-bold`
                                                  : `font-medium`
                                              }`,
                                            )}
                                          >
                                            {child.name}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </li>
                                ))}
                              </div>
                            </div>
                          );
                        }
                        if (hideTab) {
                          return;
                        }
                        return (
                          <li
                            key={tab.name}
                            onClick={() => goToRoute(tab.name)}
                            role="presentation"
                            className={`flex cursor-pointer items-center space-x-2 ${
                              paths.includes(join(tab.name))
                                ? " text-pd-blue-450"
                                : "text-black"
                            }
                      `}
                          >
                            <div className="flex w-full">
                              {paths.includes(join(tab.name)) && (
                                <div className="h-10 rounded-r-md border-l-3 border-pd-blue-450"></div>
                              )}
                              <div
                                className={`flex w-full items-center gap-[0.3125rem] px-4 py-2 ${
                                  paths.includes(join(tab.name))
                                    ? "mx-1 rounded-md bg-pd-gray-225 !px-2"
                                    : "text-black"
                                }`}
                              >
                                <Image
                                  style={{
                                    filter: paths.includes(join(tab.name))
                                      ? ACTIVE_TAB_COLOR
                                      : "",
                                  }}
                                  width={23}
                                  height={23}
                                  src={`/svg/${join(tab.name)}.svg`}
                                  alt="item"
                                />
                                <span
                                  className={classNames(
                                    `text-base md:text-sm  ${
                                      paths.includes(join(tab.name))
                                        ? `font-bold`
                                        : `font-medium `
                                    }`,
                                  )}
                                >
                                  {tab.name}
                                </span>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </div>
                  </ul>
                  <ul>
                    {!Number.isNaN(
                      selectedStore?.stripe_subscription?.trial_period_left,
                    ) &&
                      Number(
                        selectedStore?.stripe_subscription?.trial_period_left,
                      ) > 0 &&
                      !selectedStore?.stripe_subscription?.paid && (
                        <li
                          key="trial"
                          onClick={() => null}
                          role="presentation"
                          className="mb-5 flex items-center justify-between rounded-xl bg-[#FB9033] p-3 text-white"
                        >
                          <div className="flex items-center gap-2">
                            <div>
                              <RiTimerFill color="white" size={22.5} />
                            </div>
                            <div className="flex flex-col">
                              <span>Trial mode</span>
                            </div>
                          </div>
                        </li>
                      )}
                  </ul>
                </div>
                {isOpen ? (
                  <div
                    className="mt-20 flex w-[10%] items-baseline justify-center md:hidden"
                    onClick={toggleOpen}
                    role="presentation"
                  >
                    <MdClose color="white" size={25} />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="w-full md:pl-64">
              <div className="overflow-y-auto overflow-x-hidden pt-[4.5rem]">
                {notification &&
                  notification.visible &&
                  !hasExpired(notification?.expires_at) && (
                    <div className="flex items-center justify-center">
                      <NotificationBanner
                        body={String(notification.body)}
                        title={String(notification.title)}
                        variant={notification.type ?? "default"}
                        buttonConfig={
                          notification?.button
                            ? {
                                buttonText: String(notification.button?.title),
                                action() {
                                  window.open(
                                    notification.button?.link,
                                    "_blank",
                                    "noreferrer",
                                  );
                                },
                              }
                            : undefined
                        }
                      />
                    </div>
                  )}
                {isFreeMode && (
                  <NotificationBanner
                    title={"Free mode"}
                    variant="default"
                    titleClass="font-normal text-lg"
                    body={"To create your mobile app, purchase a plan."}
                    buttonConfig={{
                      buttonText: "Buy a plan",
                      action() {
                        void router.push("/onboarding/pricing");
                      },
                    }}
                  />
                )}
                {!!store &&
                  missingPermissions.length > 0 &&
                  !router.pathname.includes("security-&-permission") && (
                    <div className=" p-6">
                      <InfoBanner
                        bannerVariant="error"
                        iconVariant="diamondInfo"
                        iconColor="#D72C0D"
                        filled
                        message={
                          <span>
                            You have missing permissions.{" "}
                            <Link href="/dashboard/settings/security-&-permission">
                              Refresh access token
                            </Link>{" "}
                            to connect again.
                          </span>
                        }
                      />
                    </div>
                  )}

                {children}
              </div>
            </div>
            {isFreeMode && <FreeModeBanner />}
          </div>
          <style>
            {`
          .height {
            min-height: calc(100vh - 72px);
          }

          .w-80 {
            min-width: 250px;
          }
        `}
          </style>
        </div>
      </KBarCustomProvider>
    </>
  );
};

export default DashboardLayout;
