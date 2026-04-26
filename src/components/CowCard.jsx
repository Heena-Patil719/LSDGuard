import { Link } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
import { useTranslatedText } from "../hooks/useTranslatedText";
import { getCowImageUrl } from "../utils/image";

export default function CowCard({ cow }) {
  const { t } = useLanguage();
  const displayName = useTranslatedText(cow.cowName);

  return (
    <div
      style={{
        border: "1px solid #ccc",
        padding: "15px",
        marginBottom: "10px",
        borderRadius: "8px",
      }}
    >
      {getCowImageUrl(cow) && (
        <img src={getCowImageUrl(cow)} width="150" alt={displayName} />
      )}

      <h3>{displayName}</h3>

      <p>
        {t("cowCard.gender", "Gender")}: {cow.gender}
      </p>

      <p>
        {t("cowCard.age", "Age")}: {cow.ageYears} {t("cowCard.years", "years")} {cow.ageMonths}{" "}
        {t("cowCard.months", "months")}
      </p>

      <p>
        {t("cowCard.milkProduction", "Milk Production")}: {cow.milkProduction} {t("cowCard.perDay", "L/day")}
      </p>

      <Link to={`/cow/${cow._id}`}>{t("cowCard.viewDetails", "View Details")}</Link>
    </div>
  );
}
