import React from "react";
import {
  Avatar,
  Dropdown,
  DropdownDivider,
  DropdownHeader,
  DropdownItem,
  Navbar,
  NavbarBrand,
  NavbarCollapse,
  NavbarLink,
  NavbarToggle,
} from "flowbite-react";
import { FaRegUser, FaHouseUser, FaSignInAlt, FaUserPlus } from "react-icons/fa";
import { useContext } from "react";
import { AuthContext } from "../../context/Context";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

export default function NavApp() {
  const { token , setToken , userData} = useContext(AuthContext);
  const { name, email, photo } = userData || {};
  const navigate = useNavigate();
  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null);
    navigate("/login");
  }
  return (
    <>
      <Navbar
        fluid
        className="dark:bg-gray-800 bg-gray-800"
        theme={{
          root: {
            inner: {
              base: "relative mx-auto flex flex-wrap items-center justify-between",
            },
          },
        }}
      >
        <NavbarBrand>
          <img
            src="https://route-posts.routemisr.com/demo/route.png"
            className="mr-3 h-6 sm:h-9 rounded-full"
            alt="Flowbite Logo"
          />
          <span className="self-center whitespace-nowrap text-xl font-bold text-white">
            Route Posts
          </span>
        </NavbarBrand>
        <div className="flex md:order-2">
          <Dropdown
            arrowIcon={false}
            inline
             label={
              <Avatar
                alt="User settings"
                img={
                  token && photo
                    ? photo
                    : "https://flowbite.com/docs/images/people/profile-picture-5.jpg"
                }
                rounded
              />}
          >
            {token ? (
              <>
                <DropdownHeader>
                  <span className="block text-sm">{ name }</span>
                  <span className="block truncate text-sm font-medium">
                    { email }
                  </span>
                </DropdownHeader>
                <DropdownItem href={"/"}>Home</DropdownItem>
                <DropdownItem href={"/profile"}>Profile</DropdownItem>
                <DropdownItem onClick={handleLogout} href={"/login"}>Logout</DropdownItem>
              </>
            ) : (
              <>
                <DropdownItem href={"/register"}>Register</DropdownItem>
                <DropdownDivider />
                <DropdownItem href={"/login"}>Login</DropdownItem>
              </>
            )}
          </Dropdown>
          <NavbarToggle />
        </div>
        <NavbarCollapse className="md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2">
          {token ? (
            <>
              {" "}
              <NavbarLink className="flex items-center gap-2 text-white dark:text-white font-bold hover:text-gray-300 md:hover:text-gray-300 md:dark:hover:text-gray-300" as={Link} to="/">
                <FaHouseUser size={16} />
                Home
              </NavbarLink>
              <NavbarLink className="flex items-center gap-2 text-white dark:text-white font-bold hover:text-gray-300 md:hover:text-gray-300 md:dark:hover:text-gray-300" as={Link} to="/profile">
                <FaRegUser size={16} />
                Profile
              </NavbarLink>
            </>
          ) : (
            <>
              <NavbarLink className="flex items-center gap-2 text-white dark:text-white font-bold hover:text-gray-300 md:hover:text-gray-300 md:dark:hover:text-gray-300" as={Link} to="/register">
                <FaUserPlus size={16} />
                Register
              </NavbarLink>
              <NavbarLink className="flex items-center gap-2 text-white dark:text-white font-bold hover:text-gray-300 md:hover:text-gray-300 md:dark:hover:text-gray-300" as={Link} to="/login">
                <FaSignInAlt size={16} />
                Login
              </NavbarLink>
            </>
          )}
        </NavbarCollapse>
      </Navbar>
    </>
  );
}
