import { useState } from "react";
import { Link } from "react-router-dom";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: ""
};

function createSampleDetails() {
  const stamp = Date.now().toString().slice(-6);

  return {
    name: "Mira Patel",
    email: `member${stamp}@trellis.app`,
    password: "boardflow123",
    confirmPassword: "boardflow123"
  };
}

function RegisterForm({ onRegister, isLoading }) {
  const [formData, setFormData] = useState(emptyForm);
  const [errorMessage, setErrorMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  }

  function fillSampleAccount() {
    setErrorMessage("");
    setFormData(createSampleDetails());
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");

    if (!formData.name.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    if (!formData.email.trim() || !formData.password.trim() || !formData.confirmPassword.trim()) {
      setErrorMessage("Please complete all fields.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    try {
      await onRegister({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword
      });
      setFormData(emptyForm);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Registration failed.");
    }
  }

  return (
    <section className="register-card">
      <div className="register-card__header">
        <div>
          <p className="eyebrow">New Account</p>
          <h2>Create your Trellis workspace</h2>
          <p className="register-card__copy">
            Set up your name, email, and password once, then move directly into the colorful
            dashboard with a saved browser session.
          </p>
        </div>
        <span className="register-card__pill">Guided Setup</span>
      </div>

      <div className="register-card__sample">
        <div>
          <p className="register-card__sample-title">Fast sample details</p>
          <p className="register-card__sample-copy">
            Generate a ready-to-submit account if you want to test onboarding quickly.
          </p>
        </div>
        <button
          type="button"
          className="secondary-button"
          onClick={fillSampleAccount}
          disabled={isLoading}
        >
          Fill Sample
        </button>
      </div>

      <div className="register-card__perks">
        <article className="register-card__perk">
          <strong>Instant session</strong>
          <span>You land in a signed-in state as soon as registration succeeds.</span>
        </article>
        <article className="register-card__perk">
          <strong>Board-ready</strong>
          <span>Create boards, manage visibility, and explore the workspace without extra setup.</span>
        </article>
      </div>

      <form className="register-form" onSubmit={handleSubmit}>
        <label className="register-form__field">
          <span>Full Name</span>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your name"
            autoComplete="name"
          />
        </label>

        <div className="register-form__split">
          <label className="register-form__field">
            <span>Email Address</span>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              autoComplete="email"
            />
          </label>

          <label className="register-form__field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              autoComplete="new-password"
            />
          </label>
        </div>

        <label className="register-form__field">
          <span>Confirm Password</span>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Repeat your password"
            autoComplete="new-password"
          />
        </label>

        {errorMessage ? <p className="form-message form-message--error">{errorMessage}</p> : null}

        <button type="submit" className="primary-button register-form__submit" disabled={isLoading}>
          {isLoading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="register-card__note">
        Tip: use a real email format and matching passwords so the workspace session can be created
        immediately.
      </p>

      <p className="auth-card__switch auth-card__switch--light">
        Already have a workspace? <Link to="/login">Sign in here</Link>
      </p>
    </section>
  );
}

export default RegisterForm;
