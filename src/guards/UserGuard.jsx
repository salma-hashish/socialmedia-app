import React from 'react'
import { Navigate } from 'react-router-dom'

export default function UserGuard({children}) {
  if(localStorage.getItem('token') == null){
    return <Navigate to='/login' />
  } else {
    return children
  }
}
