
import React from "react";
import { Link } from "react-router";


const NotfoundPage: React.FC = () => {
    return (
        <div className="notfound-page">
            <div className="notfound-content">

                {/* Illustration */}
                <div className="notfound-illustration">
                    <div className="notfound-circle circle-one"></div>
                    <div className="notfound-circle circle-two"></div>

                    <div className="notfound-number">
                        4<span>0</span>4
                    </div>

                    <div className="notfound-badge">
                        <span>!</span>
                    </div>
                </div>

                {/* Error Message */}
                <div className="notfound-text">
                    <span className="notfound-label">
                        PAGE NOT FOUND
                    </span>

                    <h1>
                        Oops! Lost your <span>way?</span>
                    </h1>

                    <p>
                        The page you're looking for doesn't exist
                        or may have been moved. Let's get you
                        back on track with your learning journey.
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="notfound-actions">
                    <Link to="/" className="notfound-btn primary-btn">
                        <span>←</span>
                        Back to Dashboard
                    </Link>

                    <Link to="/courses" className="notfound-btn secondary-btn">
                        Browse Courses
                        <span>→</span>
                    </Link>
                </div>

                {/* Footer Text */}
                <div className="notfound-footer">
                    <span className="footer-dot"></span>
                    Keep learning. Keep growing.
                </div>

            </div>
        </div>
    );
};

export default NotfoundPage;
