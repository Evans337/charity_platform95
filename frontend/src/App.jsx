import AnimatedDashboard from "./pages/AnimatedDashboard";
import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CampaignDetail from "./pages/CampaignDetail";
import CreateCampaign from "./pages/CreateCampaign";
import EditCampaign from "./pages/EditCampaign";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import DonationSuccess from "./pages/DonationSuccess";
import NotFound from "./pages/NotFound";
import Campaigns from "./pages/Campaigns";
import RoleDashboard from "./pages/RoleDashboard";
import Footer from "./components/Footer";
import About from "./pages/About";
import Contact from "./pages/Contact";
export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/about" element={<About />} />
<Route path="/contact" element={<Contact />} />
        <Route path="/register" element={<Register />} />
        <Route path="/campaigns/:id" element={<CampaignDetail />} />
<Route path="/campaigns" element={<Campaigns />} />
        <Route
          path="/campaigns/new"
          element={
            <ProtectedRoute roles={["charity"]}>
              <CreateCampaign />
            </ProtectedRoute>
          }
        />
        <Route
          path="/campaigns/:id/edit"
          element={
            <ProtectedRoute roles={["charity", "admin"]}>
              <EditCampaign />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <RoleDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/donation/success"
          element={
            <ProtectedRoute>
              <DonationSuccess />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
        <Route path="/overview" element={<AnimatedDashboard />} />
      </Routes>
             
      <Footer />
  </>
  
  );
}