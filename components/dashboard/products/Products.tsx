import { DropdownItem } from "@nextui-org/react";
import classNames from "classnames";
import getConfig from "next/config";
import type { FC } from "react";
import React, { useEffect, useMemo, useState } from "react";
import { RxCross2 } from "react-icons/rx";

import LocationListModal from "@/components/modals/LocationListModal";
import Table from "@/components/Table";
import Button from "@/components/v2/Button";
import Chip from "@/components/v2/Chip";
import Dropdown from "@/components/v2/Dropdown";
import Switch from "@/components/v2/Switch";
import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import {
  useUpdateBulkProducts,
  useUpdateProduct,
  useUpdateProductsOrder,
} from "@/hooks/mutations/products/useProductMutation";
import {
  useCreateDailyInventory,
  useDeleteDailyInventory,
} from "@/hooks/mutations/useDailyInventory";
import { useMediaQuery } from "@/hooks/v2/useMediaQuery";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { Location, Product, User } from "@/types";
import { getFromLocalStorage, truncateText } from "@/utils";
import { groupByCategory } from "@/utils/products";

import EditProductModal from "./editProduct/EditProductModal";
import AssignToCategoryModal from "./modals/AssignToCategoryModal";
import CancelPromotionModal from "./modals/CancelPromotionModal";
import MarkItemsInStockModal from "./modals/MarkItemsInStockModal";
import MarkItemsOutOfStockModal from "./modals/MarkItemsOutOfStockModal";
import PromoteItemsModal from "./modals/PromoteItemsModal";
import VisibilityUpsellModal from "./modals/VisibilityUpsellModal";
import OutOfStockInfo from "./OutOfStockInfo";

const { PLACEHOLDER_IMG } = getConfig().publicRuntimeConfig;
interface DataType extends Product {
  action?: () => void;
}

interface LoadingProps {
  promotion: boolean;
  cancelPromotion: boolean;
  addToCategory: boolean;
  addTags: boolean;
  markOutOfStock: boolean;
  visibilityUpsell: boolean;
}
const Products: FC<{
  products: Product[];
  isLoading: boolean;
  locations: Location[];
  total: number;
  getData: (offset?: number) => Promise<void>;
}> = ({ products, isLoading, locations, total, getData }) => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const [groupedProducts, setGroupedProducts] = useState<[string, Product[]][]>(
    [],
  );
  const [promotionTag, setPromotionTag] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const promoteItemModalController = useModal<{
    products: Product[];
    isEdit?: boolean;
  }>();
  const cancelPromotionModalController = useModal<{ products: Product[] }>();
  const addToCategoryModalController = useModal<{ products: Product[] }>();
  const outOfStockModalController = useModal<{ products: Product[] }>();
  const bulkVisibilityModalController = useModal<{
    products: Product[];
    payload: { visible?: boolean; upsell?: boolean };
    title: string;
    description: string;
  }>();
  const inStockModalController = useModal<{ products: Product[] }>();
  const [loading, setLoading] = useState<LoadingProps>({
    promotion: false,
    cancelPromotion: false,
    addToCategory: false,
    addTags: false,
    markOutOfStock: false,
    visibilityUpsell: false,
  });

  const updateLoading = (key: keyof LoadingProps, value: boolean) => {
    setLoading({ ...loading, [key]: value });
  };
  const toast = useToast();
  const locationsInfoController = useModal<{
    name: string;
    image: string;
    locationNames: ({ name: string; address: string } | undefined)[];
  }>();

  const editProductController = useModal();
  const { hasPermission, canUserMutate } = usePermissions(user);
  const updateProductsPermissions = hasPermission("products:update");
  const updateProductPromotionPermissions = hasPermission(
    "productsPromote:update",
  );
  const updateOutOfStockPermissions = hasPermission("outOfStock:update");
  const updateAssignToCategoryPermissions = hasPermission(
    "assignToCategory:update",
  );
  const updateProductsOrder = useUpdateProductsOrder();
  const updateSingleProduct = useUpdateProduct();
  const updateBulkProducts = useUpdateBulkProducts(); // Update bulk items
  const createDailyInventory = useCreateDailyInventory();
  const deleteDailyInventory = useDeleteDailyInventory();

  const matches = useMediaQuery("(max-width: 768px)");
  useEffect(() => {
    setGroupedProducts(groupByCategory(products));
  }, [products]);

  const handleDrag = (data: Product[]) => {
    const draggedItems = data.map((p, i) => ({ ...p, ui_order: i + 1 }));

    const categoryName = draggedItems[0]?.category_name;
    const updateGroupProducts: [string, Product[]][] = groupedProducts.map(
      (p) => (p[0] === categoryName ? [categoryName, draggedItems] : p),
    );
    setGroupedProducts(updateGroupProducts);
    const payload = draggedItems.map((p) => ({
      external_id: p.id,
      ui_order: p.ui_order,
    }));
    updateProductsOrder.mutate({ payload });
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
      if (result.toString().length > 40) {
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

  const tableHead: {
    name: keyof DataType;
    displayName: string;
    className?: string;
  }[] = [
    { name: "name", displayName: "Items", className: "ml-[65px] md:ml-[70px]" },
    { name: "promoted", displayName: "Status", className: "min-w-[101px]" },
    { name: "tags", displayName: "Tags", className: "min-w-[101px]" },
    { name: "visible", displayName: "Visibility", className: "min-w-[100px]" },
    {
      name: "upsell" as keyof DataType,
      displayName: "Upsell",
      className: "min-w-[100px]",
    },
    { name: "presentAtLocationIds", displayName: "Locations" },
  ];
  const getProductTags = (tags: string[]) => {
    return (
      <>
        {tags?.slice(0, 2)?.map((tag: string, index: number) => {
          return (
            <p className="text-[#202223]" key={index}>
              {tag || ""}
              {index === 0 && tags?.length > 1
                ? ","
                : tags?.length > 2
                  ? ` + ${tags?.length - 2}`
                  : ""}
            </p>
          );
        })}
      </>
    );
  };
  const isAllPromoted = useMemo(
    () => selectedProducts?.every((item) => item?.promoted),
    [selectedProducts],
  );
  const isAnyItemPromoted = useMemo(
    () => selectedProducts?.some((item) => item?.promoted),
    [selectedProducts],
  );

  const isAnyPromotable = useMemo(
    () => selectedProducts?.some((item) => !item?.promoted),
    [selectedProducts],
  );
  const promoteItemHandler = () => {
    if (promoteItemModalController?.modalData?.products.length > 0) {
      updateLoading("promotion", true);
      updateBulkProducts.mutate(
        {
          product_ids: selectedProducts?.map((item) => item?.product_id),
          payload: {
            promoted: true,
            promotion_text: promotionTag,
          },
        },
        {
          onSuccess: () => {
            updateLoading("promotion", false);
            setPromotionTag("");
            setSelectedProducts([]);
            toast.success(
              promoteItemModalController?.modalData?.isEdit
                ? "Promotion tag updated successfully"
                : "Item successfully promoted",
            );
            promoteItemModalController?.closeModal();
          },
          onSettled: () => {
            updateLoading("promotion", false);
          },
        },
      );
    }
  };

  const cancelPromotionHandler = () => {
    if (cancelPromotionModalController?.modalData?.products.length) {
      updateLoading("cancelPromotion", true);
      updateBulkProducts.mutate(
        {
          product_ids: selectedProducts?.map((item) => item?.product_id),
          payload: {
            promoted: false,
            promotion_text: "",
          },
        },
        {
          onSuccess: () => {
            updateLoading("cancelPromotion", false);
            setSelectedProducts([]);
            cancelPromotionModalController?.closeModal();
            toast.success("Promotion cancelled successfully");
          },
          onSettled: () => {
            updateLoading("promotion", false);
          },
        },
      );
    }
  };
  const bulkUpdateProductVisibilityUpsell = () => {
    if (bulkVisibilityModalController?.modalData?.products.length) {
      updateLoading("visibilityUpsell", true);
      updateBulkProducts.mutate(
        {
          product_ids: selectedProducts?.map((item) => item?.product_id),
          payload: bulkVisibilityModalController.modalData.payload,
        },
        {
          onSuccess: () => {
            setSelectedProducts([]);
            bulkVisibilityModalController?.closeModal();
            toast.success("Products updated successfully");
          },
          onSettled: () => {
            updateLoading("visibilityUpsell", false);
          },
        },
      );
    }
  };

  const markOutOfStock = ({
    location_ids,
    all_locations,
  }: {
    location_ids?: string[];
    all_locations?: boolean;
  }) => {
    if (!outOfStockModalController?.modalData?.products.length) {
      return;
    }

    if (!updateOutOfStockPermissions) {
      return toast.error(
        "Insufficient permissions to mark items out of stock.",
      );
    }

    if (!canUserMutate(location_ids ?? [], all_locations)) {
      return toast.error("Insufficient location permission scope ");
    }

    if (!location_ids?.length && !all_locations) {
      toast.error(
        "Please select at least one location to mark specified items out of stock.",
      );
      return;
    }
    updateLoading("markOutOfStock", true);
    createDailyInventory.mutate(
      {
        product_ids: selectedProducts?.map((item) => item?.product_id),
        location_ids,
        all_locations,
      },
      {
        onSuccess: () => {
          updateLoading("markOutOfStock", false);
          setSelectedProducts([]);
          outOfStockModalController?.closeModal();
        },
        onSettled: () => {
          updateLoading("markOutOfStock", false);
        },
      },
    );
  };

  const markInStock = (location_ids?: string[]) => {
    if (!inStockModalController?.modalData?.products.length) {
      return;
    }

    const locationIds = selectedProducts
      .map((product) => {
        const dailyInventory = product?.daily_inventory?.[0];
        return dailyInventory?.all_locations
          ? "all"
          : dailyInventory?.location_id;
      })
      .filter((locationId): locationId is string => locationId !== undefined);

    const hasAllLocations = locationIds.includes("all");

    if (!canUserMutate(locationIds, hasAllLocations)) {
      return toast.error(
        "You don't have sufficient location permission to mark these products as in stock.",
      );
    }

    updateLoading("markOutOfStock", true);
    deleteDailyInventory.mutate(
      {
        product_ids: selectedProducts?.map((item) => item?.product_id),
        location_ids,
      },
      {
        onSuccess: () => {
          updateLoading("markOutOfStock", false);
          setSelectedProducts([]);
          inStockModalController?.closeModal();
        },
        onSettled: () => {
          updateLoading("markOutOfStock", false);
        },
      },
    );
  };
  const commandBarItems = [
    {
      title: "Edit item",
      isDisabled: !updateProductsPermissions,
      onClick: () => {
        editProductController?.openModal();
      },
      hide: selectedProducts.length !== 1,
    },
    {
      title: `Promote ${selectedProducts?.length === 1 ? "item" : "items"}`,
      isDisabled: !updateProductPromotionPermissions,
      onClick: () => {
        if (!updateProductPromotionPermissions) {
          return toast.error(
            "You do not have enough permissions to perform this action.",
          );
        }
        setPromotionTag("");
        promoteItemModalController?.openModal({
          products: selectedProducts,
          isEdit: false,
        });
      },
      hide: !isAnyPromotable,
      dataCy: "promote_item_button",
    },
    {
      title: "Cancel promotion",
      isDisabled: !updateProductPromotionPermissions,
      onClick: () => {
        if (updateProductPromotionPermissions) {
          cancelPromotionModalController?.openModal({
            products: selectedProducts,
          });
        }
      },
      hide: !isAnyItemPromoted,
      dataCy: "cancel_promotion_button",
    },
    {
      title: "Assign to category",
      isDisabled: !updateAssignToCategoryPermissions,
      onClick: () =>
        addToCategoryModalController?.openModal({
          products: selectedProducts,
        }),
    },
    {
      title: "Edit promotion tag",
      onClick: () => {
        if (!updateProductPromotionPermissions) {
          return toast.error(
            "You do not have enough permissions to perform this action.",
          );
        }
        setPromotionTag(selectedProducts[0].promotion_text ?? "");
        promoteItemModalController?.openModal({
          products: selectedProducts,
          isEdit: true,
        });
      },
      hide: !isAllPromoted,
    },
    {
      title: "Mark as out-of-stock",
      isDisabled: !updateOutOfStockPermissions,
      onClick: () => {
        outOfStockModalController.openModal({
          products: selectedProducts,
        });
      },
      hide: !selectedProducts.every((p) => !p.daily_inventory?.length),
    },
    {
      title: "Mark as in-stock",
      onClick: () => {
        inStockModalController.openModal({
          products: selectedProducts,
        });
      },
      hide: !selectedProducts.every((p) => p.daily_inventory?.length),
    },
    {
      title: "Enable Visibility",
      onClick: () => {
        if (!updateProductsPermissions) {
          return toast.error(
            "You do not have enough permissions to perform this action.",
          );
        }
        bulkVisibilityModalController.openModal({
          products: selectedProducts,
          payload: {
            visible: true,
          },
          title: "Enable Item Visibility",
          description: `Are you sure you want to make ${
            selectedProducts.length === 1 ? "this item" : "these items"
          } visible to customers?`,
        });
      },
      hide: selectedProducts.length < 2,
    },
    {
      title: "Disable Visibility",
      onClick: () => {
        if (!updateProductsPermissions) {
          return toast.error(
            "You do not have enough permissions to perform this action.",
          );
        }
        bulkVisibilityModalController.openModal({
          products: selectedProducts,
          payload: {
            visible: false,
          },
          title: "Disable Item Visibility",
          description: `Are you sure you want to hide ${
            selectedProducts.length === 1 ? "this item" : "these items"
          } from customers?`,
        });
      },
      hide: selectedProducts.length < 2,
    },
    {
      title: "Enable upsell",
      onClick: () => {
        if (!updateProductsPermissions) {
          return toast.error(
            "You do not have enough permissions to perform this action.",
          );
        }
        bulkVisibilityModalController.openModal({
          products: selectedProducts,
          payload: {
            upsell: true,
          },
          title: "Enable Upsell",
          description: `Are you sure you want to enable upselling for ${
            selectedProducts.length === 1 ? "this item" : "these items"
          }?`,
        });
      },
      hide: selectedProducts.length < 2,
    },
    {
      title: "Disable upsell",
      onClick: () => {
        if (!updateProductsPermissions) {
          return toast.error(
            "You do not have enough permissions to perform this action.",
          );
        }
        bulkVisibilityModalController.openModal({
          products: selectedProducts,
          payload: {
            upsell: false,
          },
          title: "Disable Upsell",
          description: `Are you sure you want to disable upselling for ${
            selectedProducts.length === 1 ? "this item" : "these items"
          }?`,
        });
      },
      hide: selectedProducts.length < 2,
    },
  ];
  return (
    <div className="flex w-full flex-1 flex-col  overflow-y-auto">
      {selectedProducts?.length ? (
        <div className=" border-y-1 py-2 pl-4">
          <p className=" text-xs">
            {selectedProducts?.length}{" "}
            {selectedProducts?.length === 1 ? "item" : "items"} selected.{" "}
            <span
              className="items-undo-selected cursor-pointer text-[#2C6ECB]"
              onClick={() => setSelectedProducts([])}
              role="presentation"
            >
              Undo
            </span>
          </p>
        </div>
      ) : (
        <div></div>
      )}

      <Table<DataType, Product>
        fields={tableHead}
        tableData={[]}
        sections={groupedProducts}
        isDraggable
        isLoading={isLoading}
        total={total}
        limit={LIMIT}
        customHeaderBg="bg-[#FAFBFB]"
        onDrag={handleDrag}
        isDragDisabled={!updateProductsPermissions}
        hideScrollBar
        keyId="product_id"
        enableSelections
        selectedFields={selectedProducts?.map((product) => product?.product_id)}
        paginationAction={getData}
        enableSectionList
        tourGuideCheckboxClass="items-select"
        sectionTitleClass="pl-[67px] md:pl-[84px]"
        enableCategorySelection
        enableDelayInDragging
        onSelectAll={() => {
          if (products?.length === selectedProducts?.length) {
            setSelectedProducts([]);
          } else {
            setSelectedProducts(products);
          }
        }}
        onSelectCategory={(data, isSelected) => {
          if (isSelected) {
            const newProducts = (data as Product[]).filter(
              (product) =>
                !selectedProducts.some(
                  (selectedProduct) =>
                    selectedProduct.product_id === product.product_id,
                ),
            );
            setSelectedProducts([...selectedProducts, ...newProducts]);
          } else {
            const productIdsToRemove = (data as Product[]).map(
              (item) => item.product_id,
            );
            const updatedSelectedProducts = selectedProducts.filter(
              (product) => !productIdsToRemove.includes(product.product_id),
            );
            setSelectedProducts(updatedSelectedProducts);
          }
        }}
        onSelectField={(data) => {
          if (
            selectedProducts?.find(
              (product) => product.product_id === data?.product_id,
            )
          ) {
            setSelectedProducts(
              selectedProducts?.filter(
                (product) => product?.product_id !== data?.product_id,
              ),
            );
          } else {
            setSelectedProducts([...selectedProducts, data]);
          }
        }}
        builder={(field, product, index) => {
          switch (field.name) {
            case "name":
              return (
                <div className="flex min-w-[300px] items-center">
                  <img
                    src={
                      product?.images?.find((img) => img.primary)?.url ||
                      product?.images?.[0]?.url ||
                      product?.image?.url ||
                      PLACEHOLDER_IMG
                    }
                    alt={product?.name || ""}
                    className="size-[40px] rounded-[4px] object-cover"
                  />
                  <div className="pl-6">
                    <p>{product?.name || ""}</p>
                    {product.daily_inventory &&
                      product.daily_inventory?.length > 0 &&
                      new Date(product.daily_inventory[0].date) <
                        new Date() && (
                        <div className="flex items-center">
                          <Chip size="sm" className="bg-[#FED3D1] text-xs">
                            Out-of-stock - Today only
                          </Chip>
                          <OutOfStockInfo
                            locations_count={
                              product.daily_inventory.filter(
                                (o) => !o.all_locations && o.location_id,
                              ).length ?? 0
                            }
                            all_locations={
                              !!product.daily_inventory.find(
                                (o) => o.all_locations,
                              )
                            }
                          />
                        </div>
                      )}
                  </div>
                </div>
              );
            case "visible":
              return (
                <Switch
                  wrapperClass={`group-data-[selected=true]:bg-[#CDE5FF] ${
                    index === 0 ? "items-visibility" : ""
                  }`}
                  isDisabled={!updateProductsPermissions}
                  isSelected={product?.visible}
                  onValueChange={() => {
                    updateSingleProduct.mutate({
                      product_id: product?.product_id,
                      payload: {
                        visible: !product.visible,
                      },
                    });
                  }}
                  className={`min-w-[145px]`}
                />
              );
            case "upsell":
              return (
                <Switch
                  wrapperClass={`group-data-[selected=true]:bg-[#CDE5FF] ${
                    index === 0 ? "items-upsell" : ""
                  }`}
                  isDisabled={!updateProductsPermissions}
                  isSelected={product?.upsell}
                  onValueChange={() => {
                    updateSingleProduct.mutate({
                      product_id: product?.product_id,
                      payload: {
                        upsell: !product.upsell,
                      },
                    });
                  }}
                  className="min-w-[145px]"
                />
              );
            case "promoted":
              return (
                <div className="min-w-[167px]">
                  <p>
                    {product?.promoted && (
                      <span className="rounded-full bg-[#AEE9D1] px-2 py-1 text-sm font-normal text-[#202223]">
                        Promoted
                      </span>
                    )}
                  </p>
                  {product?.promotion_text && (
                    <p className="mt-3 font-normal text-[#6D7175]">
                      Tag: {product?.promotion_text}
                    </p>
                  )}
                </div>
              );
            case "tags":
              return (
                <div className="min-w-[127px]">
                  {getProductTags(product?.tags)}
                </div>
              );
            case "presentAtLocationIds":
              return (
                <div className="flex min-w-[160px] items-start">
                  {getLocations(product)}
                </div>
              );
            default:
              return "";
          }
        }}
      />
      <LocationListModal controller={locationsInfoController} />
      <div
        className={classNames(
          "fixed z-[100] left-0 md:left-[255px] bottom-0 w-full",
          {
            hidden: selectedProducts?.length === 0,
          },
        )}
      >
        <div
          className={classNames(
            "w-full md:w-[calc(100%-255px)] py-5 flex flex-wrap gap-3 justify-center items-center bg-black  text-white",
            {
              hidden: selectedProducts?.length === 0,
            },
          )}
        >
          {commandBarItems
            ?.filter((item) => !item.hide)
            .slice(0, matches ? 1 : commandBarItems?.length)
            .map((item, index) => {
              return (
                <Button
                  className={`items-edit-modal border-1 border-[#575959] bg-transparent text-white`}
                  onClick={item?.onClick}
                  isDisabled={item?.isDisabled}
                  key={index}
                  data-cy={item?.dataCy || ""}
                >
                  <span>{item?.title}</span>
                </Button>
              );
            })}
          {matches && (
            <Dropdown
              disabledKeys={[
                ...(!updateProductPromotionPermissions
                  ? ["promotion", "cancel_promotion", "edit_promotion"]
                  : []),
                ...(!updateProductsPermissions
                  ? [
                      "turn_on_visibility",
                      "turn_off_visibility",
                      "turn_on_upsell",
                      "turn_off_upsell",
                    ]
                  : []),
                ...(!updateOutOfStockPermissions
                  ? ["mark_out_of_stock", "mark_in_stock"]
                  : []),
              ]}
              triggerColor="#E4E5E7"
              menuTriggerClass="items-more-options border-1 rounded-lg w-[40px] h-full  border-[#575959] flex justify-center items-center"
            >
              {commandBarItems
                ?.filter((item) => !item.hide)
                .slice(1)
                .map((item, index) => {
                  return (
                    <DropdownItem key={index} onPress={item?.onClick}>
                      {item?.title}
                    </DropdownItem>
                  );
                })}
            </Dropdown>
          )}
          <div
            className="items-floating-menu flex w-[156px] cursor-pointer items-center justify-between rounded-lg border-1 border-[#575959] bg-black px-3 py-[5px] text-white"
            onClick={() => setSelectedProducts([])}
            role="presentation"
          >
            <p className="items-edit-modal bg-transparent text-sm text-white">
              Clear selection
            </p>
            <div className="h-full w-px bg-[#575959]" />
            <RxCross2 size={14} color="white" />
          </div>
        </div>
      </div>
      {promoteItemModalController.isOpen && (
        <PromoteItemsModal
          modalController={promoteItemModalController}
          setPromotionTag={setPromotionTag}
          promotionTag={promotionTag}
          promoteItemHandler={promoteItemHandler}
          loading={loading?.promotion}
        />
      )}

      {cancelPromotionModalController.isOpen && (
        <CancelPromotionModal
          modalController={cancelPromotionModalController}
          cancelPromotionHandler={cancelPromotionHandler}
          loading={loading?.cancelPromotion}
        />
      )}

      {outOfStockModalController.isOpen && (
        <MarkItemsOutOfStockModal
          modalController={outOfStockModalController}
          markOutOfStock={markOutOfStock}
          loading={loading?.markOutOfStock}
          locations={locations}
        />
      )}

      {inStockModalController.isOpen && (
        <MarkItemsInStockModal
          modalController={inStockModalController}
          markInStock={markInStock}
          locations={locations}
          loading={loading?.markOutOfStock}
        />
      )}

      <AssignToCategoryModal
        addToCategoryModalController={addToCategoryModalController}
        onSuccess={async () => {
          await getData();
          setSelectedProducts([]);
          addToCategoryModalController?.closeModal();
        }}
      />

      {/* Edit product Modal */}
      {editProductController.isOpen && (
        <EditProductModal
          selectedProduct={selectedProducts?.[0] ?? {}}
          setSelectedProducts={setSelectedProducts}
          controller={editProductController}
        />
      )}

      {/* Bulk update visibility & upsell product Modal */}
      {bulkVisibilityModalController.isOpen && (
        <VisibilityUpsellModal
          modalController={bulkVisibilityModalController}
          handler={bulkUpdateProductVisibilityUpsell}
          loading={loading?.visibilityUpsell}
        />
      )}
    </div>
  );
};

export default Products;
