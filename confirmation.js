(async () => {
  const params = new URLSearchParams(window.location.hash.slice(1));
  // Supabase sends recovery links to the Site URL, so forward them to the reset page.
  if (params.get("type") === "recovery") {
    window.location.replace("password-reset.html" + window.location.hash);
    return;
  }
  const error = params.get("error_code");
  const token = params.get("access_token");
  const type = params.get("type");
  const title = document.getElementById("page-title");
  const status = document.getElementById("status");
  const page = document.getElementById("page");
  const expiredMessage = document.getElementById("expired-message");
  const storageKey = "criolinx-confirmation-page-expired";
  let expired = false;

  function showExpired() {
    expired = true;
    page.classList.add("expired");
    expiredMessage.hidden = false;
  }

  function leavePage() {
    showExpired();
    try {
      sessionStorage.setItem(storageKey, "1");
    } catch (error) {
      console.warn("Unable to remember the expired page state.", error);
    }
  }

  try {
    if ((token && type === "signup") || error || params.has("error")) {
      sessionStorage.removeItem(storageKey);
    } else if (sessionStorage.getItem(storageKey) === "1") {
      showExpired();
    }
  } catch (error) {
    console.warn("Unable to read the expired page state.", error);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") leavePage();
  });
  window.addEventListener("pagehide", leavePage);

  // Never leave authentication tokens in the address bar or forward them to the app.
  if (window.location.hash) history.replaceState(null, "", window.location.pathname + window.location.search);
  if (expired) return;

  if (error === "otp_expired") {
    title.textContent = "Confirmation Expired";
    status.textContent = "This link has expired or has already been used. Return to CrioLinx and try logging in, or request a new confirmation email.";
    return;
  }
  if (error || params.has("error")) {
    title.textContent = "Confirmation Unavailable";
    status.textContent = "We couldn't confirm your email with this link. Return to CrioLinx and try again.";
    return;
  }
  if (!token || type !== "signup") return;

  title.textContent = "Checking your email";
  status.textContent = "Please wait while we check your confirmation.";
  try {
    const response = await fetch("https://exyykggspgzvlpedgdam.supabase.co/auth/v1/user", {
      headers: {
        apikey: "sb_publishable_fg8rKbenqZv4DdqhKqZ0pw_I4j8UiaA",
        Authorization: `Bearer ${token}`
      },
      cache: "no-store"
    });
    if (!response.ok) throw new Error("Unable to verify confirmation");
    const user = await response.json();
    if (!user.email_confirmed_at) throw new Error("Email is not confirmed");
    if (expired) return;
    title.textContent = "Email Verified!";
    status.textContent = "Press the button below to return to CrioLinx!";
  } catch {
    if (expired) return;
    title.textContent = "Unable to check confirmation";
    status.textContent = "Please return to CrioLinx and try logging in. If you can't log in, check your connection and confirmation email.";
  }
})();
