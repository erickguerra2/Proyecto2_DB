import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Nodes from "./pages/Nodes";
import Relationships from "./pages/Relationships";
import Queries from "./pages/Queries";
import CsvUpload from "./pages/CsvUpload";
import DataScience from "./pages/DataScience";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        <Routes>
          <Route path="/"              element={<Dashboard />} />
          <Route path="/nodes"         element={<Nodes />} />
          <Route path="/relationships" element={<Relationships />} />
          <Route path="/queries"       element={<Queries />} />
          <Route path="/csv"           element={<CsvUpload />} />
          <Route path="/datasci"       element={<DataScience />} />
        </Routes>
      </main>
    </div>
  );
}
