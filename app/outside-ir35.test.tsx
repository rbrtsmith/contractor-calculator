import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "./page";

async function setupOutsideIR35(
  user: ReturnType<typeof userEvent.setup>,
  {
    days,
    rate,
    dividends,
    expenses = "0",
    pension = "0",
    numDirectors = "1",
    studentLoanPlan,
    p11d,
    daysMode,
    weeks,
    daysPerWeek,
    taxYear,
  }: {
    days?: string;
    rate: string;
    dividends: string;
    expenses?: string;
    pension?: string;
    numDirectors?: string;
    studentLoanPlan?: "plan1" | "plan2" | "postgrad";
    p11d?: string;
    daysMode?: "weekly";
    weeks?: string;
    daysPerWeek?: string;
    taxYear: string;
  },
) {
  // Outside IR35 is the default tab — no tab click needed
  await user.selectOptions(
    screen.getByRole("combobox", { name: /tax year/i }),
    taxYear,
  );

  if (numDirectors !== "1") {
    const dirsInput = screen.getByRole("spinbutton", {
      name: /number of directors/i,
    });
    await user.clear(dirsInput);
    await user.type(dirsInput, numDirectors);
  }

  if (daysMode === "weekly") {
    await user.click(
      screen.getByRole("radio", { name: /weeks × days per week/i }),
    );
    const weeksInput = screen.getByRole("spinbutton", {
      name: /weeks per year/i,
    });
    await user.clear(weeksInput);
    await user.type(weeksInput, weeks!);
    const dpwInput = screen.getByRole("spinbutton", { name: /days per week/i });
    await user.clear(dpwInput);
    await user.type(dpwInput, daysPerWeek!);
  } else {
    const daysInput = screen.getByRole("spinbutton", {
      name: /days worked annually/i,
    });
    await user.clear(daysInput);
    await user.type(daysInput, days!);
  }

  const rateInput = screen.getByRole("spinbutton", { name: /daily rate/i });
  await user.clear(rateInput);
  await user.type(rateInput, rate);

  // Always open Expenses to clear the default £1,200 general expenses
  await user.click(screen.getByRole("button", { name: /^expenses$/i }));
  const expensesInput = screen.getByRole("spinbutton", {
    name: /annual expenses/i,
  });
  await user.clear(expensesInput);
  await user.type(expensesInput, expenses);

  if (pension !== "0") {
    const pensionInput = screen.getByRole("spinbutton", {
      name: /annual pension contributions/i,
    });
    await user.clear(pensionInput);
    await user.type(pensionInput, pension);
  }

  const dividendInput = screen.getByRole("spinbutton", {
    name: /annual dividend drawdown/i,
  });
  await user.clear(dividendInput);
  await user.type(dividendInput, dividends);

  if (p11d) {
    await user.click(screen.getByRole("button", { name: /ev company car/i }));
    const p11dInput = screen.getByRole("spinbutton", {
      name: /ev company car p11d value/i,
    });
    await user.clear(p11dInput);
    await user.type(p11dInput, p11d);
  }

  if (studentLoanPlan) {
    await user.click(screen.getByRole("button", { name: /^student loan$/i }));
    const labelMap: Record<string, string> = {
      plan1: "Plan 1",
      plan2: "Plan 2",
      postgrad: "Postgrad Loan",
    };
    await user.click(
      screen.getByRole("checkbox", { name: labelMap[studentLoanPlan] }),
    );
  }
}

// 100 days × £500 = £50,000 gross revenue. Salary £12,564, dividends £25,000. All in basic rate band.
test("outside IR35: basic rate dividends only — 100 days at £500/day with £25,000 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "100",
    rate: "500",
    dividends: "25000",
    taxYear: "2026/27",
  });

  expect(
    screen.getByRole("definition", { name: /gross revenue/i }),
  ).toHaveTextContent("£50,000.00");
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£7,112.84");
  expect(
    screen.getByRole("definition", { name: /retained profits/i }),
  ).toHaveTextContent("£5,323.16");

  expect(
    screen.getByRole("definition", { name: /taxable income/i }),
  ).toHaveTextContent("£37,064.00");
  expect(
    screen.getByRole("definition", { name: /personal allowance/i }),
  ).toHaveTextContent("£12,570.00");

  expect(
    screen.getByRole("definition", { name: /basic rate \(10\.75%\)/i }),
  ).toHaveTextContent("£2,633.11");
  expect(
    screen.getByRole("definition", { name: /higher rate \(35\.75%\)/i }),
  ).toHaveTextContent("£0.00");
  expect(
    screen.getByRole("definition", { name: /additional rate \(39\.35%\)/i }),
  ).toHaveTextContent("£0.00");
  expect(
    screen.getByRole("definition", { name: /total dividend tax/i }),
  ).toHaveTextContent("£2,633.11");

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£34,930.89",
    ),
  ).toBeInTheDocument();
});

// 200 days × £500 = £100,000 gross revenue. Dividends £45,000 — basic + higher rate band.
test("outside IR35: higher rate dividends — 200 days at £500/day with £45,000 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "45000",
    taxYear: "2026/27",
  });

  expect(
    screen.getByRole("definition", { name: /gross revenue/i }),
  ).toHaveTextContent("£100,000.00");
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£19,420.54");
  expect(
    screen.getByRole("definition", { name: /retained profits/i }),
  ).toHaveTextContent("£23,015.46");

  expect(
    screen.getByRole("definition", { name: /taxable income/i }),
  ).toHaveTextContent("£57,064.00");
  expect(
    screen.getByRole("definition", { name: /personal allowance/i }),
  ).toHaveTextContent("£12,570.00");

  expect(
    screen.getByRole("definition", { name: /basic rate \(10\.75%\)/i }),
  ).toHaveTextContent("£3,999.00");
  expect(
    screen.getByRole("definition", { name: /higher rate \(35\.75%\)/i }),
  ).toHaveTextContent("£2,607.61");
  expect(
    screen.getByRole("definition", { name: /additional rate \(39\.35%\)/i }),
  ).toHaveTextContent("£0.00");
  expect(
    screen.getByRole("definition", { name: /total dividend tax/i }),
  ).toHaveTextContent("£6,606.60");

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£50,957.39",
    ),
  ).toBeInTheDocument();
});

// 400 days × £500 = £200,000 gross revenue. Dividends £115,000 — all three bands, personal allowance fully tapered to zero.
test("outside IR35: additional rate with zero personal allowance — 400 days at £500/day with £115,000 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "400",
    rate: "500",
    dividends: "115000",
    taxYear: "2026/27",
  });

  expect(
    screen.getByRole("definition", { name: /gross revenue/i }),
  ).toHaveTextContent("£200,000.00");
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£45,920.54");
  expect(
    screen.getByRole("definition", { name: /retained profits/i }),
  ).toHaveTextContent("£26,515.46");

  expect(
    screen.getByRole("definition", { name: /taxable income/i }),
  ).toHaveTextContent("£127,064.00");
  expect(
    screen.getByRole("definition", { name: /personal allowance/i }),
  ).toHaveTextContent("£0.00");

  expect(
    screen.getByRole("definition", { name: /basic rate \(10\.75%\)/i }),
  ).toHaveTextContent("£3,999.64");
  expect(
    screen.getByRole("definition", { name: /higher rate \(35\.75%\)/i }),
  ).toHaveTextContent("£26,766.03");
  expect(
    screen.getByRole("definition", { name: /additional rate \(39\.35%\)/i }),
  ).toHaveTextContent("£953.84");
  expect(
    screen.getByRole("definition", { name: /total dividend tax/i }),
  ).toHaveTextContent("£31,719.51");

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£93,331.69",
    ),
  ).toBeInTheDocument();
});

// 150 days × £600 = £90,000 gross revenue. Dividends £30,000, expenses £8,000 reduce taxable profit.
test("outside IR35: general expenses reduce corporation tax — 150 days at £600/day with £30,000 dividends and £8,000 expenses in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "150",
    rate: "600",
    dividends: "30000",
    expenses: "8000",
    taxYear: "2026/27",
  });

  expect(
    screen.getByRole("definition", { name: /gross revenue/i }),
  ).toHaveTextContent("£90,000.00");
  expect(
    screen.getByRole("definition", { name: /general expenses/i }),
  ).toHaveTextContent("£8,000.00");
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£14,650.54");
  expect(
    screen.getByRole("definition", { name: /retained profits/i }),
  ).toHaveTextContent("£24,785.46");

  expect(
    screen.getByRole("definition", { name: /basic rate \(10\.75%\)/i }),
  ).toHaveTextContent("£3,170.61");
  expect(
    screen.getByRole("definition", { name: /total dividend tax/i }),
  ).toHaveTextContent("£3,170.61");

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£39,393.39",
    ),
  ).toBeInTheDocument();
});

// 150 days × £600 = £90,000 gross revenue. Dividends £30,000, pension £10,000 reduce taxable profit.
test("outside IR35: pension contributions reduce corporation tax — 150 days at £600/day with £30,000 dividends and £10,000 pension in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "150",
    rate: "600",
    dividends: "30000",
    pension: "10000",
    taxYear: "2026/27",
  });

  expect(
    screen.getByRole("definition", { name: /gross revenue/i }),
  ).toHaveTextContent("£90,000.00");
  expect(
    screen.getByRole("definition", { name: /pension contributions/i }),
  ).toHaveTextContent("£10,000.00");
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£14,120.54");
  expect(
    screen.getByRole("definition", { name: /retained profits/i }),
  ).toHaveTextContent("£23,315.46");

  expect(
    screen.getByRole("definition", { name: /basic rate \(10\.75%\)/i }),
  ).toHaveTextContent("£3,170.61");
  expect(
    screen.getByRole("definition", { name: /total dividend tax/i }),
  ).toHaveTextContent("£3,170.61");

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£39,393.39",
    ),
  ).toBeInTheDocument();
});

// 200 days × £500 = £100,000 gross revenue. Salary £12,564 + dividends £25,000 = £37,564 total income.
// Plan 1 threshold £26,900, repayment 9% of (£37,564 − £26,900) = £959.76.
test("outside IR35: student loan Plan 1 deducted from net pay — 200 days at £500/day with £25,000 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "25000",
    studentLoanPlan: "plan1",
    taxYear: "2026/27",
  });

  expect(screen.getByRole("definition", { name: /plan 1/i })).toHaveTextContent(
    "£959.76",
  );

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£33,971.14",
    ),
  ).toBeInTheDocument();
});

// 200 days × £500 = £100,000 gross revenue. Salary £12,564 + dividends £25,000 = £37,564 total income.
// Plan 2 threshold £29,385, repayment 9% of (£37,564 − £29,385) = £736.11.
test("outside IR35: student loan Plan 2 deducted from net pay — 200 days at £500/day with £25,000 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "25000",
    studentLoanPlan: "plan2",
    taxYear: "2026/27",
  });

  expect(screen.getByRole("definition", { name: /plan 2/i })).toHaveTextContent(
    "£736.11",
  );

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£34,194.79",
    ),
  ).toBeInTheDocument();
});

// 200 days × £500 = £100,000 gross revenue. 2 directors, salary £12,564 each, dividends £20,000 each.
// Dividends split evenly — each director pays basic rate only. Net pay per director £30,468.40.
test("outside IR35: two directors split dividends evenly — 200 days at £500/day with £20,000 dividends per director in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "20000",
    numDirectors: "2",
    taxYear: "2026/27",
  });

  expect(
    screen.getByRole("definition", { name: /gross revenue/i }),
  ).toHaveTextContent("£100,000.00");
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£16,091.08");
  expect(
    screen.getByRole("definition", { name: /retained profits/i }),
  ).toHaveTextContent("£18,780.92");

  const dir1Tax = within(
    screen.getByRole("region", { name: /director 1 dividend tax/i }),
  );
  expect(
    dir1Tax.getByRole("definition", { name: /basic rate \(10\.75%\)/i }),
  ).toHaveTextContent("£2,095.61");
  expect(
    dir1Tax.getByRole("definition", { name: /total dividend tax/i }),
  ).toHaveTextContent("£2,095.61");

  expect(
    within(
      screen.getByRole("region", { name: "Director 1 net pay" }),
    ).getByText("£30,468.40"),
  ).toBeInTheDocument();
  expect(
    within(
      screen.getByRole("region", { name: "Director 2 net pay" }),
    ).getByText("£30,468.40"),
  ).toBeInTheDocument();
  expect(
    within(screen.getByRole("region", { name: "Combined net pay" })).getByText(
      "£60,936.79",
    ),
  ).toBeInTheDocument();
});

// 40 weeks × 5 days = 200 days × £500 = £100,000 gross revenue. Tests the weekly days-mode UI path.
test("outside IR35: weekly days mode — 40 weeks × 5 days at £500/day with £25,000 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    daysMode: "weekly",
    weeks: "40",
    daysPerWeek: "5",
    rate: "500",
    taxYear: "2026/27",
    dividends: "25000",
  });

  expect(
    screen.getByRole("definition", { name: /gross revenue/i }),
  ).toHaveTextContent("£100,000.00");
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£19,420.54");
  expect(
    screen.getByRole("definition", { name: /retained profits/i }),
  ).toHaveTextContent("£43,015.46");

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£34,930.89",
    ),
  ).toBeInTheDocument();
});

// 500 days × £600 = £300,000 gross revenue. Profit £287,436 — above £250,000 so flat 25% corporation tax applies.
test("outside IR35: corporation tax full rate — 500 days at £600/day with £25,000 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "500",
    rate: "600",
    dividends: "25000",
    taxYear: "2026/27",
  });

  expect(
    screen.getByRole("definition", { name: /gross revenue/i }),
  ).toHaveTextContent("£300,000.00");
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£71,859.00");
  expect(
    screen.getByRole("definition", { name: /retained profits/i }),
  ).toHaveTextContent("£190,577.00");

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£34,930.89",
    ),
  ).toBeInTheDocument();
});

// 130 days × £500 = £65,000 gross revenue. Profit £52,436 — just above the £50,000 small profits threshold,
// so marginal relief applies rather than the 19% flat rate.
test("outside IR35: corporation tax marginal relief boundary — 130 days at £500/day with £10,000 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "130",
    rate: "500",
    dividends: "10000",
    taxYear: "2026/27",
  });

  expect(
    screen.getByRole("definition", { name: /gross revenue/i }),
  ).toHaveTextContent("£65,000.00");
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£10,145.54");
  expect(
    screen.getByRole("definition", { name: /retained profits/i }),
  ).toHaveTextContent("£32,290.46");

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£21,543.40",
    ),
  ).toBeInTheDocument();
});

// 200 days × £500 = £100,000 gross revenue. Dividends £20,000. P11D £20,000 → BiK value £800 (4%).
// BiK is employment income, so it stacks on the £12,564 salary: £6 uses the rest of the personal
// allowance and £794 is taxed at basic rate (£158.80). The £6 of dividends that lose allowance
// cover are taxed at 10.75% (£0.65).
test("outside IR35: EV BiK within basic rate band — 200 days at £500/day, £20,000 dividends, £20,000 P11D in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "20000",
    p11d: "20000",
    taxYear: "2026/27",
  });

  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£19,420.54");
  expect(
    screen.getByRole("definition", { name: /retained profits/i }),
  ).toHaveTextContent("£47,895.46");

  expect(
    screen.getByRole("definition", { name: /bik value/i }),
  ).toHaveTextContent("£800.00");
  expect(
    screen.getByRole("definition", { name: /income tax on bik/i }),
  ).toHaveTextContent("£158.80");
  expect(
    screen.getByRole("definition", { name: /class 1a ni/i }),
  ).toHaveTextContent("£120.00");

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£30,308.95",
    ),
  ).toBeInTheDocument();
});

// 200 days × £500 = £100,000 gross revenue. Dividends £20,000. P11D £1,000,000 → BiK value £40,000 (4%).
// BiK stacks on salary (£12,564): £6 personal allowance, £37,700 at 20%, £2,294 at 40% = £8,457.60.
// Salary + BiK already exceeds £50,270 so all taxable dividends are pushed into the higher rate band,
// triggering an additional dividend tax adjustment.
test("outside IR35: EV BiK spanning higher rate with dividend tax adjustment — 200 days at £500/day, £20,000 dividends, £1,000,000 P11D in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "20000",
    p11d: "1000000",
    taxYear: "2026/27",
  });

  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£19,420.54");
  expect(
    screen.getByRole("definition", { name: /retained profits/i }),
  ).toHaveTextContent("£42,015.46");

  expect(
    screen.getByRole("definition", { name: /bik value/i }),
  ).toHaveTextContent("£40,000.00");
  expect(
    screen.getByRole("definition", { name: /income tax on bik/i }),
  ).toHaveTextContent("£8,457.60");
  expect(
    screen.getByRole("definition", { name: /additional dividend tax/i }),
  ).toHaveTextContent("£4,875.65");
  expect(
    screen.getByRole("definition", { name: /class 1a ni/i }),
  ).toHaveTextContent("£6,000.00");

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£17,135.15",
    ),
  ).toBeInTheDocument();
});

// 200 days × £700 = £140,000 gross revenue. Salary £12,564, dividends £90,000.
// Total income £102,564 — above £100,000 taper threshold — PA reduces from £12,570 to £11,288.
// Dividends span both basic and higher rate bands.
test("outside IR35: partial personal allowance taper — 200 days at £700/day with £90,000 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "700",
    dividends: "90000",
    taxYear: "2026/27",
  });

  expect(
    screen.getByRole("definition", { name: /gross revenue/i }),
  ).toHaveTextContent("£140,000.00");
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£30,020.54");
  expect(
    screen.getByRole("definition", { name: /retained profits/i }),
  ).toHaveTextContent("£7,415.46");

  expect(
    screen.getByRole("definition", { name: /taxable income/i }),
  ).toHaveTextContent("£102,064.00");
  expect(
    screen.getByRole("definition", { name: /personal allowance/i }),
  ).toHaveTextContent("£11,288.00");

  expect(
    screen.getByRole("definition", { name: /basic rate \(10\.75%\)/i }),
  ).toHaveTextContent("£3,999.64");
  expect(
    screen.getByRole("definition", { name: /higher rate \(35\.75%\)/i }),
  ).toHaveTextContent("£18,695.10");
  expect(
    screen.getByRole("definition", { name: /additional rate \(39\.35%\)/i }),
  ).toHaveTextContent("£0.00");
  expect(
    screen.getByRole("definition", { name: /total dividend tax/i }),
  ).toHaveTextContent("£22,694.75");

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£79,614.05",
    ),
  ).toBeInTheDocument();
});

// 100 days × £500 = £50,000 gross revenue. Same scenario as the first test but in 2025/26.
// Dividend tax rates differ: 8.75% basic (vs 10.75%), 33.75% higher (vs 35.75%).
test("outside IR35: 2025/26 tax year applies lower dividend rates — 100 days at £500/day with £25,000 dividends", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "100",
    rate: "500",
    dividends: "25000",
    taxYear: "2025/26",
  });

  expect(
    screen.getByRole("definition", { name: /gross revenue/i }),
  ).toHaveTextContent("£50,000.00");
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£7,112.84");

  expect(
    screen.getByRole("definition", { name: /basic rate \(8\.75%\)/i }),
  ).toHaveTextContent("£2,143.22");
  expect(
    screen.getByRole("definition", { name: /higher rate \(33\.75%\)/i }),
  ).toHaveTextContent("£0.00");
  expect(
    screen.getByRole("definition", { name: /total dividend tax/i }),
  ).toHaveTextContent("£2,143.22");

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£35,420.78",
    ),
  ).toBeInTheDocument();
});

// 200 days × £500 = £100,000 gross revenue. Two directors, dividends £25,000 each.
// Director 1 has Plan 1 (threshold £26,900), Director 2 has Plan 2 (threshold £29,385).
// Tests per-director student loan display and independent repayment calculation.
test("outside IR35: two directors with per-director student loan plans — 200 days at £500/day with £25,000 dividends each in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "25000",
    numDirectors: "2",
    taxYear: "2026/27",
  });

  await user.click(screen.getByRole("button", { name: /^student loan$/i }));
  // 3 checkboxes per director (Plan 1, Plan 2, Postgrad Loan), in order
  const allCheckboxes = screen.getAllByRole("checkbox");
  await user.click(allCheckboxes[0]); // Director 1 Plan 1
  await user.click(allCheckboxes[4]); // Director 2 Plan 2

  expect(
    screen.getByRole("definition", { name: /gross revenue/i }),
  ).toHaveTextContent("£100,000.00");
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£16,091.08");

  expect(
    screen.getByRole("definition", { name: /director 1 \(plan 1\)/i }),
  ).toHaveTextContent("£959.76");
  expect(
    screen.getByRole("definition", { name: /director 2 \(plan 2\)/i }),
  ).toHaveTextContent("£736.11");

  expect(
    within(
      screen.getByRole("region", { name: "Director 1 net pay" }),
    ).getByText("£33,971.14"),
  ).toBeInTheDocument();
  expect(
    within(
      screen.getByRole("region", { name: "Director 2 net pay" }),
    ).getByText("£34,194.79"),
  ).toBeInTheDocument();
  expect(
    within(screen.getByRole("region", { name: "Combined net pay" })).getByText(
      "£68,165.92",
    ),
  ).toBeInTheDocument();
});

// O-1: Switch from weekly mode to annual mode and back — annual days input reappears.
// 46 weeks × 5 days = 230 days, then switch back to annual to confirm the direct days input returns.
test("outside IR35: days mode toggle — switch to weekly then back to annual restores direct days input", async () => {
  const user = userEvent.setup();
  render(<Home />);

  // Switch to weekly mode
  await user.click(
    screen.getByRole("radio", { name: /weeks × days per week/i }),
  );

  // Weekly inputs are now visible, annual input is gone
  expect(
    screen.queryByRole("spinbutton", { name: /days worked annually/i }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole("spinbutton", { name: /weeks per year/i }),
  ).toBeInTheDocument();

  // Switch back to annual mode
  await user.click(screen.getByRole("radio", { name: /annual days/i }));

  // Annual input is back, weekly inputs are gone
  expect(
    screen.getByRole("spinbutton", { name: /days worked annually/i }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("spinbutton", { name: /weeks per year/i }),
  ).not.toBeInTheDocument();
});

// O-2: "Efficient" button sets salary to tax-efficient value £12,564.
// Start with a non-default salary, click Efficient, confirm the field updates.
test("outside IR35: Efficient button sets salary to tax-efficient value in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.selectOptions(
    screen.getByRole("combobox", { name: /tax year/i }),
    "2026/27",
  );

  const salaryInput = screen.getByRole("spinbutton", {
    name: /annual salary drawdown/i,
  });
  await user.clear(salaryInput);
  await user.type(salaryInput, "5000");

  // The salary Efficient button is the first one; dividend Efficient is after it
  const [salaryEfficient] = screen.getAllByRole("button", {
    name: /^efficient$/i,
  });
  await user.click(salaryEfficient);

  expect(salaryInput).toHaveValue(12564);
});

// O-3: "Efficient" dividend button sets dividend to the maximum within the basic rate band.
// With max salary (£12,564) in 2026/27: higher rate threshold = £12,570 + £37,700 = £50,270.
// Max efficient dividend = £50,270 − £12,564 = £37,706.
test("outside IR35: Efficient button sets dividend to basic rate ceiling in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.selectOptions(
    screen.getByRole("combobox", { name: /tax year/i }),
    "2026/27",
  );

  const efficientButtons = screen.getAllByRole("button", {
    name: /^efficient$/i,
  });
  await user.click(efficientButtons[efficientButtons.length - 1]);

  const dividendInput = screen.getByRole("spinbutton", {
    name: /annual dividend drawdown/i,
  });
  // Max efficient = (£12,570 + £37,700 − £12,564) = £37,706
  expect(dividendInput).toHaveValue(37706);
});

// O-4: "All" dividend button draws all available profit as dividends.
// 200 days × £500 = £100k gross. Profit after salary £12,564 = £87,436.
// Corp tax (marginal relief) ≈ £19,420.54. Max dividend = £87,436 − £19,421 ≈ £68,015.46.
// The field value should match the displayed maximum.
test("outside IR35: All button sets dividend to maximum available in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.selectOptions(
    screen.getByRole("combobox", { name: /tax year/i }),
    "2026/27",
  );

  const daysInput = screen.getByRole("spinbutton", {
    name: /days worked annually/i,
  });
  await user.clear(daysInput);
  await user.type(daysInput, "200");

  const rateInput = screen.getByRole("spinbutton", { name: /daily rate/i });
  await user.clear(rateInput);
  await user.type(rateInput, "500");

  await user.click(screen.getByRole("button", { name: /^expenses$/i }));
  const expensesInput = screen.getByRole("spinbutton", {
    name: /annual expenses/i,
  });
  await user.clear(expensesInput);
  await user.type(expensesInput, "0");

  await user.click(screen.getByRole("button", { name: /^all$/i }));

  const dividendInput = screen.getByRole("spinbutton", {
    name: /annual dividend drawdown/i,
  });
  // After clicking All, dividend should equal the displayed maximum (£68,015.46)
  expect(dividendInput).toHaveValue(68015.46);
});

// O-6: 2022/23 uses flat 19% corporation tax for all profits (no marginal relief).
// 200 days × £500 = £100,000. Profit after salary £12,564 = £87,436. Corp tax: 19% × £87,436 = £16,612.84.
// In 2026/27 the same scenario attracts marginal relief (£19,420.54), so the year selection matters.
// Using 2 directors to also cover the StatCard non-accent variant (numDirs > 1 path).
test("outside IR35: 2022/23 flat 19% corporation tax — 200 days at £500/day with £25,000 dividends", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "25000",
    taxYear: "2022/23",
  });

  expect(
    screen.getByRole("definition", { name: /gross revenue/i }),
  ).toHaveTextContent("£100,000.00");
  // Flat 19%: profit = £100,000 − £12,564 = £87,436. Corp tax = £87,436 × 0.19 = £16,612.84
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£16,612.84");

  // Basic dividend rate for 2022/23 is 8.75%; dividend-free allowance is £2,000 (vs £500 in later years)
  expect(
    screen.getByRole("definition", { name: /basic rate \(8\.75%\)/i }),
  ).toHaveTextContent("£2,011.97");
  expect(
    screen.getByRole("definition", { name: /total dividend tax/i }),
  ).toHaveTextContent("£2,011.97");
});

// 200 days × £500 = £100,000 gross revenue. Two directors, dividends £20,000 each.
// Director 1 has P11D £50,000 → BiK value £2,000 (4%). Director 2 has no company car.
// Tests per-director BiK rendering (only Director 1's section appears in the EV BiK card).
// BiK stays below the higher rate threshold so no dividend tax adjustment is triggered.
test("outside IR35: two directors — one with EV BiK, one without — 200 days at £500/day with £20,000 dividends each in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "20000",
    numDirectors: "2",
    taxYear: "2026/27",
  });

  await user.click(screen.getByRole("button", { name: /ev company car/i }));
  const p11dDir1 = screen.getByRole("spinbutton", {
    name: /director 1 ev p11d value/i,
  });
  await user.clear(p11dDir1);
  await user.type(p11dDir1, "50000");

  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£16,091.08");
  expect(
    screen.getByRole("definition", { name: /retained profits/i }),
  ).toHaveTextContent("£18,480.92");

  expect(
    screen.getByRole("definition", { name: /bik value/i }),
  ).toHaveTextContent("£2,000.00");
  expect(
    screen.getByRole("definition", { name: /income tax on bik/i }),
  ).toHaveTextContent("£398.80");
  expect(
    screen.getByRole("definition", { name: /class 1a ni/i }),
  ).toHaveTextContent("£300.00");

  expect(
    within(
      screen.getByRole("region", { name: "Director 1 net pay" }),
    ).getByText("£30,068.95"),
  ).toBeInTheDocument();
  expect(
    within(
      screen.getByRole("region", { name: "Director 2 net pay" }),
    ).getByText("£30,468.40"),
  ).toBeInTheDocument();
  expect(
    within(screen.getByRole("region", { name: "Combined net pay" })).getByText(
      "£60,537.35",
    ),
  ).toBeInTheDocument();
});

// 200 days × £500 = £100,000 gross revenue. Dividends £25,000. P11D £3,000,000 → BiK value £120,000 (4%).
// BiK spans across all three income tax bands (basic, higher, additional above £125,140).
// Total income £157,564 removes the personal allowance: £37,700 at 20% + £87,440 at 40% + £7,424 at 45% = £45,856.80.
// The income tax on BiK alone exceeds take-home pay, producing a negative net pay figure.
test("outside IR35: EV BiK spanning into additional rate band — 200 days at £500/day, £25,000 dividends, £3,000,000 P11D in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "25000",
    p11d: "3000000",
    taxYear: "2026/27",
  });

  expect(
    screen.getByRole("definition", { name: /bik value/i }),
  ).toHaveTextContent("£120,000.00");
  expect(
    screen.getByRole("definition", { name: /income tax on bik/i }),
  ).toHaveTextContent("£45,856.80");
  expect(
    screen.getByRole("definition", { name: /additional dividend tax/i }),
  ).toHaveTextContent("£7,007.65");
  expect(
    screen.getByRole("definition", { name: /class 1a ni/i }),
  ).toHaveTextContent("£18,000.00");

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£-17,933.55",
    ),
  ).toBeInTheDocument();
});

// 200 days × £500 = £100,000 gross revenue. Two directors, dividends £20,000 each.
// Director 1 P11D £1,000,000 → BiK value £40,000 (4%). Total income + BiK crosses higher rate
// threshold, triggering an additional dividend tax adjustment row for Director 1.
// Covers the multi-director BiK adjustment branch in ResultsSection.
test("outside IR35: two directors — Director 1 BiK triggers dividend tax adjustment — 200 days at £500/day with £20,000 dividends each in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "20000",
    numDirectors: "2",
    taxYear: "2026/27",
  });

  await user.click(screen.getByRole("button", { name: /ev company car/i }));
  const p11dDir1 = screen.getByRole("spinbutton", {
    name: /director 1 ev p11d value/i,
  });
  await user.clear(p11dDir1);
  await user.type(p11dDir1, "1000000");

  expect(
    screen.getByRole("definition", { name: /bik value/i }),
  ).toHaveTextContent("£40,000.00");
  expect(
    screen.getByRole("definition", { name: /additional dividend tax/i }),
  ).toBeInTheDocument();
});

// 100 days × £500 = £50,000 gross revenue. WFH allowance = £6 × 52 weeks = £312 (1 director).
// Profit = £50,000 − £12,564 − £312 = £37,124. Corp tax at flat 19% = £7,053.56
// (below £50k small profits threshold). Without WFH corp tax = £7,112.84.
// Net pay = salary + dividends − dividend tax + WFH allowance = £35,242.89.
test("outside IR35: WFH allowance checkbox adds £312 expenses, reduces corporation tax, and increases net pay — 100 days at £500/day in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "100",
    rate: "500",
    dividends: "25000",
    taxYear: "2026/27",
  });

  await user.click(
    screen.getByRole("checkbox", { name: /work from home allowance/i }),
  );

  expect(
    screen.getByRole("definition", { name: /general expenses/i }),
  ).toHaveTextContent("£312.00");
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£7,053.56");
  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£35,242.89",
    ),
  ).toBeInTheDocument();
});

// Per-director salary mode: 2 directors, Director 1 £12,564, Director 2 £8,000.
// 200 days × £500 = £100,000 revenue. Total salary £20,564 reduces corp tax base.
// Director 1 uses full PA so more dividends taxed at 0%; Director 2 has less PA headroom.
// Net pays should differ even though dividends are the same.
test("outside IR35: per-director salary mode — two directors with different salaries produce different net pays — 200 days at £500/day in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "25000",
    numDirectors: "2",
    taxYear: "2026/27",
  });

  // Switch to per-director salary mode
  await user.click(screen.getByRole("radio", { name: /per director/i }));

  const salary1 = screen.getByRole("spinbutton", {
    name: /director 1 annual salary/i,
  });
  await user.clear(salary1);
  await user.type(salary1, "12564");

  const salary2 = screen.getByRole("spinbutton", {
    name: /director 2 annual salary/i,
  });
  await user.clear(salary2);
  await user.type(salary2, "8000");

  // Corp tax: total salary = £20,564, profit = £100,000 - £20,564 = £79,436 (marginal relief)
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£17,300.54");

  // Taxable income differs per director: salary + dividends - dividend allowance
  // Dir 1: £12,564 + £25,000 - £500 = £37,064
  // Dir 2: £8,000 + £25,000 - £500 = £32,500
  expect(
    screen.getByRole("definition", { name: /director 1 taxable income/i }),
  ).toHaveTextContent("£37,064.00");
  expect(
    screen.getByRole("definition", { name: /director 2 taxable income/i }),
  ).toHaveTextContent("£32,500.00");

  // Director 2 has lower salary so more dividend income is above personal allowance → more dividend tax → lower net pay
  const dir1NetPay = within(
    screen.getByRole("region", { name: "Director 1 net pay" }),
  );
  const dir2NetPay = within(
    screen.getByRole("region", { name: "Director 2 net pay" }),
  );
  // Director 1 net pay should be higher (full PA used by salary, more dividends tax-free)
  expect(dir1NetPay.getByText("£34,930.89")).toBeInTheDocument();
  // Director 2 net pay lower (only £8,000 of PA used, more dividends fall above PA → more dividend tax)
  expect(dir2NetPay.getByText("£30,857.53")).toBeInTheDocument();
});

// BiK uses the salary of the director the car is assigned to.
// Director 2 has salary £8,000 (vs £12,564 for Director 1) — BiK value starts within a different
// income tax band, producing a different income tax charge than if Director 1 had the same car.
test("outside IR35: per-director salary — BiK income tax uses assigned director's salary — Director 2 (£8,000 salary) with £500,000 P11D in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "25000",
    numDirectors: "2",
    taxYear: "2026/27",
  });

  // Switch to per-director salary mode
  await user.click(screen.getByRole("radio", { name: /per director/i }));

  const salary2 = screen.getByRole("spinbutton", {
    name: /director 2 annual salary/i,
  });
  await user.clear(salary2);
  await user.type(salary2, "8000");

  // Assign car to Director 2 via the EV company car accordion
  await user.click(screen.getByRole("button", { name: /ev company car/i }));
  const p11dDir2 = screen.getByRole("spinbutton", {
    name: /director 2 ev p11d value/i,
  });
  await user.clear(p11dDir2);
  await user.type(p11dDir2, "500000");

  // BiK value = £500,000 × 4% = £20,000
  expect(
    screen.getByRole("definition", { name: /bik value/i }),
  ).toHaveTextContent("£20,000.00");

  // BiK £20,000 stacks on Director 2's £8,000 salary: £28,000 employment income.
  // £4,570 of BiK uses the rest of the personal allowance; £15,430 at 20% = £3,086
  expect(
    screen.getByRole("definition", { name: /income tax on bik/i }),
  ).toHaveTextContent("£3,086.00");
});

// Salary £9,326 + BiK £3,240 = £12,566, inside the £12,570 personal allowance, so the BiK itself
// bears no income tax. It does use £3,240 of allowance that would otherwise cover dividends:
// £3,238 of dividends at 10.75% + £2 at 35.75% = £348.80 additional dividend tax.
test("outside IR35: BiK covered by unused personal allowance is charged through dividend tax instead — salary £9,326, dividends £37,706, P11D £81,000 in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "37706",
    taxYear: "2026/27",
  });

  // Set salary to £9,326
  const salaryInput = screen.getByRole("spinbutton", {
    name: /annual salary drawdown/i,
  });
  await user.clear(salaryInput);
  await user.type(salaryInput, "9326");

  await user.click(screen.getByRole("button", { name: /ev company car/i }));
  const p11dInput = screen.getByRole("spinbutton", {
    name: /ev company car p11d value/i,
  });
  await user.clear(p11dInput);
  await user.type(p11dInput, "81000");

  // BiK value = £81,000 × 4% = £3,240
  expect(
    screen.getByRole("definition", { name: /bik value/i }),
  ).toHaveTextContent("£3,240.00");

  expect(
    screen.getByRole("definition", { name: /income tax on bik/i }),
  ).toHaveTextContent("£0.00");
  expect(
    screen.getByRole("definition", { name: /additional dividend tax/i }),
  ).toHaveTextContent("£348.80");
});

// Per-director salary mode: Director 1 £9,000, Director 2 £12,564.
// Max tax-efficient dividend hint should reflect the director with the highest salary (Dir2 £12,564).
// Higher salary → less room below the higher rate threshold → lower max efficient dividend.
// Dir2: £50,270 − £12,564 = £37,706 (not Dir1's £41,270).
// The hint on the dividend input label should display £37,706.
test("outside IR35: max tax-efficient dividend hint uses highest salary director — Dir1 £9,000, Dir2 £12,564 in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "400",
    rate: "1000",
    dividends: "0",
    numDirectors: "2",
    taxYear: "2026/27",
  });

  // Switch to per-director salary mode
  await user.click(screen.getByRole("radio", { name: /per director/i }));

  const salary1 = screen.getByRole("spinbutton", {
    name: /director 1 annual salary/i,
  });
  await user.clear(salary1);
  await user.type(salary1, "9000");

  // Director 2 keeps default £12,564

  // The Efficient button sets dividend to maxTaxEfficientDividendPence.
  // It should reflect Dir2 (highest salary £12,564): £50,270 − £12,564 = £37,706
  // NOT Dir1's £41,270.
  const efficientBtns = screen.getAllByRole("button", { name: /^efficient$/i });
  await user.click(efficientBtns[efficientBtns.length - 1]);
  expect(
    screen.getByRole("spinbutton", { name: /annual dividend drawdown/i }),
  ).toHaveValue(37706);
});

// Expenses tooltip: opening the Expenses accordion and focusing the tooltip trigger
// should reveal the tooltip panel with role="tooltip".
test("outside IR35: Annual expenses tooltip is shown when trigger is focused", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /^expenses$/i }));
  await user.hover(
    screen.getByRole("button", { name: "Annual expenses information" }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("outside IR35: Work from home allowance tooltip is shown when trigger is focused", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /^expenses$/i }));
  await user.hover(
    screen.getByRole("button", {
      name: "Work from home allowance information",
    }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("outside IR35: Annual pension contributions tooltip is shown when trigger is focused", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /^expenses$/i }));
  await user.hover(
    screen.getByRole("button", {
      name: "Annual pension contributions information",
    }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("outside IR35: taxable income section tooltips are shown when triggers are focused", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "100",
    rate: "500",
    dividends: "25000",
    taxYear: "2026/27",
  });

  for (const name of [
    "Taxable income information",
    "Personal allowance information",
  ]) {
    await user.hover(screen.getByRole("button", { name }));
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    await user.keyboard("{Escape}");
  }
});

test("outside IR35: company overview tooltips are shown when triggers are focused", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "100",
    rate: "500",
    dividends: "25000",
    expenses: "1200",
    pension: "500",
    taxYear: "2026/27",
  });

  for (const name of [
    "Gross revenue information",
    "General expenses information",
    "Pension contributions information",
    "Corporation tax information",
    "Retained profits information",
  ]) {
    await user.hover(screen.getByRole("button", { name }));
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    await user.keyboard("{Escape}");
  }
});

test("outside IR35: dividend drawdown tooltip is shown when trigger is focused", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.hover(
    screen.getByRole("button", {
      name: "Annual dividend drawdown information",
    }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("outside IR35: salary drawdown tooltip is shown when trigger is focused (single director)", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.selectOptions(
    screen.getByRole("combobox", { name: /tax year/i }),
    "2026/27",
  );
  await user.hover(
    screen.getByRole("button", { name: "Annual salary drawdown information" }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("outside IR35: Student loan plan tooltip is shown when trigger is focused", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /^student loan$/i }));
  await user.hover(
    screen.getByRole("button", { name: "Student loan plan information" }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("outside IR35: EV company car P11D tooltip is shown when trigger is focused", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /^ev company car$/i }));
  await user.hover(
    screen.getByRole("button", {
      name: "EV company car P11D value information",
    }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("outside IR35: daily rate tooltip is shown when trigger is clicked", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.hover(
    screen.getByRole("button", { name: "Daily rate information" }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("outside IR35: number of directors tooltip is shown when trigger is clicked", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.hover(
    screen.getByRole("button", { name: "Number of directors information" }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("outside IR35: total dividend tax tooltip is shown when trigger is clicked", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "600",
    dividends: "30000",
    taxYear: "2026/27",
  });
  await user.hover(
    screen.getByRole("button", { name: "Total dividend tax information" }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("outside IR35: EV BiK results tooltips are shown when triggers are clicked", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /^ev company car$/i }));
  const p11dInput = screen.getByRole("spinbutton", {
    name: /ev company car p11d value/i,
  });
  await user.clear(p11dInput);
  await user.type(p11dInput, "35000");
  for (const name of [
    "BiK value information",
    "Income tax on BiK information",
    "Class 1A NI information",
  ]) {
    await user.hover(screen.getByRole("button", { name }));
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    await user.keyboard("{Escape}");
  }
});

test("outside IR35: student loan repayment tooltip is shown when trigger is clicked", async () => {
  const user = userEvent.setup();
  render(<Home />);
  // salary £12,564 + dividends £30,000 = £42,564 — above Plan 1 threshold of £25,000
  await setupOutsideIR35(user, {
    days: "200",
    rate: "600",
    dividends: "30000",
    taxYear: "2026/27",
    studentLoanPlan: "plan1",
  });
  await user.hover(
    screen.getByRole("button", { name: "Student loan repayment information" }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("outside IR35: net pay tooltip is shown when trigger is clicked", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.hover(screen.getByRole("button", { name: "Net pay information" }));
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

// 100 days × £500 = £50,000 gross revenue. Salary £12,564, no dividends drawn.
// Only income is salary — dividend tax section shows £0.00, net pay equals salary alone.
test("outside IR35: no dividend drawdown — 100 days at £500/day with £0 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "100",
    rate: "500",
    dividends: "0",
    taxYear: "2026/27",
  });

  expect(
    screen.getByRole("definition", { name: /gross revenue/i }),
  ).toHaveTextContent("£50,000.00");
  expect(
    screen.getByRole("definition", { name: /corporation tax/i }),
  ).toHaveTextContent("£7,112.84");
  expect(
    screen.getByRole("definition", { name: /retained profits/i }),
  ).toHaveTextContent("£30,323.16");

  expect(
    screen.getByRole("definition", { name: /total dividend tax/i }),
  ).toHaveTextContent("£0.00");

  expect(
    within(screen.getByRole("region", { name: "Net pay" })).getByText(
      "£12,564.00",
    ),
  ).toBeInTheDocument();
});

// salary £12,564 + dividends £30,000 = £42,564 total income.
// Postgrad threshold £21,000. Above = £21,564. 6% = £1,293.84.
test("outside IR35: postgrad loan deducted from net pay — 180 days at £450/day with £30,000 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "180",
    rate: "450",
    dividends: "30000",
    taxYear: "2026/27",
    studentLoanPlan: "postgrad",
  });

  expect(
    screen.getByRole("definition", { name: /postgrad loan/i }),
  ).toHaveTextContent("£1,293.84");
});

// Salary £20,000 > personal allowance £12,570 → income tax on excess.
// Taxable salary = £7,430. Income tax = £7,430 × 20% = £1,486.00.
// Salary income tax section should appear in results.
test("outside IR35: salary above personal allowance — salary income tax section shown", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "0",
    taxYear: "2026/27",
  });
  // Override default salary to £20,000
  const salaryInput = screen.getByRole("spinbutton", {
    name: /annual salary drawdown/i,
  });
  await user.clear(salaryInput);
  await user.type(salaryInput, "20000");

  expect(
    screen.getByRole("region", { name: /salary income tax/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("definition", { name: /salary income tax/i }),
  ).toHaveTextContent("£1,486.00");
});

// Salary at default £12,564 — below personal allowance £12,570 → no salary income tax section.
test("outside IR35: salary below personal allowance — no salary income tax section", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "0",
    taxYear: "2026/27",
  });

  expect(
    screen.queryByRole("region", { name: /salary income tax/i }),
  ).not.toBeInTheDocument();
});

// 10 days × £500 = £5,000 revenue. Max salary = £5,000 (no expenses).
// Salary input should have max="5000" so entering more triggers browser :invalid state.
test("outside IR35: salary input max equals company revenue when salary would exceed available funds", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "10",
    rate: "500",
    dividends: "0",
    taxYear: "2026/27",
  });

  const salaryInput = screen.getByRole("spinbutton", {
    name: /annual salary drawdown/i,
  });
  expect(salaryInput).toHaveAttribute("max", "5000");
});

// 200 days × £500 = £100,000 gross revenue. Dividends £20,000. P11D £20,000.
// The EV BiK rate rises to 5% in 2027/28 (4% in 2026/27) → BiK value £1,000.
// BiK stacks on the £12,564 salary: £6 personal allowance, £994 at basic rate = £198.80.
// Class 1A NI at 15% = £150.
test("outside IR35: 2027/28 tax year applies the 5% EV BiK rate — 200 days at £500/day, £20,000 dividends, £20,000 P11D", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "20000",
    p11d: "20000",
    taxYear: "2027/28",
  });

  expect(
    screen.getByRole("definition", { name: /bik value/i }),
  ).toHaveTextContent("£1,000.00");
  expect(
    screen.getByRole("definition", { name: /income tax on bik/i }),
  ).toHaveTextContent("£198.80");
  expect(
    screen.getByRole("definition", { name: /class 1a ni/i }),
  ).toHaveTextContent("£150.00");
});

// Salary £12,564 + dividends £25,000 = £37,564 total income.
// Plan 1 threshold is £28,005 in 2027/28, repayment 9% of (£37,564 − £28,005) = £860.31.
test("outside IR35: 2027/28 tax year applies the £28,005 Plan 1 threshold — 200 days at £500/day with £25,000 dividends", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "25000",
    studentLoanPlan: "plan1",
    taxYear: "2027/28",
  });

  expect(screen.getByRole("definition", { name: /plan 1/i })).toHaveTextContent(
    "£860.31",
  );
});

// Salary £12,564 + dividends £25,000 = £37,564 total income.
// Plan 2 threshold is £29,385 in 2027/28, repayment 9% of (£37,564 − £29,385) = £736.11.
test("outside IR35: 2027/28 tax year applies the £29,385 Plan 2 threshold — 200 days at £500/day with £25,000 dividends", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "25000",
    studentLoanPlan: "plan2",
    taxYear: "2027/28",
  });

  expect(screen.getByRole("definition", { name: /plan 2/i })).toHaveTextContent(
    "£736.11",
  );
});

// Salary £12,564, P11D £45,000 → BiK value £1,800 (4%). BiK counts towards the higher rate
// threshold, so the most tax-efficient dividend is £50,270 − £12,564 − £1,800 = £35,906.
test("outside IR35: Efficient button leaves room for the EV BiK below the higher rate threshold — £45,000 P11D in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "400",
    rate: "1000",
    dividends: "0",
    p11d: "45000",
    taxYear: "2026/27",
  });

  const efficientBtns = screen.getAllByRole("button", { name: /^efficient$/i });
  await user.click(efficientBtns[efficientBtns.length - 1]);

  expect(
    screen.getByRole("spinbutton", { name: /annual dividend drawdown/i }),
  ).toHaveValue(35906);
  expect(
    screen.queryByRole("definition", { name: /higher rate \(35\.75%\)/i }),
  ).toHaveTextContent("£0.00");
});

// Salary £12,564 is inside the personal allowance so nothing is deducted through payroll.
// The only tax left to pay through Self Assessment is the £2,633.11 dividend tax: £219.43 a month.
test("outside IR35: tax to set aside shows the Self Assessment bill and a monthly amount — 100 days at £500/day with £25,000 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "100",
    rate: "500",
    dividends: "25000",
    taxYear: "2026/27",
  });

  const setAside = within(
    screen.getByRole("region", { name: "Tax to set aside" }),
  );
  expect(
    setAside.getByRole("definition", {
      name: "Self Assessment tax for the year",
    }),
  ).toHaveTextContent("£2,633.11");
  expect(
    setAside.getByRole("definition", { name: "Set aside each month" }),
  ).toHaveTextContent("£219.43");
});

// Salary £12,564, P11D £81,000 → BiK £3,240, dividends £37,754.
// Income tax on BiK £646.80 + dividend tax £4,016.16 + extra dividend tax caused by BiK £810.65.
test("outside IR35: tax to set aside includes BiK income tax and the extra dividend tax it causes — £81,000 P11D with £37,754 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "230",
    rate: "600",
    dividends: "37754",
    p11d: "81000",
    taxYear: "2026/27",
  });

  const setAside = within(
    screen.getByRole("region", { name: "Tax to set aside" }),
  );
  expect(
    setAside.getByRole("definition", {
      name: "Self Assessment tax for the year",
    }),
  ).toHaveTextContent("£5,473.61");
  expect(
    setAside.getByRole("definition", { name: "Set aside each month" }),
  ).toHaveTextContent("£456.13");
});

// Salary £20,000 has £1,486.00 income tax deducted through payroll before it is paid out,
// so only the dividend tax needs setting aside: (£10,000 − £500) × 10.75% = £1,021.25.
test("outside IR35: tax to set aside leaves out salary income tax already deducted through payroll — £20,000 salary with £10,000 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "10000",
    taxYear: "2026/27",
  });
  const salaryInput = screen.getByRole("spinbutton", {
    name: /annual salary drawdown/i,
  });
  await user.clear(salaryInput);
  await user.type(salaryInput, "20000");

  const setAside = within(
    screen.getByRole("region", { name: "Tax to set aside" }),
  );
  expect(
    setAside.getByRole("definition", {
      name: "Self Assessment tax for the year",
    }),
  ).toHaveTextContent("£1,021.25");
  expect(
    setAside.getByRole("definition", { name: "Set aside each month" }),
  ).toHaveTextContent("£85.10");
});

test("outside IR35: tax to set aside is unchanged by the tax-free WFH allowance — 100 days at £500/day with £25,000 dividends in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "100",
    rate: "500",
    dividends: "25000",
    taxYear: "2026/27",
  });

  await user.click(
    screen.getByRole("checkbox", { name: /work from home allowance/i }),
  );

  expect(
    within(screen.getByRole("region", { name: "Tax to set aside" })).getByRole(
      "definition",
      { name: "Self Assessment tax for the year" },
    ),
  ).toHaveTextContent("£2,633.11");
});

// Two directors, dividends £25,000 each: £2,633.11 dividend tax each.
// Director 1 also repays £959.76 on Plan 1, so sets aside £3,592.87 a year against £2,633.11.
test("outside IR35: tax to set aside is shown per director and combined — two directors, Director 1 on Plan 1, £25,000 dividends each in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupOutsideIR35(user, {
    days: "200",
    rate: "500",
    dividends: "25000",
    numDirectors: "2",
    taxYear: "2026/27",
  });

  await user.click(screen.getByRole("button", { name: /^student loan$/i }));
  await user.click(screen.getAllByRole("checkbox", { name: "Plan 1" })[0]);

  const setAside = within(
    screen.getByRole("region", { name: "Tax to set aside" }),
  );
  expect(
    setAside.getByRole("definition", {
      name: "Director 1 set aside each month",
    }),
  ).toHaveTextContent("£299.41");
  expect(
    setAside.getByRole("definition", {
      name: "Director 2 set aside each month",
    }),
  ).toHaveTextContent("£219.43");
  expect(
    setAside.getByRole("definition", { name: "Combined set aside each month" }),
  ).toHaveTextContent("£518.83");
  expect(
    setAside.getByRole("definition", {
      name: "Combined Self Assessment tax for the year",
    }),
  ).toHaveTextContent("£6,225.98");
});

test("outside IR35: tax to set aside tooltip is shown when trigger is hovered", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.hover(
    screen.getByRole("button", { name: "Tax to set aside information" }),
  );
  expect(await screen.findByRole("tooltip")).toHaveTextContent(
    /not deducted from your payslip/i,
  );
});
