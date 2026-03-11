import "./App.css";
import cow from "./images/cow.png";

import {
  BrowserRouter as Router,
  Routes,
  Route,
  useNavigate,
} from "react-router-dom";
import Login from "./login/Login";
import Signup from "./login/Signup";
import Home from "./pages/Home";
import AddCow from "./pages/AddCow";
import ViewAllCows from "./pages/ViewAllCows";
import UploadScan from "./pages/UploadScan";
import CowsPage from "./pages/CowsPage";
import CowDetails from "./pages/CowDetails";

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="wrapper">
      <div className="phone">
        <p className="tiny">
          Protect your cattle with AI-powered early detection
        </p>

        <h1 className="title">LSDGuard</h1>

        <p className="subtitle" color="#2c4928">
          Early Detection & Outbreak Alert
        </p>

        <img src={cow} className="cow-img" />

        <button className="start" onClick={() => navigate("/login")}>
          Get Started →
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />

        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/home" element={<Home />} />
        <Route path="/view-cows" element={<ViewAllCows />} />
        <Route path="/add-cow" element={<AddCow />} />
        
        <Route path="/scan/:cowId" element={<UploadScan />} />
        <Route path="/cows" element={<CowsPage />} />
        
        <Route path="/cow/:id" element={<CowDetails />} />
      </Routes>
    </Router>
  );
}
