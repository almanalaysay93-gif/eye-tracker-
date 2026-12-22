# Dashboards

Owner: Agent 19 (Observability).
Task: `T011`.
Status: `BLOCKED (OP3)` for live dashboards. The panels below are the specification.

## Sentry project `share-eye-donation`

| Panel | Query | Alert |
| --- | --- | --- |
| Unhandled errors by release | `event.type:error` grouped by `release` | More than 5 events in 1 hour |
| Route crashes | `boundary:route` | Any event |
| Submit failures | message `referral_submit_failed` breadcrumbs, grouped by `code` | `server` or `network` above 10 in 1 hour |
| WebGL fallback | message `webgl` errors | Trend only |

## Google Sheet `SHARE Eye Donation`

| View | How |
| --- | --- |
| Referrals per day | Pivot on column 1 `timestamp_utc` by date |
| Language split | Pivot on column 3 `language` |
| Unanswered referrals | The coordinator adds a status column to the right of column 12. The script writes columns 1 to 12 only. |

## Apps Script

- **Executions** page: failed `doPost` runs and run time.
- `emailQueued: false` in responses means the mail quota ran out. The coordinator then reads the sheet directly.
