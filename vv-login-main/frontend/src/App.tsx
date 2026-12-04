import { useEffect, useState, type FormEvent } from "react";
import type {
  ApiResponse,
  LoginBody,
  PublicUser,
  SignupBody,
  UpdateProfileBody,
} from "../../shared/types";

type AuthTab = "login" | "signup";

function getFormValue(form: HTMLFormElement, name: string): string {
  const field = form.elements.namedItem(name);
  return field instanceof HTMLInputElement ? field.value : "";
}

function getSavedUser(): PublicUser | null {
  const saved = localStorage.getItem("vvUser");
  if (!saved) return null;

  try {
    return JSON.parse(saved) as PublicUser;
  } catch {
    localStorage.removeItem("vvUser");
    return null;
  }
}

async function postData(
  url: string,
  data: SignupBody | LoginBody
): Promise<{ ok: boolean; result: ApiResponse }> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = (await response.json()) as ApiResponse;
  return { ok: response.ok, result };
}

function AuthPage() {
  const [activeTab, setActiveTab] = useState<AuthTab>("login");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function showMessage(text: string, isSuccess: boolean) {
    setMessage(text);
    setMessageType(isSuccess ? "success" : "error");
  }

  function selectTab(tab: AuthTab) {
    setActiveTab(tab);
    setMessage("");
  }

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data: SignupBody = {
      name: getFormValue(form, "name"),
      email: getFormValue(form, "email"),
      dept: getFormValue(form, "dept"),
      password: getFormValue(form, "password"),
    };

    setIsSubmitting(true);
    try {
      const { ok, result } = await postData("/api/signup", data);
      showMessage(result.message, ok);
      if (ok) {
        form.reset();
        window.setTimeout(() => {
          setActiveTab("login");
          showMessage("Account created. Please login.", true);
        }, 1500);
      }
    } catch {
      showMessage("Cannot reach the server. Is it running?", false);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data: LoginBody = {
      email: getFormValue(form, "email"),
      password: getFormValue(form, "password"),
    };

    setIsSubmitting(true);
    try {
      const { ok, result } = await postData("/api/login", data);
      showMessage(result.message, ok);
      if (ok && result.user) {
        localStorage.setItem("vvUser", JSON.stringify(result.user));
        window.setTimeout(() => {
          window.location.href = "/dashboard";
        }, 800);
      }
    } catch {
      showMessage("Cannot reach the server. Is it running?", false);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="card auth-card">
      <div className="brand-mark" aria-hidden="true">VV</div>
      <p className="eyebrow">YOUR ACCOUNT, MADE SIMPLE</p>
      <h1>Welcome</h1>
      <p className="card-intro">Sign in to continue or create an account to get started.</p>

      <div className="tabs" role="tablist" aria-label="Account access">
        <button
          id="loginTab"
          className={`tab${activeTab === "login" ? " active" : ""}`}
          type="button"
          role="tab"
          aria-selected={activeTab === "login"}
          aria-controls="loginForm"
          onClick={() => selectTab("login")}
        >
          Login
        </button>
        <button
          id="signupTab"
          className={`tab${activeTab === "signup" ? " active" : ""}`}
          type="button"
          role="tab"
          aria-selected={activeTab === "signup"}
          aria-controls="signupForm"
          onClick={() => selectTab("signup")}
        >
          Sign Up
        </button>
      </div>

      <form
        id="loginForm"
        role="tabpanel"
        aria-labelledby="loginTab"
        hidden={activeTab !== "login"}
        onSubmit={handleLogin}
      >
        <label htmlFor="loginEmail">Email</label>
        <input
          type="email"
          id="loginEmail"
          name="email"
          placeholder="you@example.com"
          autoComplete="username"
          required
        />

        <label htmlFor="loginPassword">Password</label>
        <input
          type="password"
          id="loginPassword"
          name="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />

        <button type="submit" className="btn" disabled={isSubmitting}>
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <form
        id="signupForm"
        role="tabpanel"
        aria-labelledby="signupTab"
        hidden={activeTab !== "signup"}
        onSubmit={handleSignup}
      >
        <label htmlFor="signupName">Full Name</label>
        <input
          type="text"
          id="signupName"
          name="name"
          placeholder="Your name"
          autoComplete="name"
          required
        />

        <label htmlFor="signupEmail">Email</label>
        <input
          type="email"
          id="signupEmail"
          name="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
        />

        <label htmlFor="signupDept">Department</label>
        <input
          type="text"
          id="signupDept"
          name="dept"
          placeholder="e.g. CSE"
          autoCapitalize="characters"
          required
        />

        <label htmlFor="signupPassword">Password</label>
        <input
          type="password"
          id="signupPassword"
          name="password"
          placeholder="At least 6 characters"
          autoComplete="new-password"
          minLength={6}
          required
        />

        <button type="submit" className="btn" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p id="message" className={message ? messageType : ""} role="status" aria-live="polite">
        {message}
      </p>
    </main>
  );
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function DashboardPage() {
  const [user, setUser] = useState<PublicUser | null>(getSavedUser);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileMessageType, setProfileMessageType] = useState<"success" | "error">("success");
  const [deleteMessage, setDeleteMessage] = useState("");
  const [deleteMessageType, setDeleteMessageType] = useState<"success" | "error">("success");

  useEffect(() => {
    if (!user) window.location.replace("/");
  }, [user]);

  if (!user) return null;

  async function handleProfileSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;

    const form = event.currentTarget;
    const updatedProfile: UpdateProfileBody = {
      name: getFormValue(form, "name"),
      email: getFormValue(form, "email"),
      dept: getFormValue(form, "dept"),
      password: getFormValue(form, "password"),
    };

    setIsSaving(true);
    setProfileMessage("");
    try {
      const response = await fetch(`/api/account/${encodeURIComponent(user.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedProfile),
      });
      const result = (await response.json()) as ApiResponse;

      if (!response.ok || !result.user) {
        setProfileMessageType("error");
        setProfileMessage(result.message);
        return;
      }

      setUser(result.user);
      localStorage.setItem("vvUser", JSON.stringify(result.user));
      setProfileMessageType("success");
      setProfileMessage(result.message);
      setIsEditing(false);
    } catch {
      setProfileMessageType("error");
      setProfileMessage("Cannot reach the server. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (!user || !window.confirm("Delete this account permanently? This cannot be undone.")) {
      return;
    }

    setIsDeleting(true);
    setDeleteMessage("");
    try {
      const response = await fetch(`/api/account/${encodeURIComponent(user.id)}`, {
        method: "DELETE",
      });
      const result = (await response.json()) as ApiResponse;

      if (!response.ok) {
        setDeleteMessageType("error");
        setDeleteMessage(result.message);
        setIsDeleting(false);
        return;
      }

      localStorage.removeItem("vvUser");
      setDeleteMessageType("success");
      setDeleteMessage(result.message);
      window.setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    } catch {
      setDeleteMessageType("error");
      setDeleteMessage("Cannot reach the server. Please try again.");
      setIsDeleting(false);
    }
  }

  function cancelEdit() {
    setIsEditing(false);
    setProfileMessage("");
  }

  return (
    <main className="card dashboard-card">
      <div className="dashboard-heading">
        <p className="eyebrow">ACCOUNT OVERVIEW</p>
        <h1>Your dashboard</h1>
        <button
          className="profile-edit-btn"
          type="button"
          aria-label="Edit profile"
          title="Edit profile"
          onClick={() => {
            setIsEditing(true);
            setProfileMessage("");
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
          </svg>
        </button>
      </div>

      <section className="profile-summary" aria-label="Your profile">
        <div className="profile-avatar" aria-hidden="true">{getInitials(user.name)}</div>
        <div>
          <p className="welcome">Welcome back</p>
          <h2>{user.name}</h2>
        </div>
      </section>

      <section className="profile-details" aria-label="Profile details">
        <div className="detail-row">
          <span>Email address</span>
          <strong>{user.email}</strong>
        </div>
        <div className="detail-row">
          <span>Department</span>
          <strong>{user.dept || "Not set"}</strong>
        </div>
      </section>

      {isEditing && (
        <form className="profile-form" onSubmit={handleProfileSave}>
          <div className="form-heading">
            <h2>Edit your profile</h2>
            <p>Update your account information below.</p>
          </div>
          <label htmlFor="editName">Full Name</label>
          <input type="text" id="editName" name="name" defaultValue={user.name} autoComplete="name" required />

          <label htmlFor="editEmail">Email</label>
          <input type="email" id="editEmail" name="email" defaultValue={user.email} autoComplete="email" required />

          <label htmlFor="editDept">Department</label>
          <input type="text" id="editDept" name="dept" defaultValue={user.dept} autoCapitalize="characters" required />

          <label htmlFor="editPassword">New Password (leave blank to keep current)</label>
          <input type="password" id="editPassword" name="password" minLength={6} autoComplete="new-password" />

          <button type="submit" className="btn" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
            Cancel
          </button>
        </form>
      )}

      <p id="profileMessage" className={profileMessage ? profileMessageType : ""} role="status" aria-live="polite">
        {profileMessage}
      </p>
      <div className="dashboard-actions">
        <button
          className="btn btn-secondary"
          type="button"
          onClick={() => {
            localStorage.removeItem("vvUser");
            window.location.href = "/";
          }}
        >
          Log out
        </button>
        <button className="btn btn-danger" type="button" onClick={handleDeleteAccount} disabled={isDeleting}>
          {isDeleting ? "Deleting..." : "Delete account"}
        </button>
      </div>
      <p id="deleteMessage" className={deleteMessage ? deleteMessageType : ""} role="status" aria-live="polite">
        {deleteMessage}
      </p>
    </main>
  );
}

export default function App() {
  return window.location.pathname === "/dashboard" ? <DashboardPage /> : <AuthPage />;
}
