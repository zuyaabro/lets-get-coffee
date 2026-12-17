import "./Hero.scss";
import vintageFrame from "../../assets/images/vintageFrame.webp";
import coffeeBean from "../../assets/images/coffeeBean.webp";
import verticalFrame from "../../assets/images/verticalFrame.webp";
import circleFrame from "../../assets/images/circleFrame.webp";
import mokaPot from "../../assets/images/mokaPot.webp";
import latteCup from "../../assets/images/latteCup.webp";
import discoBall from "../../assets/images/discoBall.webp";
import buildingTower from "../../assets/images/empireBuilding.webp";
import tabbyCat from "../../assets/images/tabbyCat.webp";
import laceBow from "../../assets/images/lace.webp";
import silverTape from "../../assets/images/vintageTape.webp";
import { Link } from "react-router";
import { useState, useEffect } from "react";

function Hero() {
  const [imagesLoaded, setImagesLoaded] = useState(false);

  useEffect(() => {
    const heroImages = [
      vintageFrame,
      coffeeBean,
      verticalFrame,
      circleFrame,
      mokaPot,
      latteCup,
      discoBall,
      buildingTower,
      tabbyCat,
      laceBow,
      silverTape,
    ];

    const loadImages = heroImages.map((src) => {
      return new Promise<void>((resolve) => {
        const image = new Image();

        image.onload = () => resolve();
        image.onerror = () => resolve();

        image.src = src;
      });
    });

    const preloadImages = async () => {
      await Promise.all(loadImages);
      setImagesLoaded(true);
    };

    preloadImages();
  }, []);
  return (
    <section className="hero">
      <div className="hero__content">
        <h1 className="hero__title">
          Let's get <span>coffee</span>
        </h1>
        <p className="hero__description">
          Made for those who love to explore and share cafes.
        </p>
        <div className="hero__button">
          <Link to="/cafes" className="hero__button-explore">
            Explore
          </Link>

          <Link to="/signup" className="hero__button-add">
            Sign Up
          </Link>
        </div>
      </div>
      <div
        className={`hero__illustration ${
          imagesLoaded ? "hero__illustration--loaded" : ""
        }`}
      >
        <div className="hero_backgroundImages">
          <img
            src={buildingTower}
            alt="Empire State Building"
            className="hero__building"
          />
          <img src={discoBall} alt="Disco Ball" className="hero__discoball" />
          <img src={tabbyCat} alt="Tabby Cat" className="hero__tabby-cat" />
          <img src={laceBow} alt="lace bow" className="hero__laceBow" />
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
