(function () {
  var LIVE_ACTION = "https://www.ascentperformancegroup.com/careers/";
  var form = document.getElementById("careers-form");
  var panel = document.querySelector(".careers-form-panel");
  var alertEl = document.getElementById("careers-alert");
  var successEl = document.getElementById("careers-success");
  var submitBtn = document.getElementById("careers-submit");
  var nonceInput = document.getElementById("apg_careers_nonce");
  var resetBtn = document.querySelector("[data-careers-reset]");

  if (!form || !panel) return;

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function setAlert(message, type) {
    if (!alertEl) return;
    if (!message) {
      alertEl.hidden = true;
      alertEl.textContent = "";
      alertEl.classList.remove("is-error", "is-success");
      return;
    }
    alertEl.hidden = false;
    alertEl.textContent = message;
    alertEl.classList.toggle("is-error", type === "error");
    alertEl.classList.toggle("is-success", type === "success");
  }

  function setFieldError(name, invalid) {
    var field = form.querySelector('[name="' + name + '"]');
    var wrap = field && field.closest(".careers-field");
    var error = form.querySelector('[data-error-for="' + name + '"]');
    if (wrap) wrap.classList.toggle("is-invalid", !!invalid);
    if (error) error.hidden = !invalid;
  }

  function clearErrors() {
    ["apg_name", "apg_email", "apg_position", "apg_message"].forEach(function (name) {
      setFieldError(name, false);
    });
    setAlert("");
  }

  function showSuccess() {
    panel.classList.add("is-submitted");
    if (successEl) successEl.hidden = false;
    setAlert("");
    if (successEl) successEl.focus();
  }

  function showForm() {
    panel.classList.remove("is-submitted");
    if (successEl) successEl.hidden = true;
    form.reset();
    if (nonceInput) nonceInput.value = nonceInput.dataset.ready || "";
    clearErrors();
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Submit Application";
    }
  }

  function extractNonce(html) {
    var match = html.match(/name=["']apg_careers_nonce["'][^>]*value=["']([^"']+)["']/i);
    if (!match) {
      match = html.match(/value=["']([^"']+)["'][^>]*name=["']apg_careers_nonce["']/i);
    }
    return match ? match[1] : "";
  }

  function extractAlert(html) {
    var match = html.match(/class=["'][^"']*apg-alert[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
    if (!match) return null;
    var className = (html.match(/class=["']([^"']*apg-alert[^"']*)["']/i) || [])[1] || "";
    var text = match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    return {
      text: text,
      isError: /apg-alert-error/.test(className),
      isSuccess: /apg-alert-success/.test(className),
    };
  }

  function hydrateNonce() {
    if (!nonceInput) return Promise.resolve("");
    return fetch(LIVE_ACTION, {
      method: "GET",
      credentials: "include",
      mode: "cors",
      headers: { Accept: "text/html" },
    })
      .then(function (res) {
        if (!res.ok) throw new Error("nonce fetch failed");
        return res.text();
      })
      .then(function (html) {
        var nonce = extractNonce(html);
        if (nonce) {
          nonceInput.value = nonce;
          nonceInput.dataset.ready = nonce;
        }
        return nonce;
      })
      .catch(function () {
        return "";
      });
  }

  function validate() {
    var name = (form.apg_name.value || "").trim();
    var email = (form.apg_email.value || "").trim();
    var position = (form.apg_position.value || "").trim();
    var message = (form.apg_message.value || "").trim();
    var nameOk = name.length > 0;
    var emailOk = validEmail(email);
    var positionOk = position.length > 0;
    var messageOk = message.length > 0;

    setFieldError("apg_name", !nameOk);
    setFieldError("apg_email", !emailOk);
    setFieldError("apg_position", !positionOk);
    setFieldError("apg_message", !messageOk);

    if (!nameOk) {
      form.apg_name.focus();
      return false;
    }
    if (!emailOk) {
      form.apg_email.focus();
      return false;
    }
    if (!positionOk) {
      form.apg_position.focus();
      return false;
    }
    if (!messageOk) {
      form.apg_message.focus();
      return false;
    }
    return true;
  }

  function submitViaFetch() {
    var body = new FormData(form);
    if (!body.has("apg_careers_submit")) {
      body.append("apg_careers_submit", "1");
    }

    return fetch(LIVE_ACTION, {
      method: "POST",
      body: body,
      credentials: "include",
      mode: "cors",
      headers: { Accept: "text/html" },
      redirect: "follow",
    }).then(function (res) {
      return res.text().then(function (html) {
        return { ok: res.ok, html: html };
      });
    });
  }

  function resetSubmitButton() {
    if (!submitBtn) return;
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Application";
  }

  function submitNatively() {
    // Same-origin or proxied hosts can complete a classic POST.
    form.setAttribute("action", LIVE_ACTION);
    HTMLFormElement.prototype.submit.call(form);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearErrors();
    if (!validate()) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting...";
    }

    hydrateNonce()
      .then(function (nonce) {
        // Without a WordPress nonce, a cross-origin POST is dropped silently.
        // Prefer a readable fetch when the nonce session is available.
        if (!nonce) {
          var sameOrigin =
            window.location.hostname === "www.ascentperformancegroup.com" ||
            window.location.hostname === "ascentperformancegroup.com";
          if (sameOrigin) {
            submitNatively();
            return null;
          }
          setAlert(
            "We could not start a secure application session from this preview host. Please submit on ascentperformancegroup.com/careers/.",
            "error"
          );
          resetSubmitButton();
          return null;
        }
        return submitViaFetch();
      })
      .then(function (result) {
        if (!result) return;
        var alertInfo = extractAlert(result.html || "");
        if (alertInfo && alertInfo.isSuccess) {
          showSuccess();
          return;
        }
        if (alertInfo && alertInfo.isError) {
          setAlert(alertInfo.text || "Something went wrong. Please try again.", "error");
          resetSubmitButton();
          return;
        }
        if (/apg-alert-success/i.test(result.html || "")) {
          showSuccess();
          return;
        }
        // Readable response without a clear alert: treat as accepted when OK.
        if (result.ok && !/apg-alert-error/i.test(result.html || "")) {
          showSuccess();
          return;
        }
        setAlert("Something went wrong. Please try again.", "error");
        resetSubmitButton();
      })
      .catch(function () {
        setAlert(
          "Could not reach the careers form handler from this host. Please try again, or submit on ascentperformancegroup.com/careers/.",
          "error"
        );
        resetSubmitButton();
      });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      showForm();
      hydrateNonce();
      form.apg_name.focus();
    });
  }

  form.addEventListener("input", function (event) {
    var target = event.target;
    if (!target || !target.name) return;
    if (target.name === "apg_name" || target.name === "apg_email" || target.name === "apg_position" || target.name === "apg_message") {
      setFieldError(target.name, false);
    }
  });

  hydrateNonce();
})();
