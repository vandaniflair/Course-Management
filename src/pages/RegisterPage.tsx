
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { ToastContainer, toast } from "react-toastify";

import "react-toastify/dist/ReactToastify.css";
import "./Auth.css";

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const RegisterPage = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (isLoading) return;

        const form = event.currentTarget;
        const formData = new FormData(form);

        const full_name = String(formData.get("full_name") || "").trim();
        const email = String(formData.get("email") || "").trim().toLowerCase();
        const password = String(formData.get("password") || "");
        const termsAccepted = formData.get("terms") === "on";

        // JavaScript validation
        if (!full_name) {
            toast.error("Please enter your full name.");
            return;
        }

        if (full_name.length < 2) {
            toast.error("Full name must contain at least 2 characters.");
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            toast.error("Please enter a valid email address.");
            return;
        }

        if (password.length < 8) {
            toast.error("Password must be at least 8 characters.");
            return;
        }

        if (!termsAccepted) {
            toast.error("Please accept the Terms and Privacy Policy.");
            return;
        }

        try {
            setIsLoading(true);

            const response = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    full_name,
                    email,
                    password,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                toast.error(data.message || "Registration failed.");
                return;
            }

            toast.success("Registration successful! You can now sign in.");

            form.reset();
            setShowPassword(false);
        } catch (error) {
            console.error("Registration error:", error);

            toast.error(
                "Unable to connect to the server. Please try again."
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <div className="auth-page">
                <div className="auth-container">

                    {/* Left Side */}
                    <section className="auth-visual">
                        <Link to="/" className="auth-brand">
                            <span className="auth-brand-icon">C</span>
                            <span>
                                Course<span>Hub</span>
                            </span>
                        </Link>

                        <div className="auth-visual-content">
                            <span className="auth-eyebrow">
                                START SOMETHING GREAT
                            </span>

                            <h1>
                                Your next chapter
                                <br />
                                <span>starts here.</span>
                            </h1>

                            <p>
                                Join a community of learners and explore
                                courses that help you reach your goals.
                            </p>

                            <div className="auth-visual-card">
                                <div className="visual-card-icon">✦</div>

                                <div>
                                    <strong>Invest in yourself</strong>
                                    <span>
                                        Your future is worth learning for.
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="auth-visual-footer">
                            © {new Date().getFullYear()} CourseHub
                        </div>
                    </section>

                    {/* Right Side */}
                    <section className="auth-form-section">
                        <div className="auth-form-wrapper">

                            <div className="auth-mobile-brand">
                                <Link to="/" className="auth-brand">
                                    <span className="auth-brand-icon">C</span>
                                    <span>
                                        Course<span>Hub</span>
                                    </span>
                                </Link>
                            </div>

                            <div className="auth-heading">
                                <span className="auth-small-label">
                                    CREATE YOUR ACCOUNT
                                </span>

                                <h2>Get started today</h2>

                                <p>
                                    Create an account to start your learning
                                    journey.
                                </p>
                            </div>

                            <form
                                className="auth-form"
                                onSubmit={handleSubmit}
                            >
                                <div className="form-group">
                                    <label htmlFor="register-name">
                                        Full name
                                    </label>

                                    <input
                                        type="text"
                                        id="register-name"
                                        name="full_name"
                                        placeholder="Enter your full name"
                                        autoComplete="name"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="register-email">
                                        Email address
                                    </label>

                                    <input
                                        type="email"
                                        id="register-email"
                                        name="email"
                                        placeholder="you@example.com"
                                        autoComplete="email"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="register-password">
                                        Password
                                    </label>

                                    <div className="password-input-wrapper">
                                        <input
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            id="register-password"
                                            name="password"
                                            placeholder="Create a password"
                                            autoComplete="new-password"
                                            minLength={8}
                                        />

                                        <button
                                            type="button"
                                            className="password-toggle"
                                            onClick={() =>
                                                setShowPassword(
                                                    !showPassword
                                                )
                                            }
                                        >
                                            {showPassword ? "Hide" : "Show"}
                                        </button>
                                    </div>

                                    <span className="input-help">
                                        Use at least 8 characters.
                                    </span>
                                </div>

                                <label className="auth-checkbox terms-checkbox">
                                    <input
                                        type="checkbox"
                                        name="terms"
                                    />

                                    <span>
                                        I agree to the{" "}
                                        <a href="#">Terms</a> and
                                        <a href="#"> Privacy Policy</a>
                                    </span>
                                </label>

                                <button
                                    type="submit"
                                    className="auth-submit"
                                    disabled={isLoading}
                                >
                                    {isLoading
                                        ? "Creating account..."
                                        : "Create Account"}

                                    {!isLoading && <span>→</span>}
                                </button>
                            </form>

                            <div className="auth-switch">
                                Already have an account?
                                <Link to="/login"> Sign in</Link>
                            </div>

                            <div className="auth-bottom-note">
                                Designed for your learning journey
                            </div>
                        </div>
                    </section>
                </div>
            </div>

            <ToastContainer
                position="top-right"
                autoClose={3000}
                theme="colored"
            />
        </>
    );
};

export default RegisterPage;
