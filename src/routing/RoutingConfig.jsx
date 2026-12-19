import { createBrowserRouter } from 'react-router-dom'
import Layout from '../layout/Layout'
import Posts from '../pages/home/Posts'
import Profile from '../pages/profile/Profile'
import Register from '../pages/register/Register'
import Login from '../pages/login/Login'
import UserGuard from '../guards/UserGuard'
import AuthGuard from '../guards/AuthGuard'
import PostDetails from '../pages/postDetails/PostDetails'

export const routes = createBrowserRouter([
  {path: '', element: <Layout />,children: [
    {index : true , element: <UserGuard><Posts /></UserGuard>},
    {path: 'profile', element: <UserGuard><Profile /></UserGuard>},
    {path: 'details/:id', element: <UserGuard><PostDetails/></UserGuard>},
    {path: 'register', element: <AuthGuard><Register /></AuthGuard>},
    {path: 'login', element: <AuthGuard><Login /></AuthGuard>},
  ]},
])