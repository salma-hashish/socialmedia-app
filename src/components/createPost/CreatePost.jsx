import { AuthContext } from "../../context/Context";
import { useContext, useState } from "react";
import { Avatar, Dropdown, DropdownItem } from "flowbite-react";
import { FiSend } from "react-icons/fi";
import { useForm } from "react-hook-form";
import axios from "axios";
import { headersObjData } from "../../helpers/HeadersObj";
import toast from "react-hot-toast";
import { IoEarthOutline } from "react-icons/io5";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FaImage } from "react-icons/fa";

export default function CreatePost() {
  const { userData } = useContext(AuthContext);
  const { name, photo } = userData || {};
  const { handleSubmit, register, reset, setValue, formState: { errors } } = useForm({
    defaultValues: {
      body: "",
      image: null,
    },
  });
  const [preview, setPreview] = useState(null);

  const queryClient = useQueryClient();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
      setValue("image", file); // Manually set the value for react-hook-form
    }
  };

  async function addPost(values) {
    const formData = new FormData();
    formData.append("body", values.body);
    if (values.image) {
      formData.append("image", values.image);
    }
    const response = await axios.post(
      "https://route-posts.routemisr.com/posts",
      formData,
      headersObjData(),
    );
    return response.data;
  }

  const { mutate, isLoading } = useMutation({
    mutationFn: addPost,
    onSuccess: () => {
      queryClient.invalidateQueries(["allPosts"]);
      queryClient.invalidateQueries(["userPosts"]);
      queryClient.invalidateQueries(["savedPosts"]);
      toast.success("Post created successfully!");

      reset(); // reset form after successful post creation
      setPreview(null); // reset image preview
    },
    onError: (err) => {
      const errorMsg = err.response?.data?.message || "Failed to create post. Please try again.";
      toast.error(errorMsg);
      console.dir(err.response?.data);
    },
  });

  const clearImage = () => {
    setPreview(null);
    setValue("image", null);
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mx-4">
      <div className="flex items-center justify-between p-4">
        <div className="flex gap-3 items-center">
          <Avatar img={photo} rounded />
          <div>
            <p className="font-semibold text-gray-900">{name}</p>
            <div className="rounded-full px-4 py-1 bg-gray-200 text-xs text-gray-800 font-medium">
              <div className="flex gap-1 items-center">
                <IoEarthOutline /> <span>public</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit(mutate)} className="mt-4">
        <textarea
          {...register("body", { 
            required: "Post content is required",
            minLength: { value: 3, message: "Post must be at least 3 characters" }
          })}
          placeholder="What's on your mind?"
          className={`w-full border rounded-lg p-3 resize-none focus:outline-none focus:ring-2 ${
            errors.body ? "border-red-500 focus:ring-red-400" : "border-gray-200 focus:ring-blue-400"
          }`}
          rows={4}
        />
        {errors.body && (
          <p className="text-red-500 text-xs mt-1 ml-1">{errors.body.message}</p>
        )}

        {preview && (
          <div className="relative mt-3">
            <img src={preview} alt="preview" className="w-full rounded-lg" />
            <button
              type="button"
              onClick={clearImage}
              className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded hover:bg-opacity-70 transition"
            >
              ✕
            </button>
          </div>
        )}

        <div className="flex justify-between mt-3">
          <input
            type="file"
            id="image"
            className="hidden"
            accept="image/*"
            onChange={handleImageChange}
          />
          <label
            className="text-2xl ps-4 pt-3 text-green-400 cursor-pointer hover:text-green-500 transition"
            htmlFor="image"
          >
            <FaImage />
          </label>
          <button
            type="submit"
            disabled={isLoading}
            className="bg-blue-500 text-white flex items-center gap-2 px-6 py-2 rounded-lg hover:bg-blue-600 transition disabled:opacity-50 font-medium"
          >
            {isLoading ? "Posting..." : "Post"}
            <FiSend />
          </button>
        </div>
      </form>
    </div>
  );
}
