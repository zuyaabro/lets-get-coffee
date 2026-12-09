import "../AboutSection/AboutSection.scss";

function AboutSection() {
  return (
    <section className="about">
      <div className="about__content">
        <h2 className="about__title">About</h2>
        <p className="about__description">
          Let's Get Coffee was inspired by my lengthy list of favourite cafes in
          my notes app. I wanted to create a space where I could share my love
          for cafes and connect with others who share the same passion. It's not
          just about the coffee, it's about the experience.
        </p>
        <p className="about__description">
          I've tried so many drinks, from a classic latte to a bananna bread
          matcha, and everything in between. But my favourite part was meeting
          people, friends and strangers, sharing our stories over a cup of
          coffee. I believe that these places have the power to bring people
          together.
        </p>
        <p className="about__description">
          This project is close to my heart, and I hope it inspires others to
          explore and discover new cafes in their own communities.
        </p>
      </div>
    </section>
  );
}

export default AboutSection;
