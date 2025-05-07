import { cn, Image } from "@nextui-org/react";
import getConfig from "next/config";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { FC, ReactNode, useEffect, useRef, useState } from "react";
import { BiSortAlt2 } from "react-icons/bi";

import LocationListModal from "@/components/modals/LocationListModal";
import Button from "@/components/v2/Button";
import InfoBanner from "@/components/v2/InfoBanner";
import SearchBar from "@/components/v2/SearchBar";
import Table from "@/components/v2/Table";
import { DEBOUNCE_TIME, LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import useDebounce from "@/hooks/useDebounce";
import useModal from "@/hooks/v2/useModal";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Category } from "@/types/Category";
import { Product } from "@/types/Product";
import { getErrorMessage, getFromLocalStorage, truncateText } from "@/utils";

const { PLACEHOLDER_IMG } = getConfig().publicRuntimeConfig;

type ProductTableType = {
  key: string;
  item: ReactNode;
  location: ReactNode;
};
const ProductItemsTable = [
  {
    key: "item",
    label: "Items",
  },
  {
    key: "location",
    label: "Location",
  },
];

const AssignProducts: FC = () => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const router = useRouter();
  const locationsInfoController = useModal<{
    name: string;
    image: string;
    locationNames: ({ name: string; address: string } | undefined)[];
  }>();
  const toast = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [productNameFilter, setProductNameFilter] = useState("");
  const debouncedProductSearch = useDebounce(productNameFilter, DEBOUNCE_TIME);
  const [loading, setLoading] = useState(false);
  const [totalProducts, setTotalProducts] = useState(0);
  const { categoryId } = router.query;
  const [productsTableData, setProductsTableData] =
    useState<ProductTableType[]>();
  const [orderBy, setOrderBy] = useState<"asc" | "desc">("desc");
  const [showSearchBar, setShowSearchBar] = useState(false);
  const skeleton = useSkeleton();
  const [initialLoading, setInitialLoading] = useState(true);
  const { data: locationList } = useGetLocations();
  const locations = locationList?.locations || [];
  const ref = useRef<HTMLDivElement | null>(null);
  const getProducts = async (offset_value?: number) => {
    try {
      setLoading(true);
      const params: { [key: string]: any } = {
        limit: LIMIT,
        offset: offset_value ?? 0,
        visible: "all",
        order_by: orderBy,
        category_ids: [String(categoryId)],
      };

      if (productNameFilter.length) {
        params.name = productNameFilter;
      }

      const {
        data: { products: storeProducts, total_products: totalProducts },
      }: { data: { products: Product[]; total_products: number } } =
        await serverApi.get(`/stores/${String(storeId)}/products/get-all`, {
          params,
        });
      setTotalProducts(totalProducts);
      if (ref.current) {
        ref.current.scrollIntoView({ behavior: "smooth" });
      }
      setProducts(storeProducts);
    } catch (error: any) {
      toast.error(getErrorMessage(error));
    } finally {
      if (initialLoading) {
        setInitialLoading(false);
      }
      setLoading(false);
    }
  };

  const getLocations = (product: Product) => {
    if (
      product?.presentAtAllLocations &&
      !product?.absentAtLocationIds?.length
    ) {
      return <span>All Locations</span>;
    }

    if (
      Array.isArray(product.absentAtLocationIds) &&
      product?.absentAtLocationIds?.length
    ) {
      const result = locations
        .map((l) => {
          if (!product.absentAtLocationIds.includes(l.external_location_id)) {
            return l.name;
          }
        })
        .filter(Boolean);
      if (result.toString().length > 40) {
        const modalData = locations
          .map((l) => {
            if (!product.absentAtLocationIds.includes(l.external_location_id)) {
              return {
                name: l.name,
                address: `${l.address?.addressLine1} ${l.address?.locality}, ${l.address?.administrativeDistrictLevel1}`,
              };
            }
          })
          .filter(Boolean);
        return (
          <span>
            {truncateText(result.toString(), 40)}{" "}
            <span
              className="font-semibold text-pd-blue-500"
              role="presentation"
              onClick={() =>
                locationsInfoController.openModal({
                  name: product?.name,
                  image:
                    product?.images?.find((img) => img.primary)?.url ||
                    product?.images?.[0]?.url ||
                    product?.image?.url ||
                    PLACEHOLDER_IMG,
                  locationNames: modalData,
                })
              }
            >
              Show more
            </span>
          </span>
        );
      }

      return <span>{result.toString()}</span>;
    }

    if (
      Array.isArray(product.presentAtLocationIds) &&
      product?.presentAtLocationIds?.length
    ) {
      const result = locations
        .map((l) => {
          if (product.presentAtLocationIds.includes(l.external_location_id)) {
            return l.name;
          }
        })
        .filter(Boolean);
      if (result.toString().length > 20) {
        const modalData = locations
          .map((l) => {
            if (product.presentAtLocationIds.includes(l.external_location_id)) {
              return {
                name: l.name,
                address: `${l.address?.addressLine1} ${l.address?.locality}, ${l.address?.administrativeDistrictLevel1}`,
              };
            }
          })
          .filter(Boolean);
        return (
          <span>
            {truncateText(result.toString(), 40)}{" "}
            <span
              className="font-semibold text-pd-blue-500"
              role="presentation"
              onClick={() =>
                locationsInfoController.openModal({
                  name: product?.name,
                  image:
                    product?.images?.find((img) => img.primary)?.url ||
                    product?.images?.[0]?.url ||
                    product?.image?.url ||
                    PLACEHOLDER_IMG,
                  locationNames: modalData,
                })
              }
            >
              Show more
            </span>
          </span>
        );
      }

      return <span>{result.toString()}</span>;
    }

    return <span>-</span>;
  };

  useEffect(() => {
    void (async () => {
      await getProducts();
    })();
  }, [debouncedProductSearch, orderBy]);

  useEffect(() => {
    void (async () => {
      try {
        const { data } = await serverApi.get(
          `/stores/${String(storeId)}/categories/${String(categoryId)}`,
        );
        setCategory(data?.category as Category);
      } catch {
        toast.error("Error fetching selected category.");
      }
    })();
  }, [categoryId]);

  useEffect(() => {
    if (products) {
      const tableData: ProductTableType[] = products.map((product) => {
        return {
          key: product.product_id,
          item: (
            <div className="flex items-center">
              <img
                src={product?.image?.url ?? PLACEHOLDER_IMG}
                alt={product?.name || ""}
                className="size-[40px] rounded-[4px] object-cover"
              />
              <p className="pl-3">{product?.name || ""}</p>
            </div>
          ),
          location: <p className=""> {getLocations(product)}</p>,
        };
      });
      setProductsTableData(tableData);
    }
  }, [products]);

  return (
    <div className="p-4" ref={ref}>
      <div className="flex items-center gap-4 border border-[#E1E3E5] bg-white">
        <div
          className="flex h-full cursor-pointer items-center gap-3 py-4 pl-3"
          onClick={() => router.push("/dashboard/categories")}
          role="presentation"
        >
          <div className="size-6">
            <Image
              width={25}
              height={25}
              src={"/svg/back-button-exit.svg"}
              alt="exit"
            />
          </div>
          <h1 className="text-black">Back</h1>
        </div>
        <p
          data-cy="heading_text"
          className="truncate border-l border-[#E1E3E5] py-4 pl-4 text-lg font-medium text-[#202223] md:text-2xl"
        >
          Items assigned to “{category?.name}”
        </p>
      </div>
      <div className="mt-[20px] w-full">
        {initialLoading ? (
          skeleton.list()
        ) : (
          <div className="rounded-md bg-white pt-2">
            <div className="gap-3 rounded-t-md border-x border-t border-pd-gray-200  shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
              <InfoBanner
                filled
                className="rounded-none bg-[#EBF9FC] py-2  text-sm font-normal"
                iconColor={"#2C6ECB"}
                titleClass="font-normal"
                message={
                  <div className="flex flex-col break-words text-sm">
                    <p>
                      You can add new items to this category directly from the{" "}
                      <Link
                        href={"/dashboard/items"}
                        className="cursor-pointer text-sm text-[#2C6ECB]"
                      >
                        items page
                      </Link>
                      .
                    </p>
                  </div>
                }
              />
              <div className="flex w-full  items-center border-y px-2 py-3">
                <div className={"flex w-full justify-end gap-2"}>
                  <div
                    className={cn({
                      "w-full": showSearchBar,
                    })}
                  >
                    <SearchBar
                      placeholder="Search product"
                      setActionButton={(value: boolean) => {
                        setShowSearchBar(value);
                        setProductNameFilter("");
                      }}
                      actionButton={showSearchBar}
                      showActionButton={true}
                      handler={setProductNameFilter}
                    />
                  </div>
                  <Button
                    variant="bordered"
                    color="default"
                    size="md"
                    className="min-w-12 gap-0 rounded-md border-1 border-pd-gray-350 px-1 text-black"
                    onClick={() => {
                      orderBy === "desc"
                        ? setOrderBy("asc")
                        : setOrderBy("desc");
                    }}
                  >
                    <BiSortAlt2 color="#5C5F62" size={22} />
                  </Button>
                </div>
              </div>
              <Table
                tableDataCy="products_table"
                tableRowDataCyKey="product"
                className="overflow-x-auto"
                removeWrapper
                baseClass="rounded-none border-x border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
                thClass="!rounded-none bg-[#FAFBFB] border-b border-gray-200 text-black font-medium text-sm sm:py-4 py-6 "
                columns={ProductItemsTable}
                rows={productsTableData ?? []}
                showPagination={true}
                isLoading={loading}
                paginationAction={getProducts}
                limit={LIMIT}
                total={totalProducts}
                isStriped
              />
            </div>
          </div>
        )}
      </div>
      <LocationListModal controller={locationsInfoController} />
    </div>
  );
};

export default AssignProducts;
