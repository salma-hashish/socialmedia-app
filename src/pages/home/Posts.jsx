import { useContext } from "react";
import CreatePostCard from "../../components/createPost/CreatePost";
import PostCardLoadingSkeleton from "../../components/loading/PostCrdSkeleton";
import PostCard from "../../components/postCard/PostCard";
import usePosts from "../../customHooks/usePosts";
import { AuthContext } from "../../context/Context";

export default function Posts() {
  const { token } = useContext(AuthContext);
  const { data, isLoading, isFetched } = usePosts(
    ["allPosts"],
    Boolean(token),
    "posts",
  );

  return (
    <>
      <div className="min-h-screen bg-gray-100 flex justify-center items-start pt-10">
        <div className="w-full max-w-2xl px-4">
          <CreatePostCard />
          {isLoading && <PostCardLoadingSkeleton />}
          {isFetched &&
            data?.data?.posts?.map((post) => (
              <PostCard key={post._id || post.id} post={post} />
            ))}
        </div>
      </div>
    </>
  );
}
