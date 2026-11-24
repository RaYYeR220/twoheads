const flag = flagsmith.getExperimentFlag("checkout_button_copy");
button.textContent = flag?.value === "buy_now" ? "Get it now" : "Buy now";
button.addEventListener("click", () => flagsmith.trackEvent("purchase"));
