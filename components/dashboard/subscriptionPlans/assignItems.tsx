import { cn } from "@nextui-org/react";
import React, { ChangeEvent, FC, useEffect, useState } from "react";

import Button from "@/components/v2/Button";
import Checkbox from "@/components/v2/Checkbox";
import FilterableSelect from "@/components/v2/FilterableSelect";
import InputWithSelect from "@/components/v2/InputWithSelect";
import Modal from "@/components/v2/Modal";
import SearchBar from "@/components/v2/SearchBar";
import Spinner from "@/components/v2/Spinner";
import {
  DEBOUNCE_TIME,
  DISCOUNT_SELECT_TYPE_DATA,
  DISCOUNT_TYPE,
  DISCOUNT_VALUES_SELECT_DATA,
  LIMIT,
} from "@/config/constants";
import useDebounce from "@/hooks/useDebounce";
import useModal from "@/hooks/v2/useModal";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Store } from "@/types";
import { Category } from "@/types/Category";
import { Product } from "@/types/Product";
import { Items } from "@/types/SubscriptionPlan";
import { ModalHook } from "@/types/UseModal";
import { removeDuplicateObjectsInArray } from "@/utils";

import SubscriptionPlansProductList from "./productList";

type Props = {
  store: Store | null | undefined;
  items?: Items;
  setAssignedItems:
    | React.Dispatch<React.SetStateAction<Items>>
    | ((items: Items) => void);
  triggerSaveSelectedItems: boolean;
  setTriggerSaveSelectedItems: React.Dispatch<React.SetStateAction<boolean>>;
  setParentLoading: React.Dispatch<React.SetStateAction<boolean>>;
  modalController: ModalHook;
  freeRule: boolean;
  hideDiscountFields?: boolean;
};

const selectData = DISCOUNT_VALUES_SELECT_DATA;

const AssignItems: FC<Props> = ({
  store,
  items,
  triggerSaveSelectedItems,
  setTriggerSaveSelectedItems,
  setAssignedItems,
  setParentLoading,
  freeRule,
  modalController,
  hideDiscountFields = false,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState<string>();
  const [selectedItems, setSelectedItems] = useState<Items>([]);
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [productNameFilter, setProductNameFilter] = useState("");
  const [categoryNameFilter, setCategoryNameFilter] = useState("");
  const debouncedProductSearch = useDebounce(productNameFilter, DEBOUNCE_TIME);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [hasReachedLimit, setHasReachedLimit] = useState(false);
  const [allSelected, setAllSelected] = useState(false);
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [assignedItemsHasErrors, setAssignedItemsHasErrors] = useState(false);
  const toast = useToast();
  const sameDiscountModalController = useModal();
  const [globalDiscount, setGlobalDiscount] = useState<{
    type: string;
    amount: string | number;
  }>({ type: DISCOUNT_TYPE.FIXED, amount: "" });
  const debouncedCategorySearch = useDebounce(categoryNameFilter, 500);

  const getCategories = async (offset_value?: number) => {
    try {
      setLoading(true);
      const params: { [key: string]: any } = {
        limit: LIMIT,
        offset: offset_value ?? 0,
      };

      if (
        categoryNameFilter.length &&
        categoryNameFilter !== "All categories"
      ) {
        params.name = categoryNameFilter;
      }

      const { data } = await serverApi.get(
        `/stores/${store?.store_id as string}/categories`,
        { params },
      );

      if (data?.categories?.length) {
        setCategories(data.categories as Category[]);
      }
    } catch (error) {
      //
    } finally {
      setLoading(false);
    }
  };

  const getProducts = async (offset_value?: number) => {
    try {
      setLoading(true);
      setParentLoading(true);
      const params: { [key: string]: any } = {
        limit: LIMIT,
        offset: offset_value ?? 0,
        visible: "all",
        ...(productNameFilter.length && { name: productNameFilter }),
        ...(category && { category_ids: [category] }),
      };

      const {
        data: { products: storeProducts, total_products: total },
      }: { data: { products: Product[]; total_products: number } } =
        await serverApi.get(
          `/stores/${store?.store_id as string}/products/get-all`,
          { params },
        );

      if (productNameFilter.length || category) {
        setProducts(storeProducts);
      } else {
        setProducts(
          removeDuplicateObjectsInArray(
            [...storeProducts, ...products].filter(Boolean),
          ) as Product[],
        );
      }

      if (!storeProducts?.length || total <= LIMIT) {
        setHasReachedLimit(true);
      }
    } catch (error: any) {
      //
    } finally {
      setLoading(false);
      setParentLoading(false);
      if (initialLoading) {
        setInitialLoading(false);
      }
    }
  };

  useEffect(() => {
    void (async () => {
      await getProducts();
    })();
  }, [debouncedProductSearch, category]);

  useEffect(() => {
    if (items?.length) {
      setSelectedItems(items);
    }
  }, [items]);

  useEffect(() => {
    setTriggerSaveSelectedItems(false);
  }, [selectedItems]);

  useEffect(() => {
    void (async () => {
      await getCategories();
    })();
  }, [debouncedCategorySearch]);

  useEffect(() => {
    if (products.length && selectedItems.length) {
      setSelectedProducts((prev) => {
        const temp = [...prev];
        // items not included in existing selected items
        const filteredItems = selectedItems.filter(
          (s) => !temp.map((t) => t.product_id).includes(s.product_id),
        );

        // new items to be included in selected products
        const newItems = products.filter((p) =>
          filteredItems.find((s) => s.product_id === p.product_id),
        );

        const result = [...temp, ...newItems].filter((r) =>
          selectedItems.map((i) => i.product_id).includes(r.product_id),
        );
        return Array.from(new Set(result));
      });
    }
  }, [products, selectedItems]);

  useEffect(() => {
    if (triggerSaveSelectedItems) {
      if (!hideDiscountFields) {
        const isAllDataCorrect = selectedItems.every(
          (item) =>
            Number(item?.discount?.amount) > 0 &&
            selectData
              .map((s) => s.value)
              .includes(String(item?.discount?.type)),
        );

        if (!isAllDataCorrect) {
          toast.error("Discount fields cannot be empty");
          setTriggerSaveSelectedItems(false);
          return;
        }

        if (assignedItemsHasErrors) {
          toast.error(
            "Discount fields has incorrect values. Please input correct values",
          );
          setTriggerSaveSelectedItems(false);
          return;
        }
      }

      setAssignedItems(selectedItems);
      setTriggerSaveSelectedItems(false);
      modalController.closeModal();
    }
  }, [triggerSaveSelectedItems]);

  return (
    <div className="flex w-full flex-col items-center justify-center pb-6 pt-4">
      <div className="w-full md:w-[52rem]">
        <div className="flex w-full flex-col gap-2">
          {initialLoading ? (
            <div className="flex justify-center">
              <Spinner loading />
            </div>
          ) : (
            <div className="flex w-full flex-col">
              <div
                className={`flex px-3 ${
                  showSearchBar ? "" : "justify-between gap-5"
                }  relative mb-5 items-center`}
              >
                {!showSearchBar && (
                  <div className="flex min-w-[140px] md:min-w-[191px]">
                    <FilterableSelect
                      useSelectStyle
                      buttonLabel="Select a category"
                      aria-label=" categories type"
                      data={[
                        {
                          key: "All categories",
                          value: "All categories",
                          label: "All categories",
                        },
                        ...categories.map((c) => ({
                          key: c.name,
                          value: c.name,
                          label: c.name,
                        })),
                      ]}
                      setSearchValue={setCategoryNameFilter}
                      defaultSelectedKeys={["All categories"]}
                      onSelectionChange={(keys: string[]) => {
                        setCategory(
                          categories.find((c) => c.name === keys[0])
                            ?.category_id,
                        );
                      }}
                    />
                  </div>
                )}
                <div
                  className={`flex items-center gap-2 ${
                    showSearchBar ? "w-full" : ""
                  }`}
                >
                  {selectedItems.length > 0 && !freeRule && !showSearchBar && (
                    <div className="hidden sm:flex">
                      <Button
                        variant="bordered"
                        color="default"
                        className=" border-1 border-pd-gray-350 text-sm text-black "
                        onClick={() => {
                          if (!selectedItems.length) {
                            return toast.info("No items selected.");
                          }
                          sameDiscountModalController.openModal();
                        }}
                      >
                        Assign same discount amount
                      </Button>
                    </div>
                  )}

                  <div
                    className={cn({
                      "w-full": showSearchBar,
                    })}
                  >
                    <SearchBar
                      placeholder="Search items"
                      setActionButton={setShowSearchBar}
                      actionButton={showSearchBar}
                      showActionButton={true}
                      cancelCallback={() => {
                        setProductNameFilter("");
                      }}
                      handler={setProductNameFilter}
                    />
                  </div>
                </div>
              </div>
              <div
                className={` px-3 ${
                  selectedItems.length > 0
                    ? "border-t py-2 md:mb-4 md:border-y"
                    : ""
                }`}
              >
                {selectedItems.length > 0 && (
                  <div className="">
                    <div className="flex gap-3">
                      <span className="text-sm font-medium">
                        {selectedItems.length} items selected
                      </span>
                      <span
                        role="presentation"
                        onClick={() => {
                          setSelectedItems([]);
                          setAllSelected(false);
                        }}
                        className="cursor-pointer text-sm font-medium text-pd-blue-500"
                      >
                        Undo
                      </span>
                    </div>
                    <div>
                      {selectedProducts.every((item) => item.name) && (
                        <p className="text-sm text-pd-gray-550">
                          {selectedProducts
                            .map((item) => `${String(item?.name)}`)
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      )}
                    </div>
                    {!freeRule && (
                      <div className="block sm:hidden">
                        <Button
                          variant="bordered"
                          color="default"
                          className=" border-1 border-pd-gray-350 text-sm text-black "
                          onClick={() => {
                            if (!selectedItems.length) {
                              return toast.info("No items selected.");
                            }
                            sameDiscountModalController.openModal();
                          }}
                        >
                          Assign same discount amount
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="hidden w-full grid-cols-5 grid-rows-1 items-center gap-12 border-y bg-[#FAFBFB] p-3 md:grid">
                <div className={`${freeRule ? "col-span-4" : "col-span-2"}`}>
                  <Checkbox
                    isSelected={allSelected}
                    onValueChange={(value) => {
                      if (value) {
                        setAllSelected(true);
                        setSelectedItems(
                          products.map((p) => {
                            const selectedItem = selectedItems.find(
                              (s) => s.product_id === p.product_id,
                            );
                            return {
                              name: p.name,
                              product_id: p.product_id,
                              external_product_id: p.external_id,
                              ...(!hideDiscountFields && {
                                discount: {
                                  type: selectedItem
                                    ? String(selectedItem?.discount?.type)
                                    : selectData[0].value,
                                  amount: freeRule
                                    ? "100"
                                    : selectedItem
                                      ? Number(selectedItem?.discount?.amount)
                                      : "",
                                },
                              }),
                              image:
                                p?.images?.find((image) => image?.primary)
                                  ?.url ?? "",
                            };
                          }),
                        );
                      } else {
                        setAllSelected(false);
                        setSelectedItems([]);
                      }
                    }}
                  >
                    <p className="text-sm font-medium text-[#6D7175]">Items</p>
                  </Checkbox>
                </div>
                <span className="text-sm font-medium text-[#6D7175]">
                  Price
                </span>
                {!freeRule && (
                  <span className="text-sm font-medium text-[#6D7175]">
                    Discount
                  </span>
                )}
              </div>
              <div>
                {loading ? (
                  <div className="flex min-h-[50dvh] w-full flex-col items-center justify-center">
                    <Spinner loading />
                  </div>
                ) : (
                  <SubscriptionPlansProductList
                    products={products}
                    showDiscount={!freeRule}
                    selectedItems={selectedItems}
                    setSelectedItems={setSelectedItems}
                    setHasErrors={setAssignedItemsHasErrors}
                  />
                )}
              </div>
              {!hasReachedLimit && (
                <div className="flex justify-center">
                  <Button
                    onClick={() => {
                      void getProducts(products?.length);
                    }}
                    isDisabled={loading}
                    isLoading={loading}
                  >
                    <span>Load more</span>
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Modal
        onOpen={sameDiscountModalController.openModal}
        isOpen={sameDiscountModalController.isOpen}
        onOpenChange={sameDiscountModalController.onOpenChange}
        onClose={sameDiscountModalController.closeModal}
        successButtonLabel="Save"
        showOpenButton={false}
        size="xl"
        title={
          <div>
            <h1 className="text-xl font-medium">Assign same discount amount</h1>
            {selectedItems.length && (
              <span className="text-gray-550 text-sm font-normal">
                {selectedItems[0].name}{" "}
                {selectedItems.length > 1
                  ? `+${selectedItems.length - 1} items.`
                  : ""}
              </span>
            )}
          </div>
        }
        handleSubmit={() => {
          if (
            globalDiscount.type === DISCOUNT_TYPE.PERCENTAGE &&
            Number(globalDiscount.amount) > 99
          ) {
            return toast.error(
              "Percentage discount cannot be greater than 99%",
            );
          }
          if (Number(globalDiscount.amount) === 0) {
            return toast.error("discount cannot be zero");
          }
          setSelectedItems((prev) => {
            const temp = [...prev];
            temp.forEach((item) => {
              const discount: {
                type: string;
                amount: string | number;
              } = globalDiscount;
              (item.discount as typeof discount).type = globalDiscount.type;
              (item.discount as typeof discount).amount = globalDiscount.amount;
            });
            prev = temp;

            return prev;
          });
          sameDiscountModalController.closeModal();
        }}
      >
        <div className="">
          <InputWithSelect
            type="number"
            name="global_discount"
            id="global_discount"
            label="Discount"
            value={globalDiscount.amount}
            data={DISCOUNT_SELECT_TYPE_DATA}
            selectedKeys={globalDiscount.type}
            onChange={(evt: ChangeEvent<HTMLInputElement>) => {
              setGlobalDiscount((prev) => {
                const temp = { ...prev };
                temp.amount = evt.target.value;
                prev = temp;

                return prev;
              });
            }}
            maxLength={globalDiscount.type === "fixed" ? undefined : 100}
            minLength={1}
            onSelectChange={(e) => {
              setGlobalDiscount((prev) => {
                const temp = { ...prev };
                temp.type = e.target.value;
                prev = temp;

                return prev;
              });
            }}
          />
        </div>
      </Modal>
    </div>
  );
};

export default AssignItems;
