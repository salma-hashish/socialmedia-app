import { useContext } from "react";
import { AuthContext } from "../../context/Context";
import PostCard from "../../components/postCard/PostCard";
import usePosts from "../../customHooks/usePosts";
import PostCardLoadingSkeleton from "../../components/loading/PostCrdSkeleton";

export default function ProfilePosts() {
  const { userData } = useContext(AuthContext);
  const { _id } = userData || {};
  const { data, isLoading, isFetched } = usePosts(
    ["userPosts"],
    Boolean(_id ? true : false),
    `users/${_id}/posts`,
  );

  return (
    <>
      {isLoading ||
        (Boolean(_id ? false : true) && <PostCardLoadingSkeleton />)}
      {isFetched &&
        data?.data?.posts &&
        (data.data.posts.length > 0 ? (
          data.data.posts.map((post) => <PostCard key={post._id} post={post} />)
        ) : (
          <div className="p-4 bg-gray-50 text-gray-600 rounded-lg text-center">
            <p>You have not posted yet.</p>
          </div>
        ))}
    </>
  );
}
