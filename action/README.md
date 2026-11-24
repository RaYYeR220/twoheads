# Twoheads check (GitHub Action)

Runs `twoheads check` against a Flagsmith experiment and your checkout, writes the result to the job
summary, and fails the job when a check fails.

```yaml
- uses: RaYYeR220/twoheads/action@main
  with:
    env-key: ${{ vars.FLAGSMITH_ENV_KEY }}
    api-key: ${{ secrets.FLAGSMITH_API_KEY }}
    flag: checkout_button_copy
```
