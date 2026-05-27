import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "@/components/auth/ProtectedRoute";

import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Community from "./pages/Community";
import Challenges from "./pages/Challenges";
import Store from "./pages/Store";
import Inventory from "./pages/Inventory";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
import AdminBillboards from "./pages/AdminBillboards";
import BanAppeal from "./pages/BanAppeal";
import NotFound from "./pages/NotFound";
import ApplyModerator from "./pages/ApplyModerator";
import LevelMap from "./pages/LevelMap";
import AdminReports from "./pages/AdminReports";
import AdminPartners from "./pages/AdminPartners";
import AdminStoreManagement from "./pages/AdminStoreManagement";
import AdminGamificationManagement from "./pages/AdminGamificationManagement";
import AdminAppeals from "./pages/AdminAppeals";
import Analytics from "./pages/Analytics";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />

      <BrowserRouter>
        <Routes>
<Route
  path="/"
  element={
    <ProtectedRoute userOnly>
      <Index />
    </ProtectedRoute>
  }
/>

          <Route path="/auth" element={<Auth />} />

          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <Onboarding />
              </ProtectedRoute>
            }
          />

          <Route
            path="/community"
            element={
              <ProtectedRoute>
                <Community />
              </ProtectedRoute>
            }
          />

          <Route
            path="/challenges"
            element={
              <ProtectedRoute>
                <Challenges />
              </ProtectedRoute>
            }
          />

          <Route
            path="/store"
            element={
              <ProtectedRoute>
                <Store />
              </ProtectedRoute>
            }
          />

          <Route
            path="/inventory"
            element={
              <ProtectedRoute>
                <Inventory />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route path="/analytics" element={<Analytics />} />


<Route
  path="/admin/gamification"
  element={
    <ProtectedRoute allowedRoles={["super_admin"]}>
      <AdminGamificationManagement />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/reports"
  element={
    <ProtectedRoute allowedRoles={["admin", "super_admin", "moderator"]}>
      <AdminReports />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin"
  element={
    <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
      <Admin />
    </ProtectedRoute>
  }
/>
<Route path="/admin/appeals" element={<AdminAppeals />} />

<Route
  path="/admin/store"
  element={
    <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
      <AdminStoreManagement />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/billboards"
  element={
    <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
      <AdminBillboards />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/gamification"
  element={
    <ProtectedRoute allowedRoles={["super_admin"]}>
      <AdminGamificationManagement />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/partners"
  element={
    <ProtectedRoute allowedRoles={["super_admin"]}>
      <AdminPartners />
    </ProtectedRoute>
  }
/>


          <Route
            path="/admin/billboards"
            element={
              <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
                <AdminBillboards />
              </ProtectedRoute>
            }
          />
<Route
  path="/apply-moderator"
  element={
    <ProtectedRoute userOnly>
      <ApplyModerator />
    </ProtectedRoute>
  }
/>
<Route
  path="/level-map"
  element={
    <ProtectedRoute>
      <LevelMap />
    </ProtectedRoute>
  }
/>
          <Route path="/ban-appeal" element={<BanAppeal />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;