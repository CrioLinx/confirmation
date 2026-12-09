(() => {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const token = params.get("access_token");
  const linkFailed = params.get("type") !== "recovery" || !token || params.has("error");
  // Keep the recovery token out of the address bar and history.
  if (window.location.hash) history.replaceState(null, "", window.location.pathname);

  const form = document.getElementById("form");
  const error = document.getElementById("error");
  const password = document.getElementById("password");
  const confirm = document.getElementById("confirm");
  const submit = document.getElementById("submit");

  function fail(message, ...fields) {
    error.textContent = message;
    error.hidden = false;
    [password, confirm].forEach(f => f.classList.toggle("bad", fields.includes(f)));
  }

  if (linkFailed) {
    document.getElementById("title").textContent = "Link expired";
    form.hidden = true;
    const note = document.createElement("p");
    note.className = "error";
    note.textContent = "This reset link is invalid or has expired. Return to CrioLinx and tap Forgot Password? to get a new one.";
    form.after(note);
    return;
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!password.value || !confirm.value) return fail("Not enough information added!", ...[password, confirm].filter(f => !f.value));
    if (password.value.length < 6) return fail("Password must be at least 6 characters.", password);
    if (password.value !== confirm.value) return fail("Passwords do not match.", password, confirm);

    submit.disabled = true;
    try {
      const response = await fetch("https://exyykggspgzvlpedgdam.supabase.co/auth/v1/user", {
        method: "PUT",
        headers: {
          apikey: "sb_publishable_fg8rKbenqZv4DdqhKqZ0pw_I4j8UiaA",
          Authorization: "Bearer " + token,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ password: password.value })
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        if (body.error_code === "same_password") return fail("Choose a password you haven't used before.", password, confirm);
        if (body.error_code === "weak_password") return fail("That password is too weak. Try a longer one.", password, confirm);
        return fail("This link has expired. Request a new reset email from the app.");
      }
      form.hidden = true;
      document.getElementById("title").textContent = "Reset your password";
      document.getElementById("success").hidden = false;
    } catch {
      fail("Unable to reach the server. Check your connection and try again.");
    } finally {
      submit.disabled = false;
    }
  });
})();
