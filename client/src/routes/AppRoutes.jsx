import { Route, Routes } from "react-router-dom";
import BoardPage from "../pages/BoardPage";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import WorkspacePage from "../pages/WorkspacePage";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/boards/:boardId" element={<BoardPage />} />
      <Route path="/workspace" element={<WorkspacePage />} />
    </Routes>
  );
}

export default AppRoutes;
