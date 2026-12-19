import React from 'react'
import NavApp from '../components/navbar/NavApp'
import { Outlet } from 'react-router-dom'

export default function Layout() {
  return <>
  <NavApp />
  <Outlet />
  </>
}
