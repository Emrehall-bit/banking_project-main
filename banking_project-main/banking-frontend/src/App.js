// src/App.js - TEMA VE YÖNLENDİRME MERKEZİ (UYARILAR TAMAMEN TEMİZLENDİ)

import { useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import api from "./api";
import "./App.css";
import AdminPanel from "./components/AdminPanel";
import Cards from "./components/Cards";
import CurrencyExchange from "./components/CurrencyExchange";
import Dashboard from "./components/Dashboard";
import LoanCalculator from "./components/LoanCalculator";
import Login from "./components/Login";
import Market from "./components/Market";
import OpenAccount from "./components/OpenAccount";
import Profile from "./components/Profile";
import ScheduledTransfers from "./components/ScheduledTransfers";
import Transfer from "./components/Transfer";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Merkezi profil state'i
  const [profileData, setProfileData] = useState({});

  const navigate = useNavigate();
  const location = useLocation();

  // --- YARDIMCI FONKSİYON: PROFİLİ DB'DEN ÇEK ---
  const fetchProfileData = async () => {
    const token = localStorage.getItem("token");
    const defaultUsername = localStorage.getItem("username");
    const defaultRole = localStorage.getItem("role");

    const fallbackData = {
      FullName: "",
      Email: "",
      PhoneNumber: "",
      Address: "",
      Username: defaultUsername || "Bilinmiyor",
      Role: defaultRole || "Müşteri",
    };

    if (!token) {
      setProfileData(fallbackData);
      return;
    }

    try {
      const response = await api.get("/Banking/profile");
      const apiData = response.data;

      // Buradan gelen veriler apiData içinde kullanıldığı için destructing yapısı kaldırıldı.
      // Önceki uyarılar (username assigned but never used) giderildi.

      setProfileData({
        ...apiData,
        Username: apiData.Username || defaultUsername || "Bilinmiyor",
        Role: apiData.Role || defaultRole || "Müşteri",
        FullName: apiData.FullName || "",
      });
    } catch (err) {
      console.error("Profil verisi çekilemedi (API hatası):", err);
      setProfileData(fallbackData);
    }
  };

  // --- YARDIMCI FONKSİYON: PROFİLİ GÜNCELLE ---
  const updateProfileData = (newFields) => {
    setProfileData((prev) => ({
      ...prev,
      ...newFields,
    }));
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (token) {
      setIsAuthenticated(true);
      if (role) setUserRole(role);
      fetchProfileData(); // Girişte DB'den profil verisini çek
    } else {
      setIsAuthenticated(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, refreshKey]);

  // Login.js'ten gelen tetikleyici ile çalışır
  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    const role = localStorage.getItem("role");
    setUserRole(role);

    setRefreshKey((prev) => prev + 1);
    navigate("/dashboard");
  };

  const handleLogout = () => {
    localStorage.clear();
    setIsAuthenticated(false);
    setUserRole("");
    setProfileData({});
    setRefreshKey((prev) => prev + 1);
    navigate("/");
  };

  const handleAccountOpened = () => {
    setRefreshKey((prev) => prev + 1);
    navigate("/dashboard");
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const profileText = profileData.Username || profileData.FullName || userRole;

  return (
    <div>
      {/* --- Üst Menü (Header) - CSS'teki .header stilini kullanır --- */}
      <div className="header">
        <div style={{ display: "flex", gap: "25px", alignItems: "center" }}>
          <h3 style={{ margin: 0 }}>Grup 1 Bank</h3>

          {/* Tüm butonlarda inline style kaldırıldı, CSS'e taşındı. */}
          <button
            onClick={() => navigate("/dashboard")}
            className={location.pathname === "/dashboard" ? "active-nav" : ""}
          >
            💳 Ana Sayfa
          </button>

          <button
            onClick={() => navigate("/market")}
            className={location.pathname === "/market" ? "active-nav" : ""}
          >
            📈 Piyasa
          </button>

          <button
            onClick={() => navigate("/profile")}
            className={location.pathname === "/profile" ? "active-nav" : ""}
          >
            👤 Profilim ({profileText})
          </button>

          {userRole === "Customer" && (
            <>
              <button
                onClick={() => navigate("/cards")}
                className={location.pathname === "/cards" ? "active-nav" : ""}
              >
                💳 Kartlarım
              </button>

              <button
                onClick={() => navigate("/transfer")}
                className={
                  location.pathname === "/transfer" ? "active-nav" : ""
                }
              >
                💸 Transfer
              </button>

              <button
                onClick={() => navigate("/scheduled-transfers")}
                className={
                  location.pathname === "/scheduled-transfers"
                    ? "active-nav"
                    : ""
                }
              >
                🔄 Düzenli Transfer
              </button>

              <button
                onClick={() => navigate("/exchange")}
                className={
                  location.pathname === "/exchange" ? "active-nav" : ""
                }
              >
                💱 Döviz Al/Sat
              </button>

              <button
                onClick={() => navigate("/loans")}
                className={location.pathname === "/loans" ? "active-nav" : ""}
              >
                💰 Kredi
              </button>

              {/* Yeni Hesap Aç butonu için özel sınıf */}
              <button
                onClick={() => navigate("/open-account")}
                className="nav-accent-btn"
              >
                ➕ Hesap Aç
              </button>
            </>
          )}

          {userRole === "Admin" && (
            <button
              onClick={() => navigate("/admin")}
              className={`nav-admin-btn ${
                location.pathname === "/admin" ? "active-admin-nav" : ""
              }`}
            >
              🛡️ Admin Paneli
            </button>
          )}
        </div>

        <button onClick={handleLogout} className="logout-btn">
          Çıkış Yap
        </button>
      </div>

      {/* --- SAYFA YÖNLENDİRMELERİ (ROUTES) --- */}
      <div className="dashboard-container">
        <Routes>
          <Route
            path="/profile"
            element={
              <Profile
                profileData={profileData}
                onProfileUpdate={updateProfileData}
              />
            }
          />

          <Route path="/dashboard" element={<Dashboard key={refreshKey} />} />
          <Route path="/market" element={<Market />} />

          {userRole === "Customer" && (
            <>
              <Route path="/cards" element={<Cards />} />
              <Route path="/transfer" element={<Transfer key={refreshKey} />} />
              <Route
                path="/scheduled-transfers"
                element={<ScheduledTransfers key={refreshKey} />}
              />
              <Route path="/exchange" element={<CurrencyExchange />} />
              <Route path="/loans" element={<LoanCalculator />} />
              <Route
                path="/open-account"
                element={<OpenAccount onAccountOpened={handleAccountOpened} />}
              />
            </>
          )}

          {userRole === "Admin" && (
            <Route path="/admin" element={<AdminPanel />} />
          )}

          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
