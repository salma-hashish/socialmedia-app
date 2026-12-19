import { useState } from "react";
import { HiOutlineDocumentText, HiOutlineBookmark } from "react-icons/hi";
import ProfilePosts from "./ProfilePosts";
import SavedPosts from "./SavedPosts";

export default function ProfileTabs() {
  const [activeTab, setActiveTab] = useState("posts");

  return (
    <div className="bg-gray-100 m-4 p-4 rounded-2xl shadow-sm">
      {/* Tabs Container */}
      <div className="flex bg-gray-200 rounded-xl p-1">
        {/* My Posts */}
        <button
          onClick={() => setActiveTab("posts")}
          className={`flex items-center justify-center gap-2 w-1/2 py-3 rounded-xl transition-all
            ${
              activeTab === "posts"
                ? "bg-white shadow text-blue-600 font-semibold"
                : "text-gray-500"
            }`}
        >
          <HiOutlineDocumentText size={20} />
          My Posts
        </button>

        {/* Saved */}
        <button
          onClick={() => setActiveTab("saved")}
          className={`flex items-center justify-center gap-2 w-1/2 py-3 rounded-xl transition-all
            ${
              activeTab === "saved"
                ? "bg-white shadow text-blue-600 font-semibold"
                : "text-gray-500"
            }`}
        >
          <HiOutlineBookmark size={20} />
          Saved
        </button>
      </div>

      {/* Content */}
      <div className="min-h-screen bg-gray-100 flex justify-center items-start pt-10">
        <div className="w-full max-w-2xl mx-auto px-4">
        {activeTab === "posts" ? (
          <ProfilePosts />
        ) : (
          <SavedPosts />
        )}
      </div>
      </div>
    </div>
  );
}
