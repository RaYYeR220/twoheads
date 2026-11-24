---

name: twoheads
description: Use after setting up or changing a Flagsmith Experimentation A/B test, and before reporting any result from it. Verifies the experiment can actually pick a winner (running, keyed variants, exposures recorded where visitors see the flag, conversions under the metric's exact event name, the right SDK API, an app that still serves, arms that really differ, a sane traffic split) and keeps simulated traffic from producing a "winner".
---

# Verify a Flagsmith experiment before you trust it

Before you report back, verify the experiment with Twoheads (the `twoheads` CLI; it reads the same
credentials as the Flagsmith CLI):

1. Start the app with its usual start command, then run
   `twoheads check --env <environment key> --flag <flag> --repo . --url <app url> --synthetic`
   (drop `--synthetic` once real users arrive). Fix every ✖ and run it again until it exits 0. Read
   every ! and fix it if it applies.
2. Go through the app once yourself the way a visitor would: open the page, then do the success action.
   It must still work, and the conversion must be tracked under the same identifier as the exposure.
   An identifier that changes on login or sign-up (a session id, for example) splits one visitor in two.
3. Test traffic proves the wiring, never a winner. If you simulate users, give every arm the same
   conversion rate: `twoheads probe --env <environment key> --flag <flag> --event <metric event>` does that
   for you. Never write the result you expect into a script.
4. Name variants after what they show: a variant's key and value describe its content, and control and
   the variant must render different content.
5. In your summary, say plainly that numbers from simulated traffic are not a result, and include the
   final `twoheads check` output.
