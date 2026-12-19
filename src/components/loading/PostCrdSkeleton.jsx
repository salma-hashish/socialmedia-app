import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export default function PostCardLoadingSkeleton() {
  return (
    <div className="max-w-xl bg-white rounded-xl shadow-sm border border-gray-300 m-4">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex gap-3 items-center">
          {/* Avatar */}
          <Skeleton circle width={40} height={40} />

          <div className="space-y-2">
            {/* Name */}
            <Skeleton width={120} height={12} />
            {/* Username + date */}
            <Skeleton width={180} height={10} />
          </div>
        </div>

        {/* Dots */}
        <Skeleton width={20} height={20} />
      </div>

      {/* Text */}
      <div className="px-4 pb-3 space-y-2">
        <Skeleton count={2} />
      </div>

      {/* Image */}
      <Skeleton height={250} />

      {/* Stats */}
      <div className="flex justify-between px-4 py-2 border-t border-t-gray-300">
        <Skeleton width={100} height={10} />
        <Skeleton width={140} height={10} />
      </div>

      {/* Actions */}
      <div className="grid grid-cols-3 border-t border-t-gray-300">
        <div className="flex justify-center py-2">
          <Skeleton width={60} height={20} />
        </div>
        <div className="flex justify-center py-2">
          <Skeleton width={80} height={20} />
        </div>
        <div className="flex justify-center py-2">
          <Skeleton width={60} height={20} />
        </div>
      </div>
    </div>
  );
}