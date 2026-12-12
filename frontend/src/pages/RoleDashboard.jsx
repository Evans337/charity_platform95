import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Dashboard from "./Dashboard";
import DonorDashboard from "./DonorDashboard";
import CharityDashboard from "./CharityDashboard";

export default function RoleDashboard() {
  const { user } = useAuth();

  if (user?.role === "admin") return <Navigate to="/admin" replace />;
  if (user?.role === "charity") return <CharityDashboard />;
  if (user?.role === "donor") return <DonorDashboard />;
  return <Dashboard />;
}