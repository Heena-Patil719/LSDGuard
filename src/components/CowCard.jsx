import { Link } from "react-router-dom";

export default function CowCard({ cow }) {

  return (

    <div
      style={{
        border: "1px solid #ccc",
        padding: "15px",
        marginBottom: "10px",
        borderRadius: "8px"
      }}
    >

      {cow.photo && (
        <img
          src={`http://localhost:5000/uploads/${cow.photo}`}
          width="150"
        />
      )}

      <h3>{cow.cowName}</h3>

      <p>Gender: {cow.gender}</p>

      <p>
        Age: {cow.ageYears} years {cow.ageMonths} months
      </p>

      <p>Milk Production: {cow.milkProduction} L/day</p>

      <Link to={`/cow/${cow._id}`}>
        View Details
      </Link>

    </div>

  );
}