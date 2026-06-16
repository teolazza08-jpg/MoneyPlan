# MoneyPlan

MoneyPlan is a simple personal finance web app for managing your monthly money. You can track your initial balance, income, fixed expenses, general expenses, investments, and savings.

MoneyPlan is also a PWA, which means it can be installed on a phone when it is published online with HTTPS.

## How To Open It

No installation is required for local use. Open `index.html` in your browser with a double click, or drag it into a browser window.

The app uses only HTML, CSS, and vanilla JavaScript. It does not use a backend, database, React, or external libraries.

## Install As A PWA

To install MoneyPlan as a real phone app, it must be published online with HTTPS. Opening `index.html` directly from your computer works for normal use, but service workers and PWA installation may not be available from a local file.

On Android:

- open MoneyPlan in Chrome
- tap the three-dot menu
- choose **Add to Home screen** or **Install app**
- confirm the installation

On iPhone:

- open MoneyPlan in Safari
- tap the share button
- choose **Add to Home Screen**
- confirm with **Add**

## How It Works

At the top, MoneyPlan shows a compact dashboard with the available balance, monthly overview, and the main values:

- initial balance
- total income
- fixed expenses
- general expenses
- invested money
- current investment value
- savings
- available balance

The available balance is calculated like this:

```text
initial balance + income - fixed expenses - general expenses - invested money - savings
```

Below the overview, there are compact cards for Income, Fixed expenses, General expenses, Investments, Savings, and Monthly overview. Clicking a card opens a panel where you can add items, see the full list, and delete entries. Totals update automatically after every change.

## Monthly Overview

The **Monthly overview** section lets you save monthly snapshots of your finances. Inside the panel, you will find the **Save month** button, the list of saved months, and a chart showing the total wealth trend.

When you press **Save month**, MoneyPlan creates a snapshot of the current month with:

- month and year
- total income
- fixed expenses
- general expenses
- invested money
- current investment value
- savings
- available balance
- total wealth

If you save the same month again, MoneyPlan updates that month with the latest values instead of creating a duplicate.

Total wealth is calculated like this:

```text
available balance + savings + current investment value
```

The chart uses Canvas and vanilla JavaScript. It shows a line with total wealth month by month: the X axis contains saved months, while the Y axis shows the value in euros. When you save or delete a month, the list and chart update automatically.

## Investments

For investments, MoneyPlan shows:

- total invested during the month
- total current value
- gain or loss
- percentage return

The percentage return is calculated like this:

```text
(current value - total invested) / total invested * 100
```

## Reset And Clear

The **Reset month** button clears income, general expenses, investments, and savings, but keeps monthly fixed expenses.

The **Clear all** button deletes all data after confirmation.

## Data Storage

All data is saved in the browser's `localStorage`. This means your data remains available after closing and reopening the page in the same browser on the same device.
