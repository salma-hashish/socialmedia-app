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
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { headersObjData } from "../../helpers/HeadersObj";
import { AuthContext } from "../../context/Context";
import toast from "react-hot-toast";

export function ChangePasswordModal({ show, onClose }) {
  const { setToken } = useContext(AuthContext);
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  function handleClose() {
    setPassword("");
    setNewPassword("");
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
              <TextInput
                id="current-password"
                type="password"
                placeholder="Enter current password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="new-password" className="mb-2 block">
                New Password
              </Label>
              <TextInput
                id="new-password"
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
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
