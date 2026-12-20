import { Avatar, Dropdown, DropdownItem, Modal, ModalHeader, ModalBody, ModalFooter, Button, Textarea, Label, FileInput } from "flowbite-react";
import {
  HiOutlineDotsHorizontal,
  HiOutlineThumbUp,
  HiThumbUp,
  HiOutlineChatAlt,
  HiOutlineShare,
} from "react-icons/hi";
import { CiBookmark, CiEdit, CiTrash } from "react-icons/ci";
import { FaBookmark } from "react-icons/fa";
import { formatDistance, subDays } from "date-fns";
import { Link } from "react-router-dom";
import { useContext, useState } from "react";
import { AuthContext } from "../../context/Context";
import axios from "axios";
import { headersObjData } from "../../helpers/HeadersObj";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { CommentsWrapper } from "../commentsWrapper/CommentsWrapper";

export default function PostCard({ post }) {
  const {
    body,
    commentsCount,
    createdAt,
    likesCount,
    image,
    privacy,
    sharesCount,
    id,
    _id,
  } = post;
  const { name, photo, username } = post.user;
  const { userData, savedPosts, getSavedPosts } = useContext(AuthContext);
  const postId = id || _id;
  const postUserId = post.user?._id || post.user?.id;
  const currentUserId = userData?._id || userData?.id;
  const isOwner = Boolean(postUserId && currentUserId && postUserId === currentUserId);
  const isSaved =
      Boolean(post.bookmarked) ||
      Boolean(
          savedPosts?.some((savedPost) => (savedPost._id || savedPost.id) === postId),
      );
  const isLikedFromServer = Boolean(
      post.isLiked ??
      post.liked ??
      (currentUserId &&
          Array.isArray(post.likes) &&
          post.likes.some((like) =>
              typeof like === "string"
                  ? like === currentUserId
                  : (like?._id || like?.id) === currentUserId,
          )),
  );
  const [likedOverride, setLikedOverride] = useState(null);
  const isLiked = likedOverride ?? isLikedFromServer;
  const queryClient = useQueryClient();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Edit State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editBody, setEditBody] = useState(body || "");
  const [editImage, setEditImage] = useState(null);
  const [editPreview, setEditPreview] = useState(null);

  const resultDate = formatDistance(
      subDays(new Date(createdAt), 0),
      new Date(),
      { addSuffix: true },
  );

  async function displayComments() {
    setIsDrawerOpen(true);
    setIsLoading(true);
    try {
      const { data } = await axios.get(
          `https://route-posts.routemisr.com/posts/${postId}/comments`,
          headersObjData(),
      );
      setComments(data?.data?.comments ?? []);
    } catch (error) {
      console.error("Error fetching comments:", error);
      toast.error(error.response?.data?.message || "Failed to load comments.");
    } finally {
      setIsLoading(false);
    }
  }

  const { mutate: deletePostMutate } = useMutation({
    mutationFn: deletePost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
      queryClient.invalidateQueries({ queryKey: ["savedPosts"] });
      getSavedPosts?.();
      toast.success("Post deleted successfully.");
    },
    onError: (err) => {
      toast.error("Failed to delete post.");
      console.error(err);
    },
  });

  const { mutate: likeMutate, isPending: isLiking } = useMutation({
    mutationFn: async () => {
      return await axios.put(
          `https://route-posts.routemisr.com/posts/${postId}/like`,
          {},
          headersObjData(),
      );
    },
    onMutate: () => {
      const previousLiked = isLiked;
      setLikedOverride(!previousLiked);
      return { previousLiked };
    },
    onSuccess: (response) => {
      const serverLiked =
          response?.data?.data?.liked ??
          response?.data?.liked ??
          response?.data?.data?.isLiked ??
          response?.data?.isLiked;
      if (typeof serverLiked === "boolean") {
        setLikedOverride(serverLiked);
      }
      queryClient.invalidateQueries({ queryKey: ["allPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
      queryClient.invalidateQueries({ queryKey: ["savedPosts"] });
      queryClient.invalidateQueries({ queryKey: ["postDetails", postId] });
      toast.success("Post like toggled.");
    },
    onError: (err, _variables, context) => {
      setLikedOverride(context?.previousLiked ?? null);
      toast.error("Failed to toggle like.");
      console.error(err);
    },
  });

  const { mutate: bookmarkMutate } = useMutation({
    mutationFn: async () => {
      return await axios.put(
          `https://route-posts.routemisr.com/posts/${postId}/bookmark`,
          {},
          headersObjData(),
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
      queryClient.invalidateQueries({ queryKey: ["savedPosts"] });
      queryClient.invalidateQueries({ queryKey: ["postDetails", postId] });
      getSavedPosts?.();
      toast.success(isSaved ? "Post removed from saved." : "Post saved.");
    },
    onError: (err) => {
      toast.error("Failed to update saved post.");
      console.error(err);
    },
  });

  const { mutate: updatePostMutate, isPending: isUpdating } = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      if (editBody.trim()) {
        formData.append("body", editBody.trim());
      }
      if (editImage) {
        formData.append("image", editImage);
      }
      return await axios.put(
          `https://route-posts.routemisr.com/posts/${postId}`,
          formData,
          headersObjData(),
      );
    },
    onSuccess: () => {
      closeEditModal();
      queryClient.invalidateQueries({ queryKey: ["allPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
      queryClient.invalidateQueries({ queryKey: ["savedPosts"] });
      queryClient.invalidateQueries({ queryKey: ["postDetails", postId] });
      toast.success("Post updated successfully!");
    },
    onError: (err) => {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to update post.");
    },
  });

  async function deletePost() {
    return await axios.delete(
        `https://route-posts.routemisr.com/posts/${postId}`,
        headersObjData(),
    );
  }

  function editPost() {
    setEditBody(body || "");
    setEditImage(null);
    setEditPreview(image || null);
    setIsEditModalOpen(true);
  }

  function closeEditModal() {
    if (editPreview && editPreview.startsWith("blob:")) {
      URL.revokeObjectURL(editPreview);
    }
    setIsEditModalOpen(false);
    setEditImage(null);
    setEditPreview(null);
  }

  function handleEditImageChange(e) {
    const file = e.target.files?.[0];
    if (file) {
      if (editPreview && editPreview.startsWith("blob:")) {
        URL.revokeObjectURL(editPreview);
      }
      setEditImage(file);
      setEditPreview(URL.createObjectURL(file));
    }
  }

  function handleUpdatePost(e) {
    e.preventDefault();
    if (!editBody.trim() && !editImage && !image) {
      toast.error("Post cannot be empty.");
      return;
    }
    updatePostMutate();
  }

  function handleLike() {
    if (isLiking) return;
    likeMutate();
  }

  function handleBookmark() {
    bookmarkMutate();
  }

  return (
      <div className="max-w-2xl bg-white rounded-xl shadow-sm border border-gray-100 m-4">
        {/* Header */}
        <div className="flex items-center justify-between p-4">
          <div className="flex gap-3 items-center">
            <Avatar img={photo} rounded />
            <div>
              <p className="font-semibold text-gray-900">{name}</p>
              <p className="text-sm text-gray-500">
                @{username} . {resultDate} . {privacy}
              </p>
            </div>
          </div>

          <Dropdown
              label=""
              dismissOnClick={true}
              renderTrigger={() => (
                  <HiOutlineDotsHorizontal
                      size={22}
                      className="text-gray-500 cursor-pointer hover:text-gray-700"
                  />
              )}
              inline
          >
            <DropdownItem onClick={handleBookmark} className="flex items-center gap-2">
              {isSaved ? <FaBookmark className="text-blue-600" /> : <CiBookmark />}
              {isSaved ? "Unsave post" : "Save post"}
            </DropdownItem>
            {isOwner && (
                <>
                  <DropdownItem onClick={editPost} className="flex items-center gap-2">
                    <CiEdit /> Edit post
                  </DropdownItem>
                  <DropdownItem onClick={deletePostMutate} className="flex items-center gap-2">
                    <CiTrash /> Delete post
                  </DropdownItem>
                </>
            )}
          </Dropdown>
        </div>

        {/* Text */}
        {body && <p className="px-4 pb-3 text-gray-700">{body}</p>}

        {/* Image */}
        {image && <img src={image} alt="post" className="w-full object-cover" />}

        {/* Stats */}
        <div className="flex justify-between text-sm text-gray-500 px-4 py-2 border-t border-t-gray-300">
          <span>👍 {likesCount} likes</span>
          <span>
          {commentsCount} comments · {sharesCount} shares .{" "}
            <Link to={`/details/${id}`} className="text-blue-500 hover:underline">
            View Details
          </Link>
        </span>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-3 border-t border-t-gray-300 text-gray-600">
          <button
              type="button"
              onClick={handleLike}
              aria-pressed={isLiked}
              style={isLiked ? { color: "#2563eb" } : undefined}
              className={`flex items-center justify-center gap-2 py-2 hover:bg-gray-100 transition cursor-pointer ${
                  isLiked ? "!text-blue-600 font-semibold" : "text-gray-600"
              }`}
          >
            {isLiked ? (
                <HiThumbUp size={20} className="text-blue-600 fill-blue-600" />
            ) : (
                <HiOutlineThumbUp size={20} />
            )}
            Like
          </button>

          <button onClick={displayComments} className="flex items-center justify-center gap-2 py-2 hover:bg-gray-100 transition cursor-pointer">
            <HiOutlineChatAlt size={20} />
            Comment
          </button>

          <button className="flex items-center justify-center gap-2 py-2 hover:bg-gray-100 transition cursor-pointer">
            <HiOutlineShare size={20} />
            Share
          </button>
        </div>

        {/* Edit Post Modal */}
        <Modal show={isEditModalOpen} onClose={closeEditModal}>
          <ModalHeader>Edit Post</ModalHeader>
          <form onSubmit={handleUpdatePost}>
            <ModalBody>
              <div className="space-y-4">
                <div>
                  <Label htmlFor={`edit-body-${postId}`} className="mb-2 block">
                    Post Body
                  </Label>
                  <Textarea
                      id={`edit-body-${postId}`}
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      placeholder="Update your post..."
                      rows={4}
                  />
                </div>
                <div>
                  <Label htmlFor={`edit-image-${postId}`} className="mb-2 block">
                    Change Image (Optional)
                  </Label>
                  <FileInput
                      id={`edit-image-${postId}`}
                      accept="image/*"
                      onChange={handleEditImageChange}
                  />
                </div>
                {editPreview && (
                    <div className="overflow-hidden rounded-lg border border-gray-200">
                      <img
                          src={editPreview}
                          alt="Post preview"
                          className="max-h-64 w-full object-cover"
                      />
                    </div>
                )}
              </div>
            </ModalBody>
            <ModalFooter>
              <Button type="submit" disabled={isUpdating}>
                {isUpdating ? "Updating..." : "Save Changes"}
              </Button>
              <Button type="button" color="gray" onClick={closeEditModal} disabled={isUpdating}>
                Cancel
              </Button>
            </ModalFooter>
          </form>
        </Modal>

        <CommentsWrapper
            isOpen={isDrawerOpen}
            setIsOpen={setIsDrawerOpen}
            comments={comments}
            loading={isLoading}
            postId={postId}
            refreshComments={displayComments}
        />
      </div>
  );
}