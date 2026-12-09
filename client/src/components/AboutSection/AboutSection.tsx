import "../AboutSection/AboutSection.scss";

function AboutSection() {
  return (
    <section className="about">
      <div className="about__content">
        <h2 className="about__title">About</h2>
        <p className="about__description">
          Let's Get Coffee was inspired by my lengthy list of favourite cafes in
          my notes app. I wanted to create a space where I could share my love
          for cafes and connect with others who share the same passion. Like
          Letterboxd but for cafes. It's not just about the coffee, it's about
          the experience. This project is close to my heart, and I hope it
          inspires others to explore and discover new cafes in their own
          communities.
        </p>
      </div>
    </section>
  );
}

export default AboutSection;
