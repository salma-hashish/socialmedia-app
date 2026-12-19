import React from "react";
import usePosts from "../../customHooks/usePosts";
import { useParams } from "react-router-dom";
import PostCardLoadingSkeleton from "../../components/loading/PostCrdSkeleton";
import PostCard from "../../components/postCard/PostCard";
import { FaArrowLeftLong } from "react-icons/fa6";

export default function PostDetails() {
  const { id } = useParams();
  const { data, isLoading, isFetched } = usePosts(
    ["postDetails", id],
    Boolean(id ? true : false),
    `posts/${id}`,
  );
  return (
    <>
      <div className="min-h-screen bg-gray-100 flex justify-center items-start pt-10">
        <button onClick={() => window.history.back()} className="bg-blue-500 flex items-center text-sm fw-bold text-white px-4 py-2 rounded-full hover:bg-blue-600 transition">
          <FaArrowLeftLong className="me-2"/>
          Go Back
        </button>
        <div className="w-full max-w-2xl mt-2 py-4">
        {isLoading && <PostCardLoadingSkeleton />}
        {isFetched && <PostCard post={data?.data?.post} />}
      </div>
      </div>
    </>
  );
}
