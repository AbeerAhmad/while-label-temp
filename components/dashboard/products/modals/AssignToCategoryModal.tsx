import React, { useEffect, useState } from "react";

import Checkbox from "@/components/v2/Checkbox";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import SearchBar from "@/components/v2/SearchBar";
import Spinner from "@/components/v2/Spinner";
import { DEBOUNCE_TIME, LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import useDebounce from "@/hooks/useDebounce";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { User } from "@/types";
import { Category } from "@/types/Category";
import { Product } from "@/types/Product";
import { ModalHook } from "@/types/UseModal";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

import ModalTitle from "../ModalTitle";

interface Props {
  addToCategoryModalController: ModalHook<{ products: Product[] }>;
  onSuccess: () => void;
}
const AssignToCategoryModal = ({
  addToCategoryModalController,
  onSuccess,
}: Props) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const debouncedProductSearch = useDebounce(search, DEBOUNCE_TIME);
  const toast = useToast();
  const { hasPermission } = usePermissions(user);

  const updateAssignToCategoryPermissions = hasPermission(
    "assignToCategory:update",
  );
  const products = addToCategoryModalController?.modalData?.products ?? [];
  const sameCategory = products?.every(
    (item) => item?.category_id === products[0]?.category_id,
  );
  const currentCatId = sameCategory ? products[0]?.category_id : null;

  const getCategories = async (offset_value?: number) => {
    try {
      setLoading(true);
      const params: { [key: string]: any } = {
        limit: LIMIT,
        offset: offset_value ?? 0,
      };
      if (search.length) {
        params.name = search;
      }
      const {
        data: { categories: storeCategories },
      }: { data: { categories: Category[] } } = await serverApi.get(
        `/stores/${String(storeId)}/categories`,
        {
          params,
        },
      );

      if (storeCategories?.length) {
        const defaultCategory = storeCategories?.find(
          (category) => category.category_id === currentCatId,
        )?.category_id;
        if (defaultCategory) {
          setSelectedCategory(defaultCategory);
        }
        setCategories(storeCategories);
      }
    } catch (error: any) {
      toast?.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void (async () => {
      setSelectedCategory(null);
      await getCategories();
    })();
  }, [debouncedProductSearch, products?.length]);

  const saveSelection = async () => {
    try {
      setSaving(true);
      await serverApi.post(
        `/stores/${String(storeId)}/products/assign-to-category`,
        {
          category_id: selectedCategory,
          product_ids: products?.map((item) => item?.product_id),
        },
      );
      onSuccess();
    } catch (error) {
      toast?.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <ConfirmationModal
        isOpen={addToCategoryModalController?.isOpen}
        onClose={addToCategoryModalController?.closeModal}
        wrapperClass="!w-full"
        className="!w-full "
        backdropClass="!h-full !w-full"
        size="3xl"
        placement="top"
        onOpenChange={addToCategoryModalController.onOpenChange}
        customTitle={
          <ModalTitle
            title="Add to category"
            showImage={false}
            name={addToCategoryModalController?.modalData?.products
              ?.map((products) => products?.name)
              ?.join(",")}
          />
        }
        successButtonLoader={saving}
        closeButtonLabel="Cancel"
        isDisabled={
          !updateAssignToCategoryPermissions ||
          loading ||
          !selectedCategory ||
          (sameCategory && currentCatId === selectedCategory)
        }
        handleSubmit={async () => {
          if (addToCategoryModalController?.modalData?.products?.length) {
            await saveSelection();
          }
        }}
        successButtonLabel="Add"
      >
        <div className="mt-3 flex w-full flex-col gap-3">
          <div className={"w-full"}>
            <SearchBar
              setActionButton={() => {
                setSearch("");
              }}
              placeholder="Search category"
              handler={setSearch}
            />
          </div>
          {loading && search === "" ? (
            <div className="flex h-[150px] items-center justify-center">
              <Spinner loading={loading} size="lg" />
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <p className="text-sm font-normal text-[#202223]">Categories</p>
              {categories.length < 1 ? (
                <div className="flex justify-center">
                  <span>No categories found.</span>
                </div>
              ) : (
                categories?.map((category, index) => {
                  return (
                    <div
                      role="presentation"
                      key={index.toString()}
                      className="flex items-center justify-between hover:cursor-pointer"
                      onClick={() => {
                        if (selectedCategory === category.category_id) {
                          setSelectedCategory(null);
                          return;
                        }
                        setSelectedCategory(category.category_id);
                      }}
                    >
                      <div className="col-span-2 flex items-center gap-2">
                        <Checkbox
                          isSelected={selectedCategory === category.category_id}
                          onValueChange={() => {
                            if (selectedCategory === category.category_id) {
                              setSelectedCategory(null);
                              return;
                            }
                            setSelectedCategory(category.category_id);
                          }}
                        />

                        <p className="text-sm font-normal text-[#202223]">
                          {category.name || ""}
                        </p>
                      </div>
                      <div>
                        <span className="text-sm font-normal text-[#6D7175]">
                          {category.no_of_items} items
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </ConfirmationModal>
    </div>
  );
};

export default AssignToCategoryModal;
