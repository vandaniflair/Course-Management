import {
  Routes,
  Route,
} from "react-router";

import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";

import GuestRoute from "./components/GuestRoute";
import AdminRoute from "./components/AdminRoute";

// import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CoursesList from "./pages/Courses";
import CourseDetails from "./pages/CourseDetails";

import AdminDashboard from "./pages/admin/Dashboard";
import Courses from "./pages/admin/Courses";
import Videos from "./pages/admin/Videos";
import Students from "./pages/admin/Students";
import StudentDetails from "./pages/admin/StudentDetails";
import Enrollments from "./pages/admin/Enrollments";

import HomePage from "./pages/HomePage";


import './App.css';
import NotfoundPage from "./pages/notfoundPage";

function App() {
  return (

      <Routes>

        {/* Student website layout */}
        <Route element={<PublicLayout />}>

          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<CoursesList />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:courseId" element={<CourseDetails />} />
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

        </Route>
        <Route path="*" element={<NotfoundPage />} />
        {/* Separate admin panel */}
        <Route element={<AdminRoute />}>

          <Route path="/admin" element={<AdminLayout />}>

            <Route index element={<AdminDashboard />} />

            <Route path="courses" element={<Courses />} />

            <Route path="videos" element={<Videos />} />

            <Route path="students" element={<Students />} />
            <Route path="/admin/students/:id" element={<StudentDetails />} />

            <Route path="enrollments" element={<Enrollments />} />

          </Route>

        </Route>

      </Routes>
  );
}

export default App;