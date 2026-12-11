import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ToastContainer, toast } from "react-toastify";

import "react-toastify/dist/ReactToastify.css";
import "./Auth.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isLoading) return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    const email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();

    const password = String(formData.get("password") || "");
    const rememberMe = formData.get("remember") === "on";

    // JavaScript validation
    if (!email) {
      toast.error("Please enter your email address.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!password) {
      toast.error("Please enter your password.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Login failed.");
        return;
      }

      // Clear previous login data
      localStorage.removeItem("coursehub_token");
      localStorage.removeItem("coursehub_user");

      sessionStorage.removeItem("coursehub_token");
      sessionStorage.removeItem("coursehub_user");

      // Save login session
      const storage = rememberMe ? localStorage : sessionStorage;

      storage.setItem("coursehub_token", data.token);
      storage.setItem("coursehub_user", JSON.stringify(data.user));
      window.dispatchEvent(new Event("authChanged"));

      toast.success("Login successful!");

      // Redirect to Home page
      setTimeout(() => {
        if (data.user.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/");
        }
      }, 1000);
    } catch (error) {
      // console.log("Login error:", error);

      toast.error("Unable to connect to the server. Please try again.");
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
              <span className="auth-eyebrow">YOUR LEARNING JOURNEY</span>

              <h1>
                Learn new skills.
                <br />
                <span>Build your future.</span>
              </h1>

              <p>
                Discover courses, develop your skills, and take the next step
                toward your goals.
              </p>

              <div className="auth-visual-card">
                <div className="visual-card-icon">✦</div>

                <div>
                  <strong>Keep growing every day</strong>
                  <span>Small steps lead to big achievements.</span>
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
                <span className="auth-small-label">WELCOME BACK</span>

                <h2>Sign in to your account</h2>

                <p>Enter your details to continue learning.</p>
              </div>

              <form className="auth-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="login-email">Email address</label>

                  <input
                    type="email"
                    id="login-email"
                    name="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>

                <div className="form-group">
                  <div className="form-label-row">
                    <label htmlFor="login-password">Password</label>

                    <a
                      href="#"
                      className="forgot-password"
                      onClick={(event) => {
                        event.preventDefault();
                        toast.info(
                          "Forgot password functionality will be added later.",
                        );
                      }}
                    >
                      Forgot password?
                    </a>
                  </div>

                  <div className="password-input-wrapper">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="login-password"
                      name="password"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <label className="auth-checkbox">
                  <input type="checkbox" name="remember" />
                  <span>Remember me</span>
                </label>

                <button
                  type="submit"
                  className="auth-submit"
                  disabled={isLoading}
                >
                  {isLoading ? "Signing in..." : "Sign In"}

                  {!isLoading && <span>→</span>}
                </button>
              </form>

              <div className="auth-switch">
                Don't have an account?
                <Link to="/register"> Create account</Link>
              </div>

              <div className="auth-bottom-note">
                Designed for your learning journey
              </div>
            </div>
          </section>
        </div>
      </div>

      <ToastContainer position="top-right" autoClose={3000} theme="colored" />
    </>
  );
};

export default LoginPage;
