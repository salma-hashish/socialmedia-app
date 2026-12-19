import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Label,
  FileInput,
  Spinner,
} from "flowbite-react";
import { useContext, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { headersObjData } from "../../helpers/HeadersObj";
import { AuthContext } from "../../context/Context";
import toast from "react-hot-toast";

function withCacheBuster(url) {
  if (!url || url.startsWith("blob:") || url.startsWith("data:")) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}t=${Date.now()}`;
}

export function ProfileSettingsModal({ show, onClose }) {
  const { userData, setUserData, getloggedInUser } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  function clearSelectedPhoto(revoke = true) {
    if (revoke && preview) {
      URL.revokeObjectURL(preview);
    }
    setPhoto(null);
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleClose() {
    clearSelectedPhoto();
    onClose();
  }

  function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }

  const { mutate: uploadPhoto, isPending: isUploadingPhoto } = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append("photo", photo);
      return await axios.put(
        "https://route-posts.routemisr.com/users/upload-photo",
        formData,
        headersObjData(),
      );
    },
    onSuccess: async (response) => {
      const resData = response?.data;
      const uploadedPhoto =
        resData?.data?.photo ||
        resData?.data?.user?.photo ||
        resData?.photo ||
        resData?.user?.photo;

      let usedLocalPreview = false;

      if (uploadedPhoto) {
        setUserData?.((prev) =>
          prev ? { ...prev, photo: withCacheBuster(uploadedPhoto) } : prev,
        );
      }

      const freshUser = await getloggedInUser?.();
      const finalPhoto = freshUser?.photo || uploadedPhoto;

      if (finalPhoto) {
        setUserData?.((prev) => {
          const base = freshUser || prev;
          return base ? { ...base, photo: withCacheBuster(finalPhoto) } : base;
        });
      } else if (preview) {
        usedLocalPreview = true;
        setUserData?.((prev) => (prev ? { ...prev, photo: preview } : prev));
      }

      queryClient.invalidateQueries({ queryKey: ["allPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
      queryClient.invalidateQueries({ queryKey: ["savedPosts"] });
      toast.success("Profile photo updated!");
      clearSelectedPhoto(!usedLocalPreview);
      onClose();
    },
    onError: (err) => {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to upload photo.");
    },
  });

  return (
    <Modal show={show} onClose={handleClose} size="md">
      <ModalHeader>Update Profile Picture</ModalHeader>
      <ModalBody>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <img
              src={preview || userData?.photo}
              alt={userData?.name || "Profile preview"}
              className="h-20 w-20 rounded-full border border-gray-200 object-cover"
            />
            <div className="flex-1">
              <Label htmlFor="profile-photo" className="mb-2 block">
                Choose new photo
              </Label>
              <FileInput
                ref={fileInputRef}
                id="profile-photo"
                onChange={handlePhotoChange}
                accept="image/*"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={() => uploadPhoto()}
              disabled={!photo || isUploadingPhoto}
              size="sm"
            >
              {isUploadingPhoto ? <Spinner size="sm" className="mr-2" /> : null}
              {isUploadingPhoto ? "Uploading..." : "Upload New Photo"}
            </Button>
            {photo && !isUploadingPhoto && (
              <Button
                type="button"
                color="gray"
                size="sm"
                onClick={() => clearSelectedPhoto()}
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button type="button" color="gray" onClick={handleClose}>
          Close
        </Button>
      </ModalFooter>
    </Modal>
  );
}
