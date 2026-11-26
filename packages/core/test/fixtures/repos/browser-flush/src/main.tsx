import flagsmith from "@flagsmith/flagsmith";

flagsmith.init({
  environmentID: "env",
  identity: "visitor-1",
  enableEvents: true,
  eventProcessorConfig: { flushInterval: 1000 },
});
