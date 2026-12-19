import React, { useEffect } from "react";
import { useState} from "react";
import axios from "axios";
import { headersObjData } from "../helpers/HeadersObj";
import { AuthContext } from "./Context";

export default function AuthContextProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [userData, setUserData] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);

  async function getloggedInUser() {
    if (!token) return null;
    try {
      const { data } = await axios.get(
        "https://route-posts.routemisr.com/users/profile-data",
        headersObjData(),
      );
      const user = data?.data?.user ?? null;
      setUserData(user);
      return user;
    } catch (err) {
      console.error("Failed to fetch user data:", err);
      if (err.response?.status === 401) {
        setToken(null);
        localStorage.removeItem("token");
      }
      return null;
    }
  }

  async function getUserPosts() {
    const userId = userData?._id || userData?.id;
    if (!token || !userId) return;
    try {
      const { data } = await axios.get(
        `https://route-posts.routemisr.com/users/${userId}/posts`,
        headersObjData(),
      );
      setUserPosts(data?.data?.posts ?? []);
    } catch (err) {
      console.error("Failed to fetch user posts:", err);
    }
  }

  async function getSavedPosts() {
    if (!token) return;
    try {
      const { data } = await axios.get(
        "https://route-posts.routemisr.com/users/bookmarks",
        headersObjData(),
      );
      setSavedPosts(data?.data?.bookmarks ?? data?.data?.posts ?? []);
    } catch (err) {
      console.error("Failed to fetch saved posts:", err);
    }
  }

  useEffect(() => {
    if (token) {
      getloggedInUser();
    } else {
      setUserData(null);
      setUserPosts([]);
      setSavedPosts([]);
    }
  }, [token]);

  useEffect(() => {
    const userId = userData?._id || userData?.id;
    if (userId) {
      getUserPosts();
      getSavedPosts();
    }
  }, [userData]);


  return (
    <AuthContext.Provider value={{token,setToken,userData,setUserData,userPosts , setUserPosts,savedPosts, setSavedPosts, getSavedPosts, getloggedInUser}}>
      {children}
    </AuthContext.Provider>
  );
}
