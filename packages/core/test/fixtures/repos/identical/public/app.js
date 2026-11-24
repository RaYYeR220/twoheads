const flag = flagsmith.getExperimentFlag("checkout_button_copy");
button.textContent = flag?.value === "control" ? "Buy now" : flag?.value;
flagsmith.trackEvent("purchase");
