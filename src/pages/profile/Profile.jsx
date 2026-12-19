import React, { useContext, useState } from "react";
import { FaCamera, FaKey } from "react-icons/fa";
import { AuthContext } from "../../context/Context";
import ProfileTabs from "./ProfileTabs";
import CreatePost from "../../components/createPost/CreatePost";
import { ProfileSettingsModal } from "../../components/profile/ProfileSettingsModal";
import { ChangePasswordModal } from "../../components/profile/ChangePasswordModal";
import usePosts from "../../customHooks/usePosts";

export default function Profile() {
  const { token, userData, userPosts } = useContext(AuthContext);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const { data: savedData, isFetched: isSavedFetched } = usePosts(
    ["savedPosts"],
    Boolean(token),
    "users/bookmarks",
  );
  const {
    name,
    username,
    email,
    photo,
    bookmarksCount,
  } = userData || {};
  const userId = userData?._id || userData?.id;
  const { data: userPostsData, isFetched: isUserPostsFetched } = usePosts(
    ["userPosts"],
    Boolean(userId),
    `users/${userId}/posts`,
  );
  const myPostsCount = isUserPostsFetched
    ? (userPostsData?.data?.posts?.length ?? 0)
    : userPosts.length;
  const savedPostsList =
    savedData?.data?.bookmarks ?? savedData?.data?.posts ?? [];
  const savedPostsCount = isSavedFetched
    ? savedPostsList.length
    : (bookmarksCount ?? 0);

  return (
    <>
      <section className="overflow-hidden rounded-2xl m-4 border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,.06)] sm:rounded-[28px]">
        {/* Cover */}
        <div className="group relative h-44 sm:h-52 lg:h-60 bg-linear-to-r from-slate-900 via-slate-700 to-blue-400">
          <div className="absolute inset-0 bg-black/20"></div>
        </div>

        {/* Content */}
        <div className="relative -mt-12 px-3 pb-5 sm:-mt-16 sm:px-8 sm:pb-6">
          <div className="rounded-3xl border border-white/60 bg-white/95 p-6 backdrop-blur-xl">
            {/* Top */}
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              {/* Avatar + name */}
              <div className="flex items-end gap-4">
                <div className="relative">
                  <img
                    key={photo}
                    src={photo}
                    alt={name}
                    className="h-28 w-28 rounded-full border-4 border-white object-cover shadow-md ring-2 ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setIsSettingsOpen(true)}
                    aria-label="Change profile picture"
                    title="Change profile picture"
                    className="absolute bottom-1 right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-blue-600 text-white shadow-md transition hover:bg-blue-700"
                  >
                    <FaCamera size={14} />
                  </button>
                </div>

                <div>
                  <h2 className="text-3xl font-black text-slate-900">{name}</h2>
                  <p className="text-slate-500 font-semibold">
                    @{username || name}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                      Route Posts member
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsPasswordModalOpen(true)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                    >
                      <FaKey size={11} />
                      Change Password
                    </button>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid w-full grid-cols-2 gap-2 lg:w-96">
                <Stat label="Posts" value={myPostsCount} />
                <Stat label="Bookmarks" value={savedPostsCount} />
              </div>
            </div>

            {/* Bottom */}
            <div className="mt-5 grid gap-4 lg:grid-cols-[1.3fr_.7fr]">
              {/* About */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-sm font-bold text-slate-800">About</h3>

                <div className="mt-3 space-y-2 text-sm text-slate-600">
                  <p className="flex items-center gap-2">{email}</p>

                  <p className="flex items-center gap-2">
                    Active on Route Posts
                  </p>
                </div>
              </div>

              {/* Posts */}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <SmallStat label="My Posts" value={myPostsCount} />
                <SmallStat label="Saved Posts" value={savedPostsCount} />
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <CreatePost />
      <ProfileTabs />
      <ProfileSettingsModal
        show={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
      <ChangePasswordModal
        show={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 text-center">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-3xl font-black text-slate-900">{value}</p>
    </div>
  );
}

function SmallStat({ label, value }) {
  return (
    <div className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3">
      <p className="text-xs font-bold uppercase tracking-wide text-blue-900">
        {label}
      </p>
      <p className="mt-1 text-2xl font-black text-slate-900">{value}</p>
    </div>
  );
}
