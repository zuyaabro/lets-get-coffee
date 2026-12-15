import { Link } from "react-router";
import "./CafeCard.scss";
import coffee1 from "../../assets/images/coffee/coffee1.jpg";
import coffee2 from "../../assets/images/coffee/coffee2.jpg";
import coffee3 from "../../assets/images/coffee/coffee3.jpg";
import coffee4 from "../../assets/images/coffee/coffee4.jpg";
import coffee5 from "../../assets/images/coffee/coffee5.jpg";
import coffee6 from "../../assets/images/coffee/coffee6.jpg";
import coffee7 from "../../assets/images/coffee/coffee7.jpg";
import coffee8 from "../../assets/images/coffee/coffee8.jpg";
import coffee9 from "../../assets/images/coffee/coffee9.jpg";
import coffee10 from "../../assets/images/coffee/coffee10.jpg";
import coffee11 from "../../assets/images/coffee/coffee11.png";

type CafeCardProps = {
  id: number;
  name: string;
  city: string;
  address: string | null;
};

const coffeeImages = [
  coffee1,
  coffee2,
  coffee3,
  coffee4,
  coffee5,
  coffee6,
  coffee7,
  coffee8,
  coffee9,
  coffee10,
  coffee11,
];

function CafeCard({ id, name, city, address }: CafeCardProps) {
  const coffeeImage = coffeeImages[(id - 1) % coffeeImages.length];

  return (
    <Link to={`/cafes/${id}`} className="cafe-card__link">
      <div className="cafe-card">
        <h3 className="cafe-card__name">{name}</h3>
        <p className="cafe-card__city">{city}</p>
        <p className="cafe-card__address">
          {address ?? "Address not available"}
        </p>
        <img src={coffeeImage} alt="" className="cafe-card__image" />
      </div>
    </Link>
  );
}

export default CafeCard;
