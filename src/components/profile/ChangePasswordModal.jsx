import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Label,
  TextInput,
  Spinner,
} from "flowbite-react";
import { useContext, useState } from "react";
import { HiEye } from "react-icons/hi";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { headersObjData } from "../../helpers/HeadersObj";
import { AuthContext } from "../../context/Context";
import toast from "react-hot-toast";

export function ChangePasswordModal({ show, onClose }) {
  const { setToken } = useContext(AuthContext);
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  function handleClose() {
    setPassword("");
    setNewPassword("");
    setShowPassword(false);
    setShowNewPassword(false);
    onClose();
  }

  const { mutate: changePassword, isPending: isChangingPassword } = useMutation({
    mutationFn: async () => {
      return await axios.patch(
        "https://route-posts.routemisr.com/users/change-password",
        { password, newPassword },
        headersObjData(),
      );
    },
    onSuccess: (response) => {
      const newToken = response?.data?.data?.token || response?.data?.token;
      if (newToken) {
        localStorage.setItem("token", newToken);
        setToken?.(newToken);
      }
      toast.success("Password changed successfully!");
      handleClose();
    },
    onError: (err) => {
      console.error(err);
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        (typeof err.response?.data?.errors === "string"
          ? err.response.data.errors
          : null) ||
        "Failed to change password.";
      toast.error(message);
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    if (!password || !newPassword) return;
    changePassword();
  }

  return (
    <Modal show={show} onClose={handleClose} size="md">
      <ModalHeader>Change Password</ModalHeader>
      <form onSubmit={handleSubmit}>
        <ModalBody>
          <div className="space-y-4">
            <div>
              <Label htmlFor="current-password" className="mb-2 block">
                Current Password
              </Label>
              <div className="relative">
                <TextInput
                  id="current-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter current password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="[&_input]:pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 cursor-pointer"
                >
                  <HiEye className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div>
              <Label htmlFor="new-password" className="mb-2 block">
                New Password
              </Label>
              <div className="relative">
                <TextInput
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="[&_input]:pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={
                    showNewPassword ? "Hide password" : "Show password"
                  }
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 cursor-pointer"
                >
                  <HiEye className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button
            type="submit"
            disabled={!password || !newPassword || isChangingPassword}
            color="blue"
          >
            {isChangingPassword ? <Spinner size="sm" className="mr-2" /> : null}
            {isChangingPassword ? "Updating..." : "Update Password"}
          </Button>
          <Button
            type="button"
            color="gray"
            onClick={handleClose}
            disabled={isChangingPassword}
          >
            Cancel
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}
