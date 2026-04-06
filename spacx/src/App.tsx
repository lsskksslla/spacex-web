import React, { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import LoginPage from "@/pages/LoginPage";
import Layout from "@/components/Layout";
import KeyGeneratorPage from "@/pages/KeyGeneratorPage";
import ResetKeyPage from "@/pages/ResetKeyPage";
import KeysPage from "@/pages/KeysPage";
import ActivityPage from "@/pages/ActivityPage";
import UsersPage from "@/pages/UsersPage";
import ProfilePage from "@/pages/ProfilePage";

const queryClient = new QueryClient();

function AppContent() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState("generator");

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/40 text-sm tracking-wider">Loading SPACEX...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (page) {
      case "generator": return <KeyGeneratorPage />;
      case "reset": return <ResetKeyPage />;
      case "keys": return <KeysPage />;
      case "activity": return <ActivityPage />;
      case "users":
        if (user.role === "leader") return <UsersPage />;
        return <KeyGeneratorPage />;
      case "profile": return <ProfilePage />;
      default: return <KeyGeneratorPage />;
    }
  };

  return (
    <Layout page={page} setPage={setPage}>
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </QueryClientProvider>
  );
}
