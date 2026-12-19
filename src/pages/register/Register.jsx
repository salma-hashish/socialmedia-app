import React from "react";
import { Card, TextInput, Select, Button } from "flowbite-react";
import { HiUser, HiAtSymbol, HiCalendar, HiKey } from "react-icons/hi";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { registerationSchema } from "../../auth/RegisterationSchema";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const RegisterNavigate = useNavigate();
  const { register, handleSubmit, formState } = useForm({
    mode: "onsubmit",
    reValidateMode: "onChange",
    resolver: zodResolver(registerationSchema),
    defaultValues: {
      name: "",
      username: "",
      email: "",
      dateOfBirth: "",
      gender: "",
      password: "",
      rePassword: "",
    },
  });

  async function sendData(values) {
    console.log(values);
    try {
      const { data } = await axios.post(
        "https://route-posts.routemisr.com/users/signup",
        values,
      );
      console.log(data);
      console.log(data.message);
      if (data.message === "account created") {
        Swal.fire({
          icon: "success",
          title: "Account created successfully",
          showConfirmButton: false,
          timer: 1500,
        });
        RegisterNavigate("/login");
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
      <Card className="w-2xl p-6 m-4 rounded-3xl shadow-xl dark:bg-white dark:border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800">
          Create a new account
        </h2>
        <p className="text-gray-500">It is quick and easy.</p>

        <form onSubmit={handleSubmit(sendData)} className="flex flex-col gap-4">
          <TextInput
            type="text"
            placeholder="Full name"
            icon={HiUser}
            {...register("name")}
            className="[&_input]:bg-gray-100 [&_input]:rounded-xl [&_input]:text-gray-600 [&_input]:placeholder-gray-400"
          />
          {formState.errors.name && (
            <p className="text-red-500 text-sm mt-1">
              {formState.errors.name.message}
            </p>
          )}

          <TextInput
            type="text"
            placeholder="Username (optional)"
            icon={HiAtSymbol}
            {...register("username")}
            className="[&_input]:bg-gray-100 [&_input]:rounded-xl [&_input]:text-gray-600 [&_input]:placeholder-gray-400"
          />

          <TextInput
            type="email"
            placeholder="Email address"
            icon={HiAtSymbol}
            {...register("email")}
            className="[&_input]:bg-gray-100 [&_input]:rounded-xl [&_input]:text-gray-600 [&_input]:placeholder-gray-400"
          />
          {formState.errors.email && (
            <p className="text-red-500 text-sm mt-1">
              {formState.errors.email.message}
            </p>
          )}

          <Select
            {...register("gender")}
            placeholder="Select gender"
            className="[&_select]:bg-gray-100 [&_select]:rounded-xl [&_select]:text-gray-600"
          >
            <option value="" disabled>
              Select gender
            </option>
            <option>female</option>
            <option>male</option>
          </Select>
          {formState.errors.gender && (
            <p className="text-red-500 text-sm mt-1">
              {formState.errors.gender.message}
            </p>
          )}

          <TextInput
            type="date"
            icon={HiCalendar}
            {...register("dateOfBirth")}
            className="[&_input]:bg-gray-100 [&_input]:rounded-xl [&_input]:text-gray-600"
          />
          {formState.errors.dateOfBirth && (
            <p className="text-red-500 text-sm mt-1">
              {formState.errors.dateOfBirth.message}
            </p>
          )}

          <TextInput
            type="password"
            placeholder="Password"
            icon={HiKey}
            {...register("password")}
            className="[&_input]:bg-gray-100 [&_input]:rounded-xl [&_input]:text-gray-600 [&_input]:placeholder-gray-400"
          />
          {formState.errors.password && (
            <p className="text-red-500 text-sm mt-1">
              {formState.errors.password.message}
            </p>
          )}

          <TextInput
            type="password"
            placeholder="Confirm password"
            icon={HiKey}
            {...register("rePassword")}
            className="[&_input]:bg-gray-100 [&_input]:rounded-xl [&_input]:text-gray-600 [&_input]:placeholder-gray-400"
          />
          {formState.errors.rePassword && (
            <p className="text-red-500 text-sm mt-1">
              {formState.errors.rePassword.message}
            </p>
          )}

          <Button
            type="submit"
            className="mt-3 bg-blue-900 hover:bg-blue-800 rounded-xl"
          >
            Create New Account
          </Button>
        </form>
      </Card>
    </div>
  );
}
