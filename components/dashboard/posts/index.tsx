import { DropdownItem, Image, Tooltip } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import React, { useEffect, useMemo, useState } from "react";
import { BiSortAlt2 } from "react-icons/bi";

import FeatureToggle from "@/components/FeatureToggle";
import PinIcon from "@/components/svg/PinIcon";
import { RefreshIcon } from "@/components/svg/RefreshIcon";
import Table from "@/components/Table";
import Button from "@/components/v2/Button";
import Card from "@/components/v2/Card";
import Chip from "@/components/v2/Chip";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Dropdown from "@/components/v2/Dropdown";
import FilterableSelect from "@/components/v2/FilterableSelect";
import InfoBanner from "@/components/v2/InfoBanner";
import SearchBar from "@/components/v2/SearchBar";
import {
  DEBOUNCE_TIME,
  FEATURE_FLAGS,
  LIMIT,
  LinkToPostTypes,
} from "@/config/constants";
import sessionConfig from "@/config/session";
import {
  useDeletePost,
  useUpdateBulkPosts,
  useUpdatePost,
} from "@/hooks/mutations/posts/usePostMutation";
import { useGetAllPosts } from "@/hooks/queries/posts/usePostsQuery";
import useDebounce from "@/hooks/useDebounce";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import { User } from "@/types";
import { Posts, PostType } from "@/types/Posts";
import { getFromLocalStorage } from "@/utils";
import { getTypeName } from "@/utils/post";

import ManagePostModal from "./ManagePostModal";
interface DataType extends Posts {
  menu?: () => void;
}
const TypeSelectFilterData = [
  {
    key: "all_type",
    label: "All type",
    value: "All type",
  },
  ...LinkToPostTypes,
];
export default function Post() {
  const queryClient = useQueryClient();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { hasPermission } = usePermissions(user);
  const createPostsPermissions = hasPermission("posts:create");
  const updatePostsPermissions = hasPermission("posts:update");
  const addEditPost = useModal<{ post: Posts; isEdit: boolean }>();
  const deletePost = useDeletePost();
  const deletePostController = useModal<{ post: Posts }>();
  const [search, setSearch] = useQueryState(
    "name",
    parseAsString.withDefault(""),
  );
  const [typeFilter, setTypeFilter] = useQueryState(
    "type",
    parseAsString.withDefault("all_type"),
  );
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(0));
  const [orderBy, setOrderBy] = useState("asc");
  const debouncedSearch = useDebounce(search, DEBOUNCE_TIME);
  const [showSearchBar, setShowSearchBar] = useState(search ? true : false);
  const skeleton = useSkeleton();
  const [optimisticPosts, setOptimisticPosts] = useState<Posts[]>([]);
  const updatePost = useUpdatePost();
  const bulkPost = useUpdateBulkPosts();
  const {
    data,
    isLoading: initialLoading,
    isPlaceholderData,
    isFetching,
  } = useGetAllPosts({
    search: debouncedSearch,
    order_by: orderBy,
    offset: page,
    type: typeFilter as PostType,
  });
  const postsList = data?.posts || [];
  const total = data?.total || 0;
  const tableHead: {
    name: keyof DataType;
    displayName: string;
    className?: string;
  }[] = [
    { name: "title", displayName: "Title" },
    { name: "type", displayName: "Type" },
    { name: "created_at", displayName: "Created at" },
    { name: "expires_at", displayName: "Status" },
    { name: "menu", displayName: "" },
  ];
  useEffect(() => {
    setOptimisticPosts(postsList);
  }, [postsList]);

  const handleDrag = (data: Posts[]) => {
    const lowestUiOrderEntry = data.reduce((prev, curr) => {
      return prev.ui_order < curr.ui_order ? prev : curr;
    });
    const draggedCategories = data.map((p, i) => ({
      ...p,
      ui_order: i + lowestUiOrderEntry.ui_order,
    }));
    const payload = draggedCategories.map((post) => ({
      post_id: post.post_id,
      ui_order: post.ui_order,
    }));
    setOptimisticPosts(draggedCategories);
    bulkPost.mutate(payload);
  };
  const handlePinnedPost = (post: Posts) => {
    const updatedPost = optimisticPosts?.map((item) => {
      if (item?.post_id === post?.post_id) {
        return {
          ...item,
          isPinned: !post?.isPinned,
        };
      }
      return item;
    });
    setOptimisticPosts(updatedPost);
    updatePost.mutate({ post_id: post?.post_id, isPinned: !post?.isPinned });
  };
  const noFilter = typeFilter === "all_type" && !search;
  const pinnedPost = useMemo(() => {
    return optimisticPosts.filter((post) => post.isPinned)?.length;
  }, [optimisticPosts]);
  const sortedPosts = useMemo(() => {
    return [...optimisticPosts].sort((a, b) => {
      if (a.isPinned !== b.isPinned) {
        return a.isPinned ? -1 : 1;
      }
      return a.ui_order - b.ui_order;
    });
  }, [optimisticPosts]);
  return (
    <div className="w-full p-4">
      <div className="flex items-center justify-between pb-6">
        <h1 className="text-xl font-medium">Posts</h1>
        {((postsList && postsList?.length > 0) || !noFilter) && (
          <Button
            isDisabled={!createPostsPermissions}
            onClick={() => addEditPost.openModal()}
          >
            <span>Create Post</span>
          </Button>
        )}
      </div>
      {initialLoading ? (
        skeleton.list()
      ) : postsList && postsList?.length < 1 && noFilter ? (
        <Card>
          <div className="flex w-full justify-center py-4 text-center">
            <div className="flex w-[25rem] flex-col">
              <span className="font-medium sm:text-lg md:text-xl">
                You do not have any posts yet
              </span>
              <p className="pt-4 text-sm text-pd-gray-550">
                Create your first post using the phone number below
              </p>
              <div className="pt-5">
                <Button
                  isDisabled={!createPostsPermissions}
                  onClick={() => addEditPost.openModal()}
                >
                  Create a post
                </Button>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-5">
          <FeatureToggle
            displayFeatureName="posts"
            featureFlag={FEATURE_FLAGS.Posts}
            permissionKey="featureFlag:update"
          />
          {!pinnedPost && (
            <InfoBanner
              filled
              message="To feature specific posts on the homepage, pin them."
            />
          )}
          <div className="rounded-md border-1 border-pd-gray-200 bg-white shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
            <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-t-md border-x border-t border-pd-gray-200 p-2 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
              <div className="w-fit">
                <FilterableSelect
                  className="w-60"
                  triggerClass="shadow-none bg-[#F2F7FE] text-pd-blue-500 border-none "
                  buttonLabel="Select type"
                  selectionMode="single"
                  showSearchBar={false}
                  placement="bottom"
                  aria-label="Post type filter"
                  data={TypeSelectFilterData}
                  parentSelectedKeys={[typeFilter]}
                  onSelectionChange={(keys: string[]) => {
                    if (keys[0]) {
                      void setTypeFilter(keys[0]);
                    } else {
                      void setTypeFilter("all_type");
                    }
                  }}
                  defaultSelectedKeys={[typeFilter]}
                />
              </div>
              <div className="flex flex-1 items-center gap-2 lg:max-w-fit">
                <SearchBar
                  placeholder="Search post"
                  setActionButton={setShowSearchBar}
                  actionButton={showSearchBar}
                  showActionButton={true}
                  className={"w-full min-w-32 sm:min-w-[17rem]"}
                  value={search}
                  cancelCallback={() => {
                    void setPage(0);
                    void setSearch("");
                  }}
                  handler={setSearch}
                />
                <Tooltip color="foreground" showArrow content="Refresh">
                  <div>
                    <Button
                      onClick={() => {
                        void queryClient.invalidateQueries({
                          queryKey: ["posts"],
                        });
                      }}
                      isLoading={isFetching}
                      isDisabled={isFetching}
                      variant="bordered"
                      color="default"
                      className="min-w-12 gap-0 rounded-md  px-1 text-black"
                      size="md"
                      isIconOnly
                    >
                      <RefreshIcon />
                    </Button>
                  </div>
                </Tooltip>

                <Tooltip
                  color="foreground"
                  showArrow={true}
                  content="Sort by name"
                >
                  <div className={`${showSearchBar ? "hidden sm:flex" : ""}`}>
                    <Button
                      variant="bordered"
                      color="default"
                      size="md"
                      className="min-w-12 gap-0 rounded-md border-1 border-pd-gray-350 px-1 text-black"
                      onClick={() => {
                        void setOrderBy(orderBy === "desc" ? "asc" : "desc");
                      }}
                    >
                      <BiSortAlt2 color="#5C5F62" size={22} />
                    </Button>
                  </div>
                </Tooltip>
              </div>
            </div>
            <Table<DataType, Posts>
              tableDataCy="categories_table"
              fields={tableHead}
              tableData={sortedPosts}
              isDraggable
              isLoading={isPlaceholderData}
              limit={LIMIT}
              customHeaderBg="bg-[#FAFBFB]"
              onDrag={handleDrag}
              keyId="category_id"
              total={total}
              paginationAction={(offset: number) => void setPage(offset)}
              thClass="whitespace-nowrap min-w-[100px]"
              extraAction={(data: Posts) => {
                return (
                  <div className="flex items-center gap-2">
                    {(pinnedPost < 3 || data?.isPinned) && (
                      <PinIcon
                        color={data?.isPinned ? "#0171EA" : "#1C1C1C1A"}
                        className="cursor-pointer"
                        onClick={() => handlePinnedPost(data)}
                      />
                    )}
                  </div>
                );
              }}
              builder={(field, post) => {
                switch (field.name) {
                  case "title":
                    return (
                      <div className="flex min-w-[200px] items-center gap-[10px]">
                        <Image
                          src={post?.media_url}
                          width={40}
                          height={40}
                          alt="Product image"
                          className="object-cover"
                        />
                        <p className="truncate text-sm font-normal text-[#202223]">
                          {post?.title}
                        </p>
                      </div>
                    );

                  case "type":
                    return getTypeName(post?.type);
                  case "created_at":
                    return `${formatDistanceToNow(new Date(post.created_at), {
                      includeSeconds: true,
                    })} ago`;
                  case "expires_at":
                    return (
                      <Chip size="sm" className="bg-[#AEE9D1] text-xs">
                        Enabled
                      </Chip>
                    );
                  case "menu":
                    return (
                      <div className="flex w-full justify-end pr-2">
                        <Dropdown
                          disabledKeys={
                            !updatePostsPermissions ? ["edit", "delete"] : []
                          }
                        >
                          <DropdownItem
                            key={"edit"}
                            data-cy="edit_subscription_plan"
                            onPress={() => {
                              addEditPost.openModal({
                                post,
                                isEdit: true,
                              });
                            }}
                          >
                            Edit
                          </DropdownItem>
                          <DropdownItem
                            key={"delete"}
                            data-cy="delete_subscription_plan"
                            className={`text-[#D72C0D]`}
                            onPress={() => {
                              deletePostController.openModal({
                                post,
                              });
                            }}
                          >
                            Delete
                          </DropdownItem>
                        </Dropdown>
                      </div>
                    );
                  default:
                    return post[field.name];
                }
              }}
            />
          </div>
        </div>
      )}
      {addEditPost?.isOpen && <ManagePostModal controller={addEditPost} />}
      <ConfirmationModal
        title="Delete item post"
        successButtonLoader={deletePost.isPending}
        isOpen={deletePostController.isOpen}
        onOpenChange={deletePostController.onOpenChange}
        onClose={deletePostController.closeModal}
        handleSubmit={() =>
          deletePost.mutate(deletePostController.modalData?.post.post_id, {
            onSuccess: () => {
              deletePostController.closeModal();
            },
          })
        }
      >
        <h1>Are you sure you want to delete this post?</h1>
      </ConfirmationModal>
    </div>
  );
}
