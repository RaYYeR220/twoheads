flag = flagsmith.get_experiment_flag("checkout_button_copy", identifier)
flagsmith.track_event('purchase', identifier=identifier)
