import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { CreatePostType, Posts } from "@/types/Posts";
import { getErrorMessage, getFromLocalStorage } from "@/utils";
type UpdatePayload = {
  post_id: string;
};
type BulkPostType = {
  post_id: string;
  ui_order?: number;
  isFeatured?: boolean;
};
type PartialPostUpdate = UpdatePayload & Partial<CreatePostType>;
const createPost = async (payload: CreatePostType) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: { post: Posts } } = await serverApi.post(
    `/stores/${String(storeId)}/posts`,
    {
      ...payload,
    },
  );
  return data.post;
};
const deletePost = async (post_id: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  await serverApi.delete(`/stores/${String(storeId)}/posts/${post_id}`);
  return post_id;
};
const updatePost = async (payload: PartialPostUpdate) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { post_id, ...payloadData } = payload;
  const { data }: { data: { post: Posts } } = await serverApi.put(
    `/stores/${String(storeId)}/posts/${String(post_id)}`,
    {
      ...payloadData,
    },
  );
  return data;
};

const updateBulkPost = async (payload: UpdatePayload[]) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: { posts: Posts[] } } = await serverApi.put(
    `/stores/${String(storeId)}/posts/bulk`,
    payload,
  );
  return data.posts;
};
export const useCreatePost = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (payload: CreatePostType) => {
      return createPost(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["posts"],
      });
      toast.success("Post successfully created");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
export const useUpdatePost = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (payload: PartialPostUpdate) => {
      return updatePost(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["posts"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
export const useDeletePost = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (post_id: string) => {
      return deletePost(post_id);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["posts"],
      });
      toast.success("Post successfully deleted");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useUpdateBulkPosts = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (payload: BulkPostType[]) => {
      return updateBulkPost(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["categories"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["products"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
