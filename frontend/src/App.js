import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";

import Home from "@/pages/Home";
import TenderFeed from "@/pages/TenderFeed";
import TenderDetail from "@/pages/TenderDetail";
import SourceCoverage from "@/pages/SourceCoverage";
import Methodology from "@/pages/Methodology";
import AlertsInterest from "@/pages/AlertsInterest";

import AdminLayout from "@/components/AdminLayout";
import AdminOverview from "@/pages/admin/AdminOverview";
import SourceRegistry from "@/pages/admin/SourceRegistry";
import ScraperRuns from "@/pages/admin/ScraperRuns";
import ReviewQueue from "@/pages/admin/ReviewQueue";
import Documents from "@/pages/admin/Documents";
import Duplicates from "@/pages/admin/Duplicates";
import ParserDebugger from "@/pages/admin/ParserDebugger";
import AlertsInterestAdmin from "@/pages/admin/AlertsInterestAdmin";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Toaster position="top-right" richColors closeButton />
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/tenders" element={<TenderFeed />} />
          <Route path="/tenders/:id" element={<TenderDetail />} />
          <Route path="/sources" element={<SourceCoverage />} />
          <Route path="/methodology" element={<Methodology />} />
          <Route path="/alerts-interest" element={<AlertsInterest />} />

          {/* Admin */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="sources" element={<SourceRegistry />} />
            <Route path="scraper-runs" element={<ScraperRuns />} />
            <Route path="review-queue" element={<ReviewQueue />} />
            <Route path="documents" element={<Documents />} />
            <Route path="duplicates" element={<Duplicates />} />
            <Route path="parser-debugger" element={<ParserDebugger />} />
            <Route path="alerts-interest" element={<AlertsInterestAdmin />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
