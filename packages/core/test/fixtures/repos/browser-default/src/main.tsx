import flagsmith from "@flagsmith/flagsmith";
import { FlagsmithProvider } from "@flagsmith/flagsmith/react";

export const options = {
  environmentID: "env",
  identity: "visitor-1",
  enableEvents: true,
};
export { flagsmith, FlagsmithProvider };
