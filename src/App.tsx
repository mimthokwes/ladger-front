import AppRoutes from "./routes";
import PWAInstallPrompt from "./components/PWAInstallPrompt";
import "./App.css";

export default function App() {
  return (
    <>
      <AppRoutes />
      <PWAInstallPrompt />
    </>
  );
}
