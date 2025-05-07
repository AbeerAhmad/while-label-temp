import { cn, DropdownItem, Link, Spacer, Tooltip } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import type { FC } from "react";
import React, { ChangeEvent, useEffect, useRef, useState } from "react";

import PageHeader from "@/components/PageHeader";
import { RefreshIcon } from "@/components/svg/RefreshIcon";
import Table from "@/components/Table";
import Button from "@/components/v2/Button";
import Chip from "@/components/v2/Chip";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Dropdown from "@/components/v2/Dropdown";
import FilterableSelect from "@/components/v2/FilterableSelect";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import SearchBar from "@/components/v2/SearchBar";
import Switch from "@/components/v2/Switch";
import TextArea from "@/components/v2/TextArea";
import TourGuide from "@/components/v2/TourGuide";
import { DEBOUNCE_TIME, LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import { CATEGORIES_GUIDE_STEPS } from "@/config/tourGuideSteps";
import {
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
  useUpdateCategoryOrder,
} from "@/hooks/mutations/categories/useCategoryMutations";
import useGetCategories from "@/hooks/queries/categories/useGetCategories";
import useDebounce from "@/hooks/useDebounce";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { Category } from "@/types/Category";
import { getFromLocalStorage } from "@/utils";
import AiButton from "@/components/AiButton";
import AiModal from "@/components/AiModal";

interface DataType extends Category {
  action?: () => void;
  no_of_items: number;
}

const Categories: FC = () => {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [optimisticCategories, setOptimisticCategories] = useState<Category[]>(
    [],
  );
  const aiGeneratorModalController = useModal();
  const [categoryName, setCategoryName] = useState<string>("");
  const [categoryDescription, setCategoryDescription] = useState<string>("");
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const ref = useRef<HTMLDivElement | null>(null);
  const router = useRouter();
  const toast = useToast();
  const categoryModalController = useModal<{ category?: Category }>();
  const categoryMovetoTopModalController = useModal<{ category: Category }>();
  const deleteCategoryModalController = useModal<{ category?: Category }>();
  const deleteCategoryAlertModalController = useModal<{
    no_of_items: number;
  }>();
  const categoryVisibilityModalController = useModal<{
    actionText: string;
    category: Category;
  }>();
  const { hasPermission } = usePermissions(user);
  const [selectedVisibilityFilter, setVisibilityFilter] = useState<string[]>([
    "visible",
    "hidden",
  ]);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string[]>([
    "square",
    "perdiem",
  ]);
  const updateCategoriesPermissions = hasPermission("categories:update");
  const createCategoriesPermissions = hasPermission("categories:create");
  const debouncedCategorySearch = useDebounce(searchQuery, DEBOUNCE_TIME);
  const [page, setPage] = useState(0);
  const { data, isPlaceholderData, isFetching } = useGetCategories({
    searchQuery: debouncedCategorySearch,
    categoryType: selectedTypeFilter,
    visibility: selectedVisibilityFilter,
    page,
  });
  const total = data?.total_categories || 0;
  const categories = data?.categories || [];
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const updateCategoryOrder = useUpdateCategoryOrder();

  const tableHead: { name: keyof DataType; displayName: string }[] = [
    { name: "name", displayName: "Categories" },
    { name: "no_of_items", displayName: "Number of items" },
    { name: "external_category_id", displayName: "Type" },
    { name: "visible", displayName: "Visibility" },
    { name: "schedule_exist", displayName: "Schedule Status" },
    { name: "action", displayName: "" },
  ];

  const showClearFilter = !!(
    selectedVisibilityFilter.length !== 2 ||
    selectedTypeFilter.length !== 2 ||
    searchQuery
  );

  const handleCategory = () => {
    if (!createCategoriesPermissions) {
      toast.error("Insufficient permissions to create category");
      return;
    }
    if (editing && !updateCategoriesPermissions) {
      toast.error("Insufficient permissions to update category");
      return;
    }

    if (!categoryName.length) {
      toast.error("Category name is required.");
      return;
    }
    const payload = {
      name: categoryName,
      ...(categoryDescription && { description: categoryDescription }),
    };
    const category_id =
      categoryModalController.modalData?.category?.category_id;
    if (editing && category_id) {
      updateCategory.mutate(
        {
          category_id,
          ...payload,
        },
        {
          onSuccess: () => {
            toast.success("Category updated");
            setCategoryName("");
            setCategoryDescription("");
            setEditing(false);
            categoryModalController.closeModal();
          },
        },
      );
    } else if (!editing) {
      createCategory.mutate(payload, {
        onSuccess: () => {
          toast.success("Category added");
          setCategoryName("");
          setCategoryDescription("");
          categoryModalController.closeModal();
        },
      });
    }
  };

  const handleDeleteCategory = () => {
    if (!updateCategoriesPermissions) {
      toast.error("Insufficient permissions to delete category");
      return;
    }
    const category_id =
      deleteCategoryModalController.modalData?.category?.category_id;
    if (category_id) {
      deleteCategory.mutate(category_id, {
        onSuccess: () => {
          deleteCategoryModalController.closeModal();
          toast.success("Category deleted");
        },
      });
    }
  };

  const handleDrag = (data: Category[]) => {
    const lowestUiOrderEntry = data.reduce((prev, curr) => {
      return prev.ui_order < curr.ui_order ? prev : curr;
    });
    const draggedCategories = data.map((p, i) => ({
      ...p,
      ui_order: i + lowestUiOrderEntry.ui_order,
    }));
    const payload = draggedCategories.map((category) => ({
      category_id: category.category_id,
      ui_order: category.ui_order,
    }));
    setOptimisticCategories(data);
    updateCategoryOrder.mutate(payload, {
      onSuccess: () => {
        if (categoryMovetoTopModalController.isOpen) {
          categoryMovetoTopModalController?.closeModal();
          setEditing(false);
          toast.success("Category order updated");
        }
      },
    });
  };

  useEffect(() => {
    setOptimisticCategories(categories);
  }, [categories]);

  // set category data in edit mode
  useEffect(() => {
    if (categoryModalController.isOpen && editing) {
      setCategoryName(
        String(categoryModalController.modalData?.category?.name),
      );
      if (categoryModalController.modalData?.category?.description) {
        setCategoryDescription(
          String(categoryModalController.modalData?.category?.description),
        );
      }
    }
  }, [categoryModalController.isOpen]);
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
  ];
  const typesFilterData = [
    {
      label: "Square",
      key: "square",
      value: "Square",
    },
    {
      label: "Per Diem",
      key: "perdiem",
      value: "Per Diem",
    },
  ];

  return (
    <div className="w-full p-4" ref={ref}>
      <div className="my-4 flex items-center justify-between md:mt-0">
        <div className="tour-guide-items flex items-center gap-1">
          <PageHeader content="Categories" className="my-2" />
          <TourGuide steps={CATEGORIES_GUIDE_STEPS} />
        </div>

        <div className="categories-add-category">
          <Button
            isDisabled={!createCategoriesPermissions}
            onClick={() => categoryModalController.openModal()}
          >
            <span>Add category</span>
          </Button>
        </div>
      </div>
      <div className="rounded-md border-1 border-pd-gray-200 bg-white shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
        <div className="flex w-full flex-wrap items-center gap-3 p-2">
          <div
            className={cn("flex items-center gap-2 flex-1 categories-filters")}
          >
            <div>
              <FilterableSelect
                useSelectStyle
                buttonLabel="All categories"
                aria-label="Categories types"
                data={filterData}
                parentSelectedKeys={selectedVisibilityFilter}
                showSearchBar={false}
                selectAllOption="All categories"
                onSelectionChange={(keys: string[]) => {
                  setPage(0);
                  setVisibilityFilter(keys);
                }}
                defaultSelectedKeys={["visible", "hidden"]}
              />
            </div>
            <div>
              <FilterableSelect
                useSelectStyle
                buttonLabel="All types"
                aria-label="Categories types"
                data={typesFilterData}
                showSearchBar={false}
                parentSelectedKeys={selectedTypeFilter}
                selectAllOption="All types"
                onSelectionChange={(keys: string[]) => {
                  setPage(0);
                  setSelectedTypeFilter(keys);
                }}
                defaultSelectedKeys={["square", "perdiem"]}
              />
            </div>
          </div>
          <div className={"flex flex-1 items-center  gap-2 lg:max-w-fit"}>
            <SearchBar
              placeholder="Search category"
              setActionButton={(value: boolean) => {
                setPage(0);
                setShowSearchBar(value);
                setSearchQuery("");
              }}
              value={searchQuery}
              actionButton={showSearchBar}
              showActionButton={true}
              handler={setSearchQuery}
            />
            <Tooltip color="foreground" showArrow content="Refresh">
              <div className={`${showSearchBar ? "hidden sm:flex" : ""}`}>
                <Button
                  onClick={() => {
                    void queryClient.invalidateQueries({
                      queryKey: ["categories"],
                    });
                  }}
                  isLoading={isFetching}
                  isDisabled={isFetching}
                  variant="bordered"
                  size="md"
                  className="min-w-12 gap-0 rounded-md  px-1 text-black"
                  color="default"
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
                setVisibilityFilter(["visible", "hidden"]);
                setSelectedTypeFilter(["square", "perdiem"]);
                setSearchQuery("");
              }}
              className="cursor-pointer  text-sm text-[#2C6ECB]"
            >
              Clear all filters
            </Link>
          </div>
        )}
        <Table<DataType, Category>
          tableDataCy="categories_table"
          fields={tableHead}
          tableData={optimisticCategories}
          isDraggable
          isLoading={isPlaceholderData}
          total={total}
          limit={LIMIT}
          customHeaderBg="bg-[#FAFBFB]"
          onDrag={handleDrag}
          keyId="category_id"
          isDragDisabled={!updateCategoriesPermissions}
          paginationAction={setPage}
          thClass="whitespace-nowrap min-w-[100px]"
          builder={(field, data) => {
            const index = optimisticCategories.findIndex(
              (c) => c.category_id === data.category_id,
            );
            switch (field.name) {
              case "name":
                return <p className="text-[14px] font-normal">{data.name}</p>;
              case "no_of_items":
                return data.no_of_items;
              case "external_category_id":
                if (!data.external_category_id) {
                  return "Per Diem";
                }
                return "Square";
              case "visible":
                return (
                  <Switch
                    className="categories-visibility"
                    isDisabled={!updateCategoriesPermissions}
                    isSelected={data.visible}
                    onValueChange={() => {
                      categoryVisibilityModalController.openModal({
                        actionText: data.visible ? "Hide" : "Show",
                        category: data,
                      });
                    }}
                  />
                );
              case "schedule_exist":
                return (
                  <>
                    {data.schedule_exist && (
                      <Chip size="sm" className="bg-[#AEE9D1] text-xs">
                        Enabled
                      </Chip>
                    )}
                  </>
                );
              case "action":
                return (
                  <Dropdown
                    triggerDataCy={`menu_${index}`}
                    disabledKeys={
                      !updateCategoriesPermissions
                        ? ["move_to_top", "edit", "delete"]
                        : []
                    }
                    menuTriggerClass="categories-more-options h-6 w-6 cursor-pointer"
                  >
                    <DropdownItem
                      className={`${
                        data.ui_order > 1 ? "" : "hidden"
                      } categories-move-to-top`}
                      key={"move_to_top"}
                      onPress={() => {
                        if (!updateCategoriesPermissions) {
                          toast.error(
                            "Insufficient permissions to move category",
                          );
                          return;
                        }
                        setEditing(true);
                        categoryMovetoTopModalController?.openModal({
                          category: data,
                        });
                      }}
                    >
                      Move to top
                    </DropdownItem>

                    <DropdownItem
                      className={`${
                        data?.schedule_exist
                          ? "categories-assign-menu"
                          : "categories-assign-menu hidden"
                      }`}
                      data-cy={`assign_item_${index}`}
                      key={"view_schedule"}
                      onPress={() => {
                        void router.push(
                          `/dashboard/category-schedules?categoryId=${data?.category_id}`,
                        );
                      }}
                    >
                      View Schedule
                    </DropdownItem>
                    <DropdownItem
                      className="categories-assign-menu"
                      data-cy={`assign_item_${index}`}
                      key={"view_items"}
                      onPress={() => {
                        void router.push(`categories/${data.category_id}`);
                      }}
                    >
                      View items
                    </DropdownItem>
                    <DropdownItem
                      className="categories-edit-menu"
                      key={"edit"}
                      onPress={() => {
                        setEditing(true);
                        categoryModalController.openModal({
                          category: data,
                        });
                      }}
                    >
                      Edit
                    </DropdownItem>
                    <DropdownItem
                      key={"delete"}
                      className={"categories-delete-menu text-danger"}
                      onPress={() => {
                        if (data.no_of_items > 0) {
                          deleteCategoryAlertModalController.openModal({
                            no_of_items: data.no_of_items,
                          });
                          return;
                        }

                        deleteCategoryModalController.openModal({
                          category: data,
                        });
                      }}
                    >
                      Delete
                    </DropdownItem>
                  </Dropdown>
                );
              default:
                return data[field.name];
            }
          }}
        />
      </div>

      <Modal
        isOpen={categoryModalController?.isOpen}
        onClose={categoryModalController?.closeModal}
        wrapperClass="!w-full"
        showOpenButton={false}
        className="!w-full "
        backdropClass="!h-full !w-full"
        size="3xl"
        placement="top"
        onOpenChange={categoryModalController.onOpenChange}
        title={editing ? "Edit category" : "Add category"}
        handleSubmit={handleCategory}
        successButtonLabel="Save"
        successButtonLoader={
          createCategory.isPending || updateCategory.isPending
        }
        isDisabled={
          !categoryName ||
          (editing
            ? !updateCategoriesPermissions
            : !createCategoriesPermissions)
        }
      >
        <div>
          <div className="flex flex-col gap-4">
            <div className=" pb-2 pt-6 relative flex flex-col items-center gap-4 md:flex-row">
              <Input
                type="text"
                min={100}
                label="Category name"
                placeholder="Name"
                disabled={
                  editing
                    ? !updateCategoriesPermissions
                    : !createCategoriesPermissions
                }
                value={categoryName}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  setCategoryName(e.target.value);
                }}
                errorMessage={
                  categoryName.length > 100
                    ? "Name cannot be greater than 100 characters."
                    : null
                }
                endContent={
                  <AiButton
                    onClick={() => aiGeneratorModalController.openModal("name")}
                    className="max-w-fit p-0 min-w-12 min-h-4 h-8"
                  />
                }
              />
            </div>
            <div className=" pt-4 relative w-full">
              <TextArea
                type="text"
                label="Category description"
                placeholder="Description (optional)"
                disabled={
                  editing
                    ? !updateCategoriesPermissions
                    : !createCategoriesPermissions
                }
                value={categoryDescription}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  setCategoryDescription(e.target.value);
                }}
                baseClass="border-0"
                maxLength={150}
                errorMessage={
                  categoryDescription.length > 150
                    ? "Description cannot be greater than 150 characters."
                    : null
                }
              />
              {/* Button inside the textarea */}
              <AiButton
                title="Generate"
                onClick={() =>
                  aiGeneratorModalController.openModal("description")
                }
                className="ml-3 mb-3 p-2 absolute top-36"
              />
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmationModal
        isOpen={deleteCategoryModalController?.isOpen}
        title="Delete category?"
        handleSubmit={handleDeleteCategory}
        successButtonLoader={deleteCategory.isPending}
        onClose={deleteCategoryModalController?.closeModal}
        onOpenChange={deleteCategoryModalController.onOpenChange}
      >
        <p className="py-2">
          Are you sure you want to delete{" "}
          <span className="font-medium">
            {deleteCategoryModalController?.modalData?.category?.name}
          </span>{" "}
        </p>
      </ConfirmationModal>

      <ConfirmationModal
        isOpen={categoryVisibilityModalController?.isOpen}
        title={`${
          categoryVisibilityModalController?.modalData?.actionText ?? "Add"
        } category`}
        handleSubmit={() => {
          const category_id =
            categoryVisibilityModalController.modalData?.category?.category_id;
          if (category_id) {
            updateCategory.mutate(
              {
                category_id,
                visible:
                  !categoryVisibilityModalController.modalData?.category
                    ?.visible,
              },
              {
                onSuccess: () => {
                  toast.success("Category updated");
                  categoryVisibilityModalController.closeModal();
                },
              },
            );
          }
        }}
        successButtonLoader={updateCategory.isPending}
        onClose={categoryVisibilityModalController?.closeModal}
        onOpenChange={categoryVisibilityModalController.onOpenChange}
      >
        <p className="py-2">
          Are you sure you want to{" "}
          <span className="font-medium">
            {categoryVisibilityModalController.modalData?.actionText}
          </span>{" "}
          this category?
        </p>
      </ConfirmationModal>
      <ConfirmationModal
        isOpen={deleteCategoryAlertModalController?.isOpen}
        title="Invalid operation"
        handleSubmit={deleteCategoryAlertModalController?.closeModal}
        onClose={deleteCategoryAlertModalController?.closeModal}
        onOpenChange={deleteCategoryAlertModalController.onOpenChange}
        successButtonLabel="Done"
      >
        <p className="py-2">
          {"You can't delete this category because it is attached to "}
          <span className="font-medium">
            {deleteCategoryAlertModalController.modalData?.no_of_items}
          </span>
          {" items."}
        </p>
      </ConfirmationModal>
      <ConfirmationModal
        isOpen={categoryMovetoTopModalController?.isOpen}
        title="Move to top?"
        successButtonLoader={updateCategory.isPending}
        handleSubmit={() => {
          const data = categoryMovetoTopModalController?.modalData?.category;
          if (!data) {
            categoryMovetoTopModalController?.closeModal();
            return;
          }
          updateCategory.mutate(
            {
              category_id: data?.category_id,
              name: data?.name,
              move_to_top: true,
            },
            {
              onSuccess: () => {
                if (categoryMovetoTopModalController.isOpen) {
                  categoryMovetoTopModalController?.closeModal();
                  setEditing(false);
                  toast.success("Category order updated");
                }
              },
            },
          );
        }}
        onClose={categoryMovetoTopModalController?.closeModal}
      >
        <p className="py-2">
          Are you sure you want to move{" "}
          <span className="font-medium">
            {categoryMovetoTopModalController.modalData?.category?.name}
          </span>{" "}
          to the top?
        </p>
      </ConfirmationModal>
      <Spacer y={20} />
      {aiGeneratorModalController.isOpen && (
        <AiModal
          controller={aiGeneratorModalController}
          onPromptChange={(generatedText: string) => {
            if (aiGeneratorModalController.modalData === "name") {
              setCategoryName(generatedText);
            } else if (aiGeneratorModalController.modalData === "description") {
              setCategoryDescription(generatedText);
            }
          }}
        />
      )}
    </div>
  );
};

export default Categories;
