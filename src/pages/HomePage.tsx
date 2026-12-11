import { Link } from "react-router";
import {
  ArrowRight,
  BookOpen,
  Clock,
  GraduationCap,
  PlayCircle,
  Star,
  Users,
  Award,
  MonitorPlay,
  CheckCircle,
  Code,
  Palette,
  Database,
} from "lucide-react";

import "./HomePage.css";

const featuredCourses = [
  {
    id: 1,
    title: "Complete React JS Development",
    category: "Web Development",
    instructor: "John Smith",
    lessons: 32,
    duration: "12 Hours",
    price: 49,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=85",
    icon: Code,
  },
  {
    id: 2,
    title: "UI/UX Design Fundamentals",
    category: "Design",
    instructor: "Sarah Wilson",
    lessons: 24,
    duration: "8 Hours",
    price: 39,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=800&q=85",
    icon: Palette,
  },
  {
    id: 3,
    title: "Node.js and Backend Development",
    category: "Backend Development",
    instructor: "David Miller",
    lessons: 28,
    duration: "10 Hours",
    price: 59,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=85",
    icon: Database,
  },
];

const HomePage = () => {
  const benefits = [
    {
      icon: MonitorPlay,
      title: "Learn Anywhere",
      description:
        "Access your courses and lessons whenever you want, from any device.",
    },
    {
      icon: GraduationCap,
      title: "Expert Instructors",
      description:
        "Learn practical skills through structured lessons and expert guidance.",
    },
    {
      icon: Clock,
      title: "Learn at Your Pace",
      description:
        "Study at your own speed and continue learning whenever you are ready.",
    },
    {
      icon: Award,
      title: "Build Your Skills",
      description:
        "Develop practical knowledge and improve your professional skills.",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Create Your Account",
      description:
        "Sign up for free and create your personal CourseHub learning account.",
    },
    {
      number: "02",
      title: "Choose Your Course",
      description:
        "Explore available courses and select the topics you want to learn.",
    },
    {
      number: "03",
      title: "Start Learning",
      description:
        "Watch video lessons and improve your skills at your own pace.",
    },
  ];

  return (
    <div className="home-page">

      {/* Hero Section */}
      <section className="home-hero">
        <div className="home-container">

          <div className="home-hero-content">

            <div className="home-hero-text">

              <div className="home-hero-label">
                <GraduationCap size={17} />
                YOUR LEARNING JOURNEY STARTS HERE
              </div>

              <h1>
                Learn New Skills.
                <span> Build Your Future.</span>
              </h1>

              <p>
                Discover quality online courses, learn from expert
                instructors, and develop the skills you need to achieve
                your goals.
              </p>

              <div className="home-hero-buttons">
                <Link to="/courses" className="home-btn home-btn-primary">
                  Explore Courses
                  <ArrowRight size={18} />
                </Link>

                <Link to="/register" className="home-btn home-btn-outline">
                  Get Started
                </Link>
              </div>

              <div className="home-hero-trust">
                <div className="home-trust-avatars">
                  <span>J</span>
                  <span>S</span>
                  <span>M</span>
                  <span>A</span>
                </div>

                <div>
                  <strong>Start learning today</strong>
                  <small>Build skills one lesson at a time</small>
                </div>
              </div>

            </div>

            <div className="home-hero-image">

              <img
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=85"
                alt="Students learning together"
              />

              <div className="home-floating-card home-floating-top">
                <div className="home-floating-icon">
                  <BookOpen size={21} />
                </div>
                <div>
                  <strong>Learn something new</strong>
                  <span>Every single day</span>
                </div>
              </div>

              <div className="home-floating-card home-floating-bottom">
                <div className="home-floating-icon green">
                  <CheckCircle size={21} />
                </div>
                <div>
                  <strong>Learn at your pace</strong>
                  <span>Your journey, your schedule</span>
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* Statistics Section */}
      <section className="home-stats">
        <div className="home-container">

          <div className="home-stats-grid">

            <div className="home-stat-item">
              <BookOpen size={25} />
              <div>
                <h3>Quality Courses</h3>
                <p>Structured learning</p>
              </div>
            </div>

            <div className="home-stat-item">
              <Users size={25} />
              <div>
                <h3>Expert Teachers</h3>
                <p>Learn from professionals</p>
              </div>
            </div>

            <div className="home-stat-item">
              <PlayCircle size={25} />
              <div>
                <h3>Video Lessons</h3>
                <p>Learn visually</p>
              </div>
            </div>

            <div className="home-stat-item">
              <Award size={25} />
              <div>
                <h3>Skill Development</h3>
                <p>Grow your knowledge</p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="home-section home-courses-section">
        <div className="home-container">

          <div className="home-section-heading">
            <div>
              <span className="home-section-label">OUR COURSES</span>
              <h2>Explore Our Featured Courses</h2>
              <p>
                Discover practical courses designed to help you learn
                new skills and grow your knowledge.
              </p>
            </div>

            <Link to="/courses" className="home-view-all">
              View All Courses
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="home-course-grid">

            {featuredCourses.map((course) => {
              const CourseIcon = course.icon;

              return (
                <article className="home-course-card" key={course.id}>

                  <div className="home-course-image">
                    <img src={course.image} alt={course.title} />

                    <span className="home-course-category">
                      <CourseIcon size={14} />
                      {course.category}
                    </span>
                  </div>

                  <div className="home-course-body">

                    <div className="home-course-rating">
                      <Star size={15} fill="currentColor" />
                      <strong>{course.rating}</strong>
                      <span>Course rating</span>
                    </div>

                    <h3>{course.title}</h3>

                    <p className="home-course-instructor">
                      Instructor: {course.instructor}
                    </p>

                    <div className="home-course-meta">
                      <span>
                        <PlayCircle size={15} />
                        {course.lessons} Lessons
                      </span>

                      <span>
                        <Clock size={15} />
                        {course.duration}
                      </span>
                    </div>

                    <div className="home-course-footer">
                      <div className="home-course-price">
                        <span>Starting at</span>
                        <strong>${course.price}</strong>
                      </div>

                      <Link
                        to="/courses"
                        className="home-course-link"
                        aria-label={`Explore ${course.title}`}
                      >
                        <ArrowRight size={19} />
                      </Link>
                    </div>

                  </div>

                </article>
              );
            })}

          </div>

          <div className="home-mobile-view-all">
            <Link to="/courses" className="home-btn home-btn-primary">
              View All Courses
              <ArrowRight size={18} />
            </Link>
          </div>

        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="home-section home-benefits-section">
        <div className="home-container">

          <div className="home-centered-heading">
            <span className="home-section-label">WHY COURSEHUB</span>
            <h2>A Better Way to Learn Online</h2>
            <p>
              Everything you need to make your learning experience
              simple, flexible and effective.
            </p>
          </div>

          <div className="home-benefits-grid">

            {benefits.map((benefit, index) => {
              const BenefitIcon = benefit.icon;

              return (
                <div className="home-benefit-card" key={index}>

                  <div className="home-benefit-icon">
                    <BenefitIcon size={27} />
                  </div>

                  <h3>{benefit.title}</h3>

                  <p>{benefit.description}</p>

                </div>
              );
            })}

          </div>

        </div>
      </section>

      {/* How It Works Section */}
      <section className="home-section home-steps-section">
        <div className="home-container">

          <div className="home-centered-heading">
            <span className="home-section-label">GETTING STARTED</span>
            <h2>Start Learning in Three Easy Steps</h2>
            <p>
              Getting started with CourseHub is simple.
              Follow these steps and begin your learning journey.
            </p>
          </div>

          <div className="home-steps-grid">

            {steps.map((step) => (
              <div className="home-step-card" key={step.number}>

                <span className="home-step-number">
                  {step.number}
                </span>

                <h3>{step.title}</h3>

                <p>{step.description}</p>

              </div>
            ))}

          </div>

        </div>
      </section>

      {/* Final CTA Section */}
      <section className="home-cta-section">
        <div className="home-container">

          <div className="home-cta-content">

            <div>
              <span>YOUR FUTURE STARTS TODAY</span>
              <h2>Ready to Start Your Learning Journey?</h2>
              <p>
                Join CourseHub and take the next step toward
                building your skills and achieving your goals.
              </p>
            </div>

            <Link to="/register" className="home-cta-button">
              Create Your Account
              <ArrowRight size={19} />
            </Link>

          </div>

        </div>
      </section>

    </div>
  );
};

export default HomePage;