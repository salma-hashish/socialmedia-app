import { useContext } from "react";
import { AuthContext } from "../../context/Context";
import PostCard from "../../components/postCard/PostCard";
import usePosts from "../../customHooks/usePosts";
import PostCardLoadingSkeleton from "../../components/loading/PostCrdSkeleton";

export default function SavedPosts() {
  const { token } = useContext(AuthContext);
  const { data, isLoading, isFetched } = usePosts(
    ["savedPosts"],
    Boolean(token),
    "users/bookmarks",
  );

  const savedPosts = data?.data?.bookmarks ?? data?.data?.posts ?? [];

  return (
    <>
      {isLoading && <PostCardLoadingSkeleton />}
      {isFetched &&
        (savedPosts.length > 0 ? (
          savedPosts.map((post) => (
            <PostCard key={post._id || post.id} post={post} />
          ))
        ) : (
          <div className="p-4 bg-gray-50 text-gray-600 rounded-lg text-center">
            <p>You have no saved posts yet.</p>
          </div>
        ))}
    </>
  );
}
