import "./Footer.scss";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__content">
        <p className="footer__text">© 2026 Let's Get Coffee.</p>

        <div className="footer__socials">
          <div className="footer__links">
            <a
              href="https://github.com/zuyaabro"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>

            <a
              href="https://linkedin.com/in/zuyaabro"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            <a href="mailto:zuyaabro@gmail.com">Email</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
