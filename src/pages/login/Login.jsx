import React, { useContext, useState } from "react";
import { Card, TextInput, Button } from "flowbite-react";
import { HiUser, HiKey, HiEye } from "react-icons/hi";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { loginSchema } from "../../auth/LoginSchema";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/Context";

export default function Login() {
  const LoginNavigate = useNavigate();
  const { setToken } = useContext(AuthContext);
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState } = useForm({
    mode: "onsubmit",
    reValidateMode: "onChange",
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function sendData(values) {
    console.log(values);
    try {
      const { data } = await axios.post(
        "https://route-posts.routemisr.com/users/signin",
        values,
      );
      console.log(data);
      console.log(data.message);
      if (data.message === "signed in successfully") {
        Swal.fire({
          icon: "success",
          title: "Logged in successfully",
          showConfirmButton: false,
          timer: 1500,
        });
        localStorage.setItem("token", data.data.token);
        setToken(data.data.token);
        LoginNavigate("/");
      }
    } catch (err) {
      console.dir(err.response.data.errors);
      Swal.fire({
        icon: "error",
        title: err.response.data.errors,
        showConfirmButton: false,
        timer: 1500,
      });
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-300">
      <Card className="w-xl p-6 rounded-3xl shadow-xl dark:bg-white dark:border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800">
          Log in to Route Posts
        </h2>
        <p className="text-gray-500">
          Log in and continue your social journey.
        </p>

        <form onSubmit={handleSubmit(sendData)} className="flex flex-col gap-4">
          <TextInput
            type="email"
            placeholder="Email or username"
            icon={HiUser}
            {...register("email")}
            className="[&_input]:bg-gray-100 [&_input]:rounded-xl [&_input]:text-gray-600 [&_input]:placeholder-gray-400"
          />
          {formState.errors.email && (
            <p className="text-red-500 text-sm mt-1">
              {formState.errors.email.message}
            </p>
          )}

          <div className="relative">
            <TextInput
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              icon={HiKey}
              {...register("password")}
              className="[&_input]:bg-gray-100 [&_input]:rounded-xl [&_input]:text-gray-600 [&_input]:placeholder-gray-400 [&_input]:pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 cursor-pointer"
            >
              <HiEye className="h-5 w-5" />
            </button>
          </div>
          {formState.errors.password && (
            <p className="text-red-500 text-sm mt-1">
              {formState.errors.password.message}
            </p>
          )}

          <Button
            type="submit"
            className="mt-3 bg-blue-900 hover:bg-blue-800 rounded-xl"
          >
            Log in
          </Button>
        </form>
      </Card>
    </div>
  );
}
