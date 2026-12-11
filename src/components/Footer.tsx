
import "./Footer.css";

function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="site-footer">
            <div className="footer-container">

                {/* Footer Brand */}
                <div className="footer-brand">
                    <a href="/" className="footer-logo">
                        <span className="footer-logo-icon">
                            C
                        </span>

                        <span>
                            Course<span className="footer-logo-highlight">
                                Hub
                            </span>
                        </span>
                    </a>

                    <p>
                        Learn new skills, explore courses,
                        and grow your knowledge every day.
                    </p>
                </div>

                {/* Footer Links */}
                <div className="footer-links">
                    <h3>Quick Links</h3>

                    <a href="/">Dashboard</a>
                    <a href="/courses">Courses</a>
                    <a href="/about">About Us</a>
                </div>

                {/* Support */}
                <div className="footer-links">
                    <h3>Support</h3>

                    <a href="/help">Help Center</a>
                    <a href="/contact">Contact Us</a>
                    <a href="/privacy">Privacy Policy</a>
                </div>

            </div>

            {/* Copyright */}
            <div className="footer-bottom">
                <p>
                    © {currentYear} CourseHub.
                    All rights reserved.
                </p>

                <p>
                    Made for lifelong learners.
                </p>
            </div>
        </footer>
    );
}

export default Footer;
