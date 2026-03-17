import "./App.css";
import cow from "./images/cow.png";

import {
  BrowserRouter as Router,
  Routes,
  Route,
  useNavigate,
} from "react-router-dom";

import { useEffect, useState } from "react";

import Login from "./login/Login";
import Signup from "./login/Signup";
import Home from "./pages/Home";
import AddCow from "./pages/AddCow";
import ViewAllCows from "./pages/ViewAllCows";
import UploadScan from "./pages/UploadScan";
import CowsPage from "./pages/CowsPage";
import CowDetails from "./pages/CowDetails";
import DiseaseInfo from "./pages/DiseaseInfo";
import EditProfile from "./pages/EditProfile";
import ScanResult from "./pages/ScanResult";

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="wrapper">
      <div className="phone">
        <p className="tiny">
          Protect your cattle with AI-powered early detection
        </p>

        <h1 className="title">LSDGuard</h1>

        <p className="subtitle">
          Early Detection & Outbreak Alert
        </p>

        <img src={cow} className="cow-img" alt="cow"/>

        <button className="start" onClick={() => navigate("/login")}>
          Get Started →
        </button>
      </div>
    </div>
  );
}

export default function App() {

  const [theme, setTheme] = useState(
    localStorage.getItem("theme") || "light"
  );

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

 return (
  <Router>
    <div className="app-theme">
      <Routes>

        <Route path="/" element={<Landing />} />

        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route path="/home" element={<Home setTheme={setTheme} />} />

        <Route path="/view-cows" element={<ViewAllCows />} />
        <Route path="/add-cow" element={<AddCow />} />
        
        <Route path="/scan/:cowId" element={<UploadScan />} />
        <Route path="/scan-result/:cowId" element={<ScanResult />} />

        <Route path="/cows" element={<CowsPage />} />
        
        <Route path="/cow/:id" element={<CowDetails />} />

        <Route path="/disease-info" element={<DiseaseInfo />} />

        <Route path="/edit-profile" element={<EditProfile />} />

      </Routes>
    </div>
  </Router>
);
}
