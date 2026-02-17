import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import CreatePoll from "./pages/CreatePoll";
import PollPage   from "./pages/PollPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"          element={<CreatePoll />} />
        <Route path="/poll/:id"  element={<PollPage />} />
        <Route path="*"          element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}