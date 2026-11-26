import { useParams } from "react-router";
import { cafes } from "../data/cafes";

function CafeDetail() {
  const { id } = useParams();
  const cafe = cafes.find((cafe) => {
    return cafe.id === Number(id);
  });
  if (!cafe) {
    return <h1> Cafe not found!</h1>;
  }
  return (
    <div>
      <h1>About Cafe: {cafe.name}</h1>
      <p>{cafe.city}</p>
      <p>Reviews coming soon!</p>
    </div>
  );
}

export default CafeDetail;
