import "./App.css";
import cow from "./images/cow.png";

export default function App() {
  return (
    <div className="wrapper">
      <div className="phone">

        <p className="tiny">
          Protect your cattle with AI-powered early detection
        </p>

        <h1 className="title">LSDGuard</h1>

        <p className="subtitle">Early Detection & Outbreak Alert</p>

        {/* Real cow image */}
        <img src={cow} className="cow-img" />


        <button className="start">
          Get Started →
        </button>

      </div>
    </div>
  );
}
