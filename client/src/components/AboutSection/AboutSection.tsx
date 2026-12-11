import "../AboutSection/AboutSection.scss";
import carbonicCafe from "../../assets/images/carbonic.jpg";
import paperTexture from "../../assets/images/paperTexture.jpg";
import peopleTape from "../../assets/images/tapePrint.png";

function AboutSection() {
  return (
    <section className="about">
      <div className="about__content">
        <div className="about__text">
          <h2 className="about__title">About</h2>
          <p className="about__description">
            Let's Get Coffee was inspired by my lengthy list of favourite cafes
            in my Notes app. I wanted to create a space where I could share my
            love for cafes and connect with others who share the same passion.
            To me, it's not just about the coffee, it's about the experience.
          </p>
          <p className="about__description">
            I've tried countless drinks, from a classic latte to an iced bananna
            bread matcha. But my favourite part has always been the people.
            There's something special about the connections that happen over a
            cup of coffee.
          </p>
          <p className="about__description">
            I've read books, danced, studied for exams, networked, gone on first
            dates, gossiped with friends...all within the walls of a cafe. This
            project is close to my heart, and I hope it inspires others to
            explore new cafes and open new doors of connection.
          </p>
        </div>
        <div className="about__visual">
          <img
            src={peopleTape}
            alt="Tape with polka dot design"
            className="about__tape"
          ></img>
          <img src={paperTexture} alt="Texture" className="about__paper"></img>
          <img
            src={carbonicCafe}
            alt="Carbonic Cafe"
            className="about__image"
          />
          <div className="about__annotation">
            <span className="about__line"></span>
            <div className="about__annotation-text">
              <h3>01 / CARBONIC COFFEE</h3>
              <p>37 Baldwin St, Toronto, ON M5T 1L1</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutSection;
