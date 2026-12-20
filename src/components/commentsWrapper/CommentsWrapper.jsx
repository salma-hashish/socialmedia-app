import { Drawer, Avatar, Spinner } from "flowbite-react";
import { HiOutlinePhotograph, HiX } from "react-icons/hi";
import { IoSend } from "react-icons/io5";
import { useState, useContext, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDistance } from "date-fns";
import axios from "axios";
import { headersObjData } from "../../helpers/HeadersObj";
import { AuthContext } from "../../context/Context";
import toast from "react-hot-toast";

const API = "https://route-posts.routemisr.com";

// If the API returns 404 for either of these, open the Network tab, check the
// real path in the API docs, and change it here only.
const likeCommentUrl = (postId, commentId) =>
    `${API}/posts/${postId}/comments/${commentId}/like`;
const deleteCommentUrl = (postId, commentId) =>
    `${API}/posts/${postId}/comments/${commentId}`;

// Reads the "liked by me" flag and the like count from whatever shape the API returns.
function getServerLikeState(comment, currentUserId) {
  const likesArray = Array.isArray(comment.likes) ? comment.likes : null;

  const liked = Boolean(
      comment.isLiked ??
      comment.liked ??
      (currentUserId &&
          likesArray?.some((like) =>
              typeof like === "string"
                  ? like === currentUserId
                  : (like?._id || like?.id) === currentUserId,
          )),
  );

  const count = comment.likesCount ?? likesArray?.length ?? 0;
  return { liked, count };
}

export function CommentsWrapper({
                                  isOpen,
                                  setIsOpen,
                                  comments = [],
                                  loading,
                                  postId,
                                  refreshComments,
                                }) {
  const { userData } = useContext(AuthContext);
  const currentUserId = userData?._id || userData?.id;
  const queryClient = useQueryClient();
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const commentInputRef = useRef(null);
  const fileInputRef = useRef(null);

  // { [commentId]: { liked, count } } -> optimistic like state shown instantly
  const [likeOverrides, setLikeOverrides] = useState({});
  const likingIds = useRef(new Set()); // blocks double-clicks while a like is in flight

  // Delete state
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [hiddenIds, setHiddenIds] = useState([]); // deleted comments removed from the UI instantly

  // Fresh data from the server is the source of truth, so drop stale overrides.
  useEffect(() => {
    setLikeOverrides((prev) => (Object.keys(prev).length ? {} : prev));
  }, [comments]);

  const visibleComments = comments.filter(
      (c) => !hiddenIds.includes(c._id || c.id),
  );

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
    setConfirmDeleteId(null);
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
          `${API}/posts/${postId}/comments`,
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

  // ---------- Like comment (optimistic) ----------
  const { mutate: likeComment } = useMutation({
    mutationFn: async ({ commentId }) => {
      return await axios.put(
          likeCommentUrl(postId, commentId),
          {},
          headersObjData(),
      );
    },
    onMutate: ({ commentId, nextLiked, nextCount }) => {
      likingIds.current.add(commentId);
      // remember the previous override so we can roll back exactly
      let previous;
      setLikeOverrides((prev) => {
        previous = prev[commentId];
        return {
          ...prev,
          [commentId]: { liked: nextLiked, count: nextCount },
        };
      });
      return { previous };
    },
    onSuccess: (response, { commentId, nextLiked }) => {
      const body = response?.data;
      const serverLiked =
          body?.data?.liked ??
          body?.data?.isLiked ??
          body?.liked ??
          body?.isLiked;
      // If the API reports a final state that differs from our guess, trust the API.
      if (typeof serverLiked === "boolean" && serverLiked !== nextLiked) {
        setLikeOverrides((prev) => {
          const current = prev[commentId];
          if (!current) return prev;
          return {
            ...prev,
            [commentId]: {
              liked: serverLiked,
              count: Math.max(0, current.count + (serverLiked ? 1 : -1)),
            },
          };
        });
      }
    },
    onError: (err, { commentId }, context) => {
      setLikeOverrides((prev) => {
        const next = { ...prev };
        if (context?.previous) next[commentId] = context.previous;
        else delete next[commentId];
        return next;
      });
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to like comment.");
    },
    onSettled: (_data, _err, { commentId }) => {
      likingIds.current.delete(commentId);
    },
  });

  function handleLike(comment) {
    const commentId = comment._id || comment.id;
    if (likingIds.current.has(commentId)) return;

    const override = likeOverrides[commentId];
    const { liked, count } = override ?? getServerLikeState(comment, currentUserId);

    likeComment({
      commentId,
      nextLiked: !liked,
      nextCount: Math.max(0, count + (liked ? -1 : 1)),
    });
  }

  // ---------- Delete comment ----------
  const { mutate: deleteComment } = useMutation({
    mutationFn: async (commentId) => {
      return await axios.delete(
          deleteCommentUrl(postId, commentId),
          headersObjData(),
      );
    },
    onMutate: (commentId) => {
      setDeletingId(commentId);
      setConfirmDeleteId(null);
    },
    onSuccess: (_res, commentId) => {
      setHiddenIds((prev) => [...prev, commentId]);
      toast.success("Comment deleted.");
      invalidatePostQueries(); // refreshes the comments count on the post card
    },
    onError: (err) => {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to delete comment.");
    },
    onSettled: () => {
      setDeletingId(null);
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
              Comments ({visibleComments.length})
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
            ) : visibleComments.length > 0 ? (
                visibleComments.map((comment) => {
                  const commentId = comment._id || comment.id;
                  const creator = comment.commentCreator || {};
                  const creatorId = creator._id || creator.id;
                  const creatorName = creator.name || "Unknown user";
                  const isOwner = Boolean(
                      currentUserId && creatorId && creatorId === currentUserId,
                  );
                  const timeAgo = comment.createdAt
                      ? formatDistance(new Date(comment.createdAt), new Date(), {
                        addSuffix: true,
                      })
                      : "just now";

                  const { liked, count: likesCount } =
                  likeOverrides[commentId] ??
                  getServerLikeState(comment, currentUserId);

                  const isConfirming = confirmDeleteId === commentId;
                  const isDeleting = deletingId === commentId;

                  return (
                      <div
                          key={commentId}
                          className={`flex gap-3 transition ${isDeleting ? "opacity-50" : ""}`}
                      >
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
                                onClick={() => handleLike(comment)}
                                aria-pressed={liked}
                                disabled={isDeleting}
                                className={`cursor-pointer transition hover:underline ${
                                    liked
                                        ? "text-blue-600"
                                        : "hover:text-blue-500"
                                }`}
                            >
                              {liked ? "Liked" : "Like"}
                              {likesCount > 0 ? ` (${likesCount})` : ""}
                            </button>
                            <button
                                type="button"
                                onClick={() => handleReply(creatorName)}
                                disabled={isDeleting}
                                className="cursor-pointer transition hover:text-blue-500 hover:underline"
                            >
                              Reply
                            </button>

                            {isOwner &&
                                (isConfirming ? (
                                    <span className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => deleteComment(commentId)}
                                className="cursor-pointer text-red-600 hover:underline"
                            >
                              Confirm delete
                            </button>
                            <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="cursor-pointer hover:underline"
                            >
                              Cancel
                            </button>
                          </span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(commentId)}
                                        disabled={isDeleting}
                                        className="cursor-pointer transition hover:text-red-500 hover:underline"
                                    >
                                      {isDeleting ? "Deleting..." : "Delete"}
                                    </button>
                                ))}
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
