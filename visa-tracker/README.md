# Road to the US

A dashboard for tracking the CR-1 spousal visa, from the Florida wedding to the green card.

## Run it
Open `index.html` in a browser. That's all: there's no install and no server.

Or, from Claude Code in this folder:

```
npx serve .
```

## Use it
- **Key dates:** fill in the dates as they happen. The cards at the top recalculate the marriage licence window, the ESTA leave-by date, the I-130 estimate and the I-751 window.
- **Steps:** tick each step off, add notes, and watch the "Next up" list.
- **Fees:** track what's been paid. Confirm the amounts tagged "verify" on the official sites before paying.
- **Marriage evidence:** log joint bookings, accounts and photos as you go. This becomes your evidence pack.
- **Sharing between you:** progress saves in this browser. Use **Export** to save a JSON file, send it to each other, and use **Import** on the other device.

## Change the process
Edit `process.js`. Tasks, owners, due rules, fees and links all live there.
