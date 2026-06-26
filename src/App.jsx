import { Routes, Route } from "react-router-dom";
import { NotFoundPage } from "./components/NotFoundPage";

export default function App() {
  return (
    <Routes>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
