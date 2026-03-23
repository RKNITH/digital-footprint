import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import Target from "./pages/Target";
import Admin from "./pages/Admin";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/target" element={<Target />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Target />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
