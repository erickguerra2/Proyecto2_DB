import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Feed from "./pages/Feed";
import Explore from "./pages/Explore";
import Groups from "./pages/Groups";
import UserProfile from "./pages/UserProfile";
import Queries from "./pages/Queries";
import CsvUpload from "./pages/CsvUpload";
import DataScience from "./pages/DataScience";
import AdminPanel from "./pages/AdminPanel";
import Dashboard from "./pages/Dashboard";
import Nodes from "./pages/Nodes";
import Relationships from "./pages/Relationships";

export default function App() {
  return (
    <div className="min-h-screen flex bg-white">
      <Sidebar />
      <main className="ml-64 flex-1 min-h-screen pt-4">
        <Routes>
          <Route path="/"                   element={<Feed />} />
          <Route path="/dashboard"           element={<Dashboard />} />
          <Route path="/explore"            element={<Explore />} />
          <Route path="/groups"             element={<Groups />} />
          <Route path="/profile/:username"  element={<UserProfile />} />
          <Route path="/nodes"              element={<Nodes />} />
          <Route path="/relationships"      element={<Relationships />} />
          <Route path="/queries"            element={<Queries />} />
          <Route path="/csv"                element={<CsvUpload />} />
          <Route path="/datasci"            element={<DataScience />} />
          <Route path="/admin"              element={<AdminPanel />} />
        </Routes>
      </main>
    </div>
  );
}
