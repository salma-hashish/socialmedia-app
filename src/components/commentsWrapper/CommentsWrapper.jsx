import { Drawer, Avatar, Spinner } from "flowbite-react";
import { HiOutlinePhotograph, HiX } from "react-icons/hi";
import { IoSend } from "react-icons/io5";
import { useState, useContext, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDistance } from "date-fns";
import axios from "axios";
import { headersObjData } from "../../helpers/HeadersObj";
import { AuthContext } from "../../context/Context";
import toast from "react-hot-toast";

export function CommentsWrapper({
  isOpen,
  setIsOpen,
  comments = [],
  loading,
  postId,
  refreshComments,
}) {
  const { userData } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const commentInputRef = useRef(null);
  const fileInputRef = useRef(null);

  function invalidatePostQueries() {
    queryClient.invalidateQueries({ queryKey: ["allPosts"] });
    queryClient.invalidateQueries({ queryKey: ["userPosts"] });
    queryClient.invalidateQueries({ queryKey: ["savedPosts"] });
    if (postId) {
      queryClient.invalidateQueries({ queryKey: ["postDetails", postId] });
    }
  }

  function clearImage() {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setImage(null);
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  function handleCloseDrawer() {
    setContent("");
    clearImage();
    setIsOpen(false);
  }

  const { mutate: createComment, isPending: isPosting } = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      if (content.trim()) {
        fd.append("content", content.trim());
      }
      if (image) {
        fd.append("image", image);
      }

      const { data } = await axios.post(
        `https://route-posts.routemisr.com/posts/${postId}/comments`,
        fd,
        headersObjData(),
      );
      return data;
    },
    onSuccess: () => {
      setContent("");
      clearImage();
      toast.success("Comment added!");
      invalidatePostQueries();
      refreshComments?.();
    },
    onError: (err) => {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to add comment.");
    },
  });

  const { mutate: likeComment } = useMutation({
    mutationFn: async (id) => {
      return await axios.put(
        `https://route-posts.routemisr.com/comments/${id}/like`,
        {},
        headersObjData(),
      );
    },
    onSuccess: () => {
      toast.success("Comment like toggled.");
      refreshComments?.();
    },
    onError: (err) => {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to like comment.");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!postId || (!content.trim() && !image)) return;
    createComment();
  };

  const handleReply = (userName) => {
    setContent(`@${userName} `);
    commentInputRef.current?.focus();
  };

  return (
    <Drawer
      open={isOpen}
      onClose={handleCloseDrawer}
      position="bottom"
      onClick={handleCloseDrawer}
      className="h-[80vh] overflow-hidden bg-transparent p-0 dark:bg-transparent"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="mx-auto flex h-full w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gray-200 p-4">
          <h3 className="font-bold text-gray-900">
            Comments ({comments?.length || 0})
          </h3>
          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Close comments"
            className="cursor-pointer rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
          >
            <HiX size={20} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {loading ? (
            <div className="flex justify-center py-10">
              <Spinner />
            </div>
          ) : comments?.length > 0 ? (
            comments.map((comment) => {
              const commentId = comment._id || comment.id;
              const creator = comment.commentCreator || {};
              const creatorName = creator.name || "Unknown user";
              const timeAgo = comment.createdAt
                ? formatDistance(new Date(comment.createdAt), new Date(), {
                    addSuffix: true,
                  })
                : "just now";
              const likesCount =
                comment.likesCount ?? comment.likes?.length ?? 0;

              return (
                <div key={commentId} className="flex gap-3">
                  <Avatar img={creator.photo} rounded size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="rounded-2xl bg-gray-100 p-3">
                      <p className="text-sm font-bold text-gray-900">
                        {creatorName}
                      </p>
                      {comment.content && (
                        <p className="break-words text-sm text-gray-700">
                          {comment.content}
                        </p>
                      )}
                      {comment.image && (
                        <img
                          src={comment.image}
                          alt="Comment attachment"
                          className="mt-2 max-h-60 rounded-xl object-cover"
                        />
                      )}
                    </div>
                    <div className="ml-2 mt-1 flex items-center gap-4 text-xs font-semibold text-gray-500">
                      <span className="text-gray-400">{timeAgo}</span>
                      <button
                        type="button"
                        onClick={() => likeComment(commentId)}
                        className="cursor-pointer transition hover:text-blue-500 hover:underline"
                      >
                        Like{likesCount > 0 ? ` (${likesCount})` : ""}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReply(creatorName)}
                        className="cursor-pointer transition hover:text-blue-500 hover:underline"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-12 text-center text-sm text-gray-500">
              No comments yet. Be the first to comment!
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 bg-white p-4">
          <form onSubmit={handleSubmit} className="flex items-start gap-3">
            <Avatar img={userData?.photo} rounded size="sm" />
            <div className="flex flex-1 flex-col rounded-2xl border border-gray-200 bg-gray-50 p-2">
              <textarea
                ref={commentInputRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                placeholder={`Comment as ${userData?.name || "user"}...`}
                className="w-full resize-none border-none bg-transparent text-sm text-gray-800 outline-none focus:ring-0"
                rows={2}
              />

              {preview && (
                <div className="relative mx-2 mb-2 w-fit">
                  <img
                    src={preview}
                    alt="Selected comment attachment"
                    className="max-h-32 rounded-lg border border-gray-200 object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearImage}
                    aria-label="Remove image"
                    className="absolute right-1 top-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/60 text-xs text-white hover:bg-black/80"
                  >
                    ✕
                  </button>
                </div>
              )}

              <div className="mt-1 flex items-center justify-between px-2">
                <div className="flex items-center gap-3 text-gray-500">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Attach image"
                    title="Attach image"
                    className="cursor-pointer transition hover:text-blue-500"
                  >
                    <HiOutlinePhotograph size={20} />
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={isPosting || (!content.trim() && !image)}
                  aria-label="Send comment"
                  className="cursor-pointer rounded-full bg-blue-500 p-2 text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isPosting ? <Spinner size="sm" /> : <IoSend size={18} />}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </Drawer>
  );
}