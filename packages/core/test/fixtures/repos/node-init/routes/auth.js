const { Flagsmith } = require("@flagsmith/nodejs");
const flagsmith = new Flagsmith({ environmentKey: process.env.K, enableEvents: true });
router.post("/signup", () => {
  flagsmith.init({ environmentID: "x" });
  flagsmith.trackEvent("signup", { identifier: id });
});
