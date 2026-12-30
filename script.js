// Replace this with your deployed Google Apps Script Web App URL
const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbxTeVnTNF9wEKzF4Ax89wy6GjcdSVWuYwZNPLYyrPE0UtQX1LWUBN41RzZyKdCs3ZFI_w/exec";

const form = document.getElementById("registration-form");
const statusEl = document.getElementById("form-status");
const submitBtn = form ? form.querySelector('button[type="submit"]') : null;
const upiPanel = document.getElementById("upi-panel");
const cashPanel = document.getElementById("cash-panel");
const qrImage = document.getElementById("qr-image");
const qrFallback = document.getElementById("qr-fallback");
const paymentRadios = document.querySelectorAll('input[name="paymentMode"]');

function syncPaymentPanels() {
  const selected = document.querySelector('input[name="paymentMode"]:checked');
  const mode = selected ? selected.value : "";

  if (upiPanel) upiPanel.hidden = mode !== "UPI";
  if (cashPanel) cashPanel.hidden = mode !== "Cash";
}

paymentRadios.forEach((radio) => {
  radio.addEventListener("change", syncPaymentPanels);
});

if (qrImage && qrFallback) {
  qrImage.addEventListener("error", () => {
    qrImage.hidden = true;
    qrFallback.hidden = false;
  });
}

if (form && statusEl) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      statusEl.textContent =
        "Please fill in all required student details, a valid PAN/Aadhaar, a 10-digit WhatsApp number, and select a payment mode.";
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    const payload = {
      studentName: String(data.get("studentName")).trim(),
      studentClass: String(data.get("studentClass")),
      gender: String(data.get("gender")),
      age: String(data.get("age")).trim(),
      whatsapp: String(data.get("whatsapp")).trim(),
      schoolName: String(data.get("schoolName")).trim(),
      address: String(data.get("address")).trim(),
      idNumber: String(data.get("idNumber")).trim().toUpperCase(),
      firstTime: String(data.get("firstTime")),
      paymentMode: String(data.get("paymentMode")),
    };

    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === "PASTE_YOUR_WEB_APP_URL_HERE") {
      statusEl.textContent =
        "Form is ready, but Google Apps Script URL is not configured yet in script.js.";
      return;
    }

    const originalBtnText = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "SUBMITTING...";
    }
    statusEl.textContent = "Saving your registration...";

    try {
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (result.status !== "success") {
        throw new Error(result.message || "Submission failed");
      }

      if (payload.paymentMode === "UPI") {
        statusEl.textContent = `Registration saved for ${payload.studentName} (${payload.studentClass})! Please complete the ₹150 UPI payment using the QR code and send the screenshot with the student name on WhatsApp to 9742097725.`;
      } else {
        statusEl.textContent = `Registration saved for ${payload.studentName} (${payload.studentClass})! Cash payment of ₹150 has to be done before 7th Jan. Contact 9742097725 / 8722116497 for assistance.`;
      }

      form.reset();
      syncPaymentPanels();
    } catch (error) {
      statusEl.textContent =
        "Could not save registration right now. Please try again or contact 9742097725 on WhatsApp.";
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}
