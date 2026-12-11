import { Navigate, Outlet } from "react-router";

const GuestRoute = ()=>{
    const token = localStorage.getItem("coursehub_token") || sessionStorage.getItem("coursehub_token");

    const user = localStorage.getItem("coursehub_user") || sessionStorage.getItem("coursehub_user");


    if(token && user){
        return <Navigate to="/" replace />;
    }

    // Otherwise, allow access to login/register pages
    return <Outlet />;
};
export default GuestRoute;