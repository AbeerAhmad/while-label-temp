import { cn, Link, Tooltip } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import { differenceInDays } from "date-fns";
import type { FC } from "react";
import React, { useEffect, useRef, useState } from "react";

import Title from "@/components/PageHeader";
import { RefreshIcon } from "@/components/svg/RefreshIcon";
import Button from "@/components/v2/Button";
import FilterableSelect from "@/components/v2/FilterableSelect";
import SearchBar from "@/components/v2/SearchBar";
import Spinner from "@/components/v2/Spinner";
import TourGuide from "@/components/v2/TourGuide";
import { BANNER_EXPIRATION_DAYS, DEBOUNCE_TIME } from "@/config/constants";
import sessionConfig from "@/config/session";
import { ITEMS_GUIDE_STEPS } from "@/config/tourGuideSteps";
import useGetCategories from "@/hooks/queries/categories/useGetCategories";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import { useGetProducts } from "@/hooks/queries/products/useProductQuery";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useDebounce from "@/hooks/useDebounce";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { User } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";
import { squareAuthURL } from "@/utils/auth";

import SetupGuide from "../SetupGuide";
import Products from "./Products";

const Items: FC = () => {
  const itemsRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement | null>(null);
  const queryClient = useQueryClient();
  const [syncLoading, setSyncLoading] = useState(false);
  const toast = useToast();
  const [showSearchBar, setShowSearchBar] = useState(false);
  const { data: storeObj, isLoading: loading } = useGetActiveStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const storeCreationDate = Number(new Date(String(storeObj?.created_at)));
  const setupBannerExpirationDate = differenceInDays(
    Date.now(),
    storeCreationDate,
  );
  const [selectedVisibilityFilter, setVisibilityFilter] = useState<string[]>([
    "visible",
    "hidden",
    "promoted",
    "upsell",
  ]);
  const [selectedCategoriesFilter, setCategoriesFilter] = useState<string[]>();
  const [selectedLocationsFilter, setSelectedLocationsFilter] =
    useState<string[]>();
  const [productNameFilter, setProductNameFilter] = useState("");
  const debouncedProductSearch = useDebounce(productNameFilter, DEBOUNCE_TIME);
  const [page, setPage] = useState(0);
  const { hasPermission } = usePermissions(user);
  const skeleton = useSkeleton();
  const updateItemsPermissions = hasPermission("items:update");
  const { data: { locations } = { locations: [] } } = useGetLocations("");
  const {
    data: storeProducts,
    isLoading: initialLoading,
    refetch,
    isFetching,
    isPlaceholderData,
  } = useGetProducts(
    productNameFilter ? debouncedProductSearch : productNameFilter,
    page,
    selectedVisibilityFilter,
    selectedLocationsFilter?.length === locations?.length
      ? []
      : selectedLocationsFilter,
    selectedCategoriesFilter,
  );
  const total = storeProducts?.total_products || 0;
  const products = storeProducts?.products || [];
  const { data } = useGetCategories({ searchQuery: "" });
  const categories = data?.categories || [];

  const showClearFilter = !!(
    productNameFilter ||
    selectedLocationsFilter?.length ||
    selectedCategoriesFilter?.length ||
    selectedVisibilityFilter?.length !== 4
  );

  useEffect(() => {
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [page]);

  const sync = async () => {
    setSyncLoading(true);
    try {
      await serverApi.post(
        `/stores/${storeObj?.store_id as string}/products/sync`,
        {},
      );
      await refetch();
    } catch (error: any) {
      toast.error(getErrorMessage(error));
    } finally {
      setSyncLoading(false);
    }
  };

  useEffect(() => {
    if (storeObj) {
      if (!products.length) {
        void (async () => {
          await sync();
        })();
      }
    }
  }, [storeObj]);

  if (loading || syncLoading) {
    return (
      <div className="flex min-h-[50dvh] w-full flex-col items-center justify-center">
        <Spinner loading size="lg" />
      </div>
    );
  }
  const filterData = [
    {
      label: "Visible",
      key: "visible",
      value: "Visible",
    },
    {
      label: "Hidden",
      key: "hidden",
      value: "Hidden",
    },
    {
      label: "Promoted",
      key: "promoted",
      value: "Promoted",
    },
    {
      label: "Upsell",
      key: "upsell",
      value: "Upsell",
    },
  ];
  const categoriesFilterData =
    categories?.map((category) => {
      return {
        label: category.name,
        value: category.name,
        key: category.category_id,
      };
    }) ?? [];

  const locationsFilterData =
    locations?.map((location) => {
      return {
        label: location.name,
        value: location.name,
        key: location.external_location_id,
      };
    }) ?? [];

  return (
    <div className="p-4" ref={ref}>
      {setupBannerExpirationDate <= BANNER_EXPIRATION_DAYS && (
        <div className="flex items-center gap-5 py-3">
          <SetupGuide
            scrollToItems={() => itemsRef.current?.scrollIntoView()}
          />
        </div>
      )}
      <div className="mb-6 flex items-center">
        <Title className="tour-guide-items" content="Items" />
        <TourGuide steps={ITEMS_GUIDE_STEPS} />
      </div>

      {initialLoading ? (
        skeleton.list()
      ) : storeObj && !storeObj?.active ? (
        <div className="flex items-center justify-between rounded-lg bg-red-500 px-6 py-3">
          <div>
            <span className="text-white">
              You&apos;ve been disconnected from your POS.
            </span>
          </div>
          <Button
            isDisabled={!updateItemsPermissions}
            className="is-white"
            onClick={async () => {
              await serverApi.post("/oauth/set-source", {
                source: "dashboard",
              });
              const url = squareAuthURL();
              window.location.replace(url);
            }}
          >
            Reconnect POS
          </Button>
        </div>
      ) : products?.length === 0 &&
        productNameFilter === "" &&
        !selectedVisibilityFilter?.length &&
        !selectedCategoriesFilter?.length &&
        !selectedLocationsFilter?.length ? (
        <div className="h-[250px] rounded-md border-x bg-white px-5 py-10 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
          <p className="text-center text-xl font-medium">
            Oh dear, it seems your item collection has gone on a thrilling
            adventure
          </p>
          <p className="py-4 text-center text-sm font-normal">
            You can sync your items and categories with your POS
          </p>
          <div className="flex justify-center">
            <Button
              onClick={sync}
              isDisabled={syncLoading || !updateItemsPermissions}
              isLoading={syncLoading}
            >
              <span>Sync items & categories</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="rounded-md border-1 border-pd-gray-200 bg-white shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
          <div className="flex w-full flex-wrap items-center gap-3 p-2">
            <div
              className={cn("flex items-center gap-2 flex-1 items-filters ")}
            >
              <div className="">
                <FilterableSelect
                  useSelectStyle
                  buttonLabel="All items"
                  aria-label="All items"
                  data={filterData}
                  showSearchBar={false}
                  parentSelectedKeys={selectedVisibilityFilter}
                  selectAllOption="All items"
                  onSelectionChange={(keys: string[]) => {
                    setVisibilityFilter(keys);
                  }}
                  defaultSelectedKeys={[
                    "visible",
                    "hidden",
                    "promoted",
                    "upsell",
                  ]}
                  triggerDataCy={"items"}
                />
              </div>
              <div className="">
                <FilterableSelect
                  useSelectStyle
                  buttonLabel="Categories"
                  aria-label="Categories types"
                  data={categoriesFilterData.sort((a, b) =>
                    a.label.localeCompare(b.label),
                  )}
                  parentSelectedKeys={selectedCategoriesFilter}
                  showSearchBar={false}
                  selectAllOption="All categories"
                  onSelectionChange={(keys: string[]) => {
                    setCategoriesFilter(keys);
                  }}
                  selectionMode="multiple"
                />
              </div>
              <div className="hidden md:flex">
                <FilterableSelect
                  useSelectStyle
                  buttonLabel="Locations"
                  aria-label="Locations types"
                  parentSelectedKeys={selectedLocationsFilter}
                  data={locationsFilterData}
                  showSearchBar={false}
                  onSelectionChange={(keys: string[]) => {
                    setSelectedLocationsFilter(keys);
                  }}
                  selectAllOption="All Locations"
                  selectionMode="multiple"
                />
              </div>
            </div>
            <div className={cn("flex-1 flex gap-2  items-center lg:max-w-fit")}>
              <SearchBar
                setActionButton={(value: boolean) => {
                  setShowSearchBar(value);
                  setProductNameFilter("");
                }}
                actionButton={showSearchBar}
                value={productNameFilter}
                showActionButton={true}
                placeholder="Search items"
                handler={setProductNameFilter}
              />

              <Tooltip color="foreground" showArrow content="Refresh">
                <div className={`${showSearchBar ? "hidden sm:flex" : ""}`}>
                  <Button
                    onClick={() => {
                      void queryClient.invalidateQueries({
                        queryKey: ["products"],
                      });
                    }}
                    isLoading={isFetching}
                    isDisabled={isFetching}
                    variant="bordered"
                    color="default"
                    size="md"
                    className="min-w-12 gap-0 rounded-md  px-1 text-black"
                    isIconOnly
                  >
                    <RefreshIcon />
                  </Button>
                </div>
              </Tooltip>
            </div>
          </div>
          {showClearFilter && (
            <div className="border-y py-2 pl-3">
              <Link
                onClick={() => {
                  setVisibilityFilter([
                    "visible",
                    "hidden",
                    "promoted",
                    "upsell",
                  ]);
                  setSelectedLocationsFilter([]);
                  setCategoriesFilter([]);
                  setProductNameFilter("");
                }}
                className="cursor-pointer  text-sm text-[#2C6ECB]"
              >
                Clear all filters
              </Link>
            </div>
          )}
          <div ref={itemsRef}>
            <Products
              products={products}
              isLoading={isPlaceholderData}
              locations={locations}
              total={total}
              getData={async (offset) => {
                if (offset || offset === 0) {
                  setPage(offset);
                } else {
                  await refetch();
                }
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Items;
