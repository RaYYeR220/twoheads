const { value } = useExperiment("checkout_button_copy");
export const onBuy = () => trackEvent("Purchase");
