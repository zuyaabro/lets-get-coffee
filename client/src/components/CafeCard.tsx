import { Link } from "react-router";

type CafeCardProps = {
  id: number;
  name: string;
  city: string;
};

function CafeCard({ id, name, city }: CafeCardProps) {
  return (
    <Link to={`/cafes/${id}`}>
      <div className="cafe-card">
        <h3>{name}</h3>
        <p>{city}</p>
      </div>
    </Link>
  );
}

export default CafeCard;
