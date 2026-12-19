import React from 'react'
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { headersObjData } from "../helpers/HeadersObj";

export default function usePosts(queryKey , isEnabled , endPoint) {
  const { data, isLoading, isFetched } = useQuery({
      queryKey: [...queryKey],
      queryFn: getPosts,
      enabled: isEnabled,
      retry: 3,
      retryDelay: 1000,
    });
    async function getPosts() {
        try{
          const { data } = await axios.get(
              `https://route-posts.routemisr.com/${endPoint}`,
              headersObjData(),
            );
          return(data);
        }
        catch(err){
          console.error(err);
          throw err;
        }
    }
    return { data, isLoading, isFetched };
}
