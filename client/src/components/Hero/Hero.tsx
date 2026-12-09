import "./Hero.scss";
import vintageFrame from "../../assets/images/Ornate Aged Gold Rococo Frame.png";
import coffeeBean from "../../assets/images/Floating Roasted Coffee Beans.png";
import verticalFrame from "../../assets/images/Transparent Ornate Antique Gold Frame.png";
import circleFrame from "../../assets/images/Ornate Antique Gold Frame.png";
import mokaPot from "../../assets/images/mokaPot.png";
import latteCup from "../../assets/images/latteCup.png";
import discoBall from "../../assets/images/discoBall.png";
import buildingTower from "../../assets/images/empireBuilding.png";
import tabbyCat from "../../assets/images/tabbyCat.png";
import laceBow from "../../assets/images/lace.png";
//import vintageCassette from "../../assets/images/positiveNote.png";
import silverTape from "../../assets/images/vintageTape.png";

function Hero() {
  return (
    <section className="hero">
      <div className="hero__content">
        <h1 className="hero__title">
          Let's get
          <span>coffee</span>
        </h1>
        <p className="hero__description">
          Made for those who love to explore and share cafes.
        </p>
        <div className="hero__button">
          <button className="hero__button-explore">Explore</button>
          <button className="hero__button-add">Sign Up</button>
        </div>
      </div>
      <div className="hero__illustration">
        <div className="hero_backgroundImages">
          <img
            src={buildingTower}
            alt="Empire State Building"
            className="hero__building"
          />
          <img src={discoBall} alt="Disco Ball" className="hero__discoball" />
          <img src={tabbyCat} alt="Tabby Cat" className="hero__tabby-cat" />
          <img src={laceBow} alt="lace bow" className="hero__laceBow" />
          {/* <img
            src={vintageCassette}
            alt="Vintage Cassette"
            className="hero__vintageCassette"
          /> */}
          <img
            src={silverTape}
            alt="Silver Tape"
            className="hero__silverTape"
          />
        </div>
        <div className="hero__frames">
          <div className="hero__frame-container">
            <img
              src={vintageFrame}
              alt="Vintage frame"
              className="hero__image"
            />
            <img
              src={coffeeBean}
              alt="Coffee bean"
              className="hero__coffee-bean"
            />
          </div>
          <div className="hero__frame-second">
            <img
              src={verticalFrame}
              alt="Vintage frame"
              className="hero__frame"
            />
            <img src={mokaPot} alt="Moka pot" className="hero__moka-pot" />
          </div>
          <div className="hero__frame-third">
            <img
              src={circleFrame}
              alt="Vintage frame"
              className="hero__circle-frame"
            />
            <img
              src={latteCup}
              alt="Latte Cup"
              className="hero__latteCup"
            ></img>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
