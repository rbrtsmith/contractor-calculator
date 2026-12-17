import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "./page";

async function setupInsideIR35(
  user: ReturnType<typeof userEvent.setup>,
  {
    days,
    rate,
    expenses = "0",
    pension = "0",
    studentLoanPlan,
  }: {
    days: string;
    rate: string;
    expenses?: string;
    pension?: string;
    studentLoanPlan?: "plan1" | "plan2";
  },
) {
  await user.click(screen.getByRole("button", { name: /inside ir35/i }));
  await user.selectOptions(
    screen.getByRole("combobox", { name: /tax year/i }),
    "2026/27",
  );

  const daysInput = screen.getByRole("spinbutton", {
    name: /days worked annually/i,
  });
  await user.clear(daysInput);
  await user.type(daysInput, days);

  const rateInput = screen.getByRole("spinbutton", { name: /daily rate/i });
  await user.clear(rateInput);
  await user.type(rateInput, rate);

  await user.click(screen.getByRole("button", { name: /^expenses$/i }));

  const expensesInput = screen.getByRole("spinbutton", {
    name: /annual allowable expenses/i,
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

// 100 days × £250 = £25,000 gross. Gross salary £22,294.37 — basic rate band only.
test("inside IR35: basic rate only — 100 days at £250/day in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupInsideIR35(user, { days: "100", rate: "250" });

  expect(
    screen.getByRole("definition", { name: /gross contract value/i }),
  ).toHaveTextContent("£25,000.00");
  expect(
    screen.getByRole("definition", { name: /employer ni/i }),
  ).toHaveTextContent("£2,594.16");
  expect(
    screen.getByRole("definition", { name: /gross paye salary/i }),
  ).toHaveTextContent("£22,294.37");

  expect(
    screen.getByRole("definition", { name: /basic \(20%\)/i }),
  ).toHaveTextContent("£1,944.87");
  expect(
    screen.getByRole("definition", { name: /higher \(40%\)/i }),
  ).toHaveTextContent("£0.00");
  expect(
    screen.getByRole("definition", { name: /additional \(45%\)/i }),
  ).toHaveTextContent("£0.00");
  expect(
    screen.getByRole("definition", { name: /total income tax/i }),
  ).toHaveTextContent("£1,944.87");

  expect(
    screen.getByRole("definition", { name: /employee ni/i }),
  ).toHaveTextContent("£777.95");

  expect(
    within(
      screen.getByRole("region", { name: /net take-home pay/i }),
    ).getByText("£19,571.55"),
  ).toBeInTheDocument();
});

// 180 days × £450 = £81,000 gross. Gross salary £70,779.22 — basic + higher rate, full personal allowance.
test("inside IR35: higher rate with full personal allowance — 180 days at £450/day in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupInsideIR35(user, { days: "180", rate: "450" });

  expect(
    screen.getByRole("definition", { name: /gross contract value/i }),
  ).toHaveTextContent("£81,000.00");
  expect(
    screen.getByRole("definition", { name: /employer ni/i }),
  ).toHaveTextContent("£9,866.88");
  expect(
    screen.getByRole("definition", { name: /gross paye salary/i }),
  ).toHaveTextContent("£70,779.22");

  expect(
    screen.getByRole("definition", { name: /basic \(20%\)/i }),
  ).toHaveTextContent("£7,540.00");
  expect(
    screen.getByRole("definition", { name: /higher \(40%\)/i }),
  ).toHaveTextContent("£8,203.69");
  expect(
    screen.getByRole("definition", { name: /additional \(45%\)/i }),
  ).toHaveTextContent("£0.00");
  expect(
    screen.getByRole("definition", { name: /total income tax/i }),
  ).toHaveTextContent("£15,743.69");

  expect(
    screen.getByRole("definition", { name: /employee ni/i }),
  ).toHaveTextContent("£3,426.18");

  expect(
    within(
      screen.getByRole("region", { name: /net take-home pay/i }),
    ).getByText("£51,609.35"),
  ).toBeInTheDocument();
});

// 200 days × £600 = £120,000 gross. Gross salary £104,545.45 — higher rate, personal allowance tapered from £12,570 to £10,297.27.
test("inside IR35: higher rate with tapered personal allowance — 200 days at £600/day in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupInsideIR35(user, { days: "200", rate: "600" });

  expect(
    screen.getByRole("definition", { name: /gross contract value/i }),
  ).toHaveTextContent("£120,000.00");
  expect(
    screen.getByRole("definition", { name: /employer ni/i }),
  ).toHaveTextContent("£14,931.82");
  expect(
    screen.getByRole("definition", { name: /gross paye salary/i }),
  ).toHaveTextContent("£104,545.45");

  expect(
    screen.getByRole("definition", { name: /basic \(20%\)/i }),
  ).toHaveTextContent("£7,994.55");
  expect(
    screen.getByRole("definition", { name: /higher \(40%\)/i }),
  ).toHaveTextContent("£21,710.18");
  expect(
    screen.getByRole("definition", { name: /additional \(45%\)/i }),
  ).toHaveTextContent("£0.00");
  expect(
    screen.getByRole("definition", { name: /total income tax/i }),
  ).toHaveTextContent("£29,704.73");

  expect(
    screen.getByRole("definition", { name: /employee ni/i }),
  ).toHaveTextContent("£4,101.51");

  expect(
    within(
      screen.getByRole("region", { name: /net take-home pay/i }),
    ).getByText("£70,739.22"),
  ).toBeInTheDocument();
});

// 240 days × £650 = £156,000 gross. Gross salary £135,714.29 — all three rate bands, personal allowance fully tapered to zero.
test("inside IR35: additional rate with zero personal allowance — 240 days at £650/day in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupInsideIR35(user, { days: "240", rate: "650" });

  expect(
    screen.getByRole("definition", { name: /gross contract value/i }),
  ).toHaveTextContent("£156,000.00");
  expect(
    screen.getByRole("definition", { name: /employer ni/i }),
  ).toHaveTextContent("£19,607.14");
  expect(
    screen.getByRole("definition", { name: /gross paye salary/i }),
  ).toHaveTextContent("£135,714.29");

  expect(
    screen.getByRole("definition", { name: /basic \(20%\)/i }),
  ).toHaveTextContent("£10,054.00");
  expect(
    screen.getByRole("definition", { name: /higher \(40%\)/i }),
  ).toHaveTextContent("£29,948.00");
  expect(
    screen.getByRole("definition", { name: /additional \(45%\)/i }),
  ).toHaveTextContent("£4,758.43");
  expect(
    screen.getByRole("definition", { name: /total income tax/i }),
  ).toHaveTextContent("£44,760.43");

  expect(
    screen.getByRole("definition", { name: /employee ni/i }),
  ).toHaveTextContent("£4,724.89");

  expect(
    within(
      screen.getByRole("region", { name: /net take-home pay/i }),
    ).getByText("£86,228.97"),
  ).toBeInTheDocument();
});

// 150 days × £400 = £60,000 gross with £5,000 allowable expenses. Net after deductions £55,000.
test("inside IR35: allowable expenses reduce gross contract value — 150 days at £400/day with £5,000 expenses in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupInsideIR35(user, { days: "150", rate: "400", expenses: "5000" });

  expect(
    screen.getByRole("definition", { name: /gross contract value/i }),
  ).toHaveTextContent("£60,000.00");
  expect(
    screen.getByRole("definition", { name: /allowable expenses/i }),
  ).toHaveTextContent("£5,000.00");
  expect(
    screen.getByRole("definition", { name: /employer ni/i }),
  ).toHaveTextContent("£6,490.26");
  expect(
    screen.getByRole("definition", { name: /gross paye salary/i }),
  ).toHaveTextContent("£48,268.40");

  expect(
    screen.getByRole("definition", { name: /total income tax/i }),
  ).toHaveTextContent("£7,139.68");
  expect(
    screen.getByRole("definition", { name: /employee ni/i }),
  ).toHaveTextContent("£2,855.87");

  expect(
    within(
      screen.getByRole("region", { name: /net take-home pay/i }),
    ).getByText("£38,272.85"),
  ).toBeInTheDocument();
});

// 180 days × £450 = £81,000 gross with £10,000 pension. Net after deductions £71,000.
test("inside IR35: pension contributions reduce gross contract value — 180 days at £450/day with £10,000 pension in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupInsideIR35(user, { days: "180", rate: "450", pension: "10000" });

  expect(
    screen.getByRole("definition", { name: /gross contract value/i }),
  ).toHaveTextContent("£81,000.00");
  expect(
    screen.getByRole("definition", { name: /pension contributions/i }),
  ).toHaveTextContent("£10,000.00");
  expect(
    screen.getByRole("definition", { name: /employer ni/i }),
  ).toHaveTextContent("£8,568.18");
  expect(
    screen.getByRole("definition", { name: /gross paye salary/i }),
  ).toHaveTextContent("£62,121.21");

  expect(
    screen.getByRole("definition", { name: /total income tax/i }),
  ).toHaveTextContent("£12,280.48");
  expect(
    screen.getByRole("definition", { name: /employee ni/i }),
  ).toHaveTextContent("£3,253.02");

  expect(
    within(
      screen.getByRole("region", { name: /net take-home pay/i }),
    ).getByText("£46,587.70"),
  ).toBeInTheDocument();
});

// 180 days × £450 = £81,000 gross. Gross salary £70,779.22, Plan 1 threshold £26,900, repayment 9% of excess.
test("inside IR35: student loan Plan 1 deducted from net pay — 180 days at £450/day in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupInsideIR35(user, {
    days: "180",
    rate: "450",
    studentLoanPlan: "plan1",
  });

  expect(screen.getByRole("definition", { name: /plan 1/i })).toHaveTextContent(
    "£3,949.13",
  );

  expect(
    within(
      screen.getByRole("region", { name: /net take-home pay/i }),
    ).getByText("£47,660.22"),
  ).toBeInTheDocument();
});

// I-1: Weekly mode — 46 weeks × 5 days = 230 days × £250/day = £57,500 gross.
// Gross salary £50,432.90 — calculation must match what annual 230 days produces.
test("inside IR35: weekly days mode — 46 weeks × 5 days at £250/day matches annual 230-day calculation in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /inside ir35/i }));
  await user.selectOptions(
    screen.getByRole("combobox", { name: /tax year/i }),
    "2026/27",
  );

  // Switch to weekly mode
  await user.click(
    screen.getByRole("radio", { name: /weeks × days per week/i }),
  );

  const weeksInput = screen.getByRole("spinbutton", {
    name: /weeks per year/i,
  });
  await user.clear(weeksInput);
  await user.type(weeksInput, "46");

  const dpwInput = screen.getByRole("spinbutton", { name: /days per week/i });
  await user.clear(dpwInput);
  await user.type(dpwInput, "5");

  const rateInput = screen.getByRole("spinbutton", { name: /daily rate/i });
  await user.clear(rateInput);
  await user.type(rateInput, "250");

  await user.click(screen.getByRole("button", { name: /^expenses$/i }));
  const expensesInput = screen.getByRole("spinbutton", {
    name: /annual allowable expenses/i,
  });
  await user.clear(expensesInput);
  await user.type(expensesInput, "0");

  // 46 × 5 = 230 days × £250 = £57,500 gross contract value
  expect(
    screen.getByRole("definition", { name: /gross contract value/i }),
  ).toHaveTextContent("£57,500.00");

  // Gross salary after employer NI deduction (same as 230-day annual path)
  expect(
    screen.getByRole("definition", { name: /gross paye salary/i }),
  ).toHaveTextContent("£50,432.90");
});

// 180 days × £450 = £81,000 gross. Gross salary £70,779.22, Plan 2 threshold £29,385, repayment 9% of excess.
test("inside IR35: student loan Plan 2 deducted from net pay — 180 days at £450/day in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupInsideIR35(user, {
    days: "180",
    rate: "450",
    studentLoanPlan: "plan2",
  });

  expect(screen.getByRole("definition", { name: /plan 2/i })).toHaveTextContent(
    "£3,725.48",
  );

  expect(
    within(
      screen.getByRole("region", { name: /net take-home pay/i }),
    ).getByText("£47,883.87"),
  ).toBeInTheDocument();
});

// I-2: Tab switch from Inside IR35 back to Outside IR35 — Inside form hides, Outside form appears.
// Covers page.tsx setActiveTab("outside") onClick.
test("inside IR35: switching back to Outside IR35 tab hides the inside form", async () => {
  const user = userEvent.setup();
  render(<Home />);

  // Navigate to Inside IR35
  await user.click(screen.getByRole("button", { name: /inside ir35/i }));

  // Switch back to Outside IR35
  await user.click(screen.getByRole("button", { name: /outside ir35/i }));

  // Outside IR35 form fields are visible again
  expect(
    screen.getByRole("spinbutton", { name: /days worked annually/i }),
  ).toBeVisible();
});

// Tooltip integration tests
test("inside IR35: gross contract value tooltip shows on hover", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /inside ir35/i }));
  await user.hover(
    screen.getByRole("button", { name: "Gross contract value information" }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("inside IR35: employer NI tooltip shows on hover", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /inside ir35/i }));
  await user.hover(
    screen.getByRole("button", { name: "Employer NI information" }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("inside IR35: gross PAYE salary tooltip shows on hover", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /inside ir35/i }));
  await user.hover(
    screen.getByRole("button", { name: "Gross PAYE salary information" }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("inside IR35: total income tax tooltip shows on hover", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /inside ir35/i }));
  await user.hover(
    screen.getByRole("button", { name: "Total income tax information" }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("inside IR35: employee NI tooltip shows on hover", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /inside ir35/i }));
  await user.hover(
    screen.getByRole("button", { name: "Employee NI information" }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("inside IR35: daily rate tooltip shows on hover", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /inside ir35/i }));
  await user.hover(
    screen.getByRole("button", { name: "Daily rate information" }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("inside IR35: annual allowable expenses tooltip shows on hover", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /inside ir35/i }));
  await user.click(screen.getByRole("button", { name: /^expenses$/i }));
  await user.hover(
    screen.getByRole("button", {
      name: "Annual allowable expenses information",
    }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("inside IR35: annual pension contributions tooltip shows on hover", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /inside ir35/i }));
  await user.click(screen.getByRole("button", { name: /^expenses$/i }));
  await user.hover(
    screen.getByRole("button", {
      name: "Annual pension contributions information",
    }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

test("inside IR35: student loan plan tooltip shows on hover", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /inside ir35/i }));
  await user.click(screen.getByRole("button", { name: /^student loan$/i }));
  await user.hover(
    screen.getByRole("button", { name: "Student loan plan information" }),
  );
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
});

// I-3: Switching back from weekly to annual inside IR35 form — annual days input reappears.
// Covers InsideIR35Form.tsx setDaysMode("annual") onChange.
test("inside IR35: days mode toggle — switch to weekly then back to annual restores direct days input", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /inside ir35/i }));

  // Switch to weekly mode
  await user.click(
    screen.getByRole("radio", { name: /weeks × days per week/i }),
  );

  expect(
    screen.queryByRole("spinbutton", { name: /days worked annually/i }),
  ).not.toBeInTheDocument();

  // Switch back to annual mode
  await user.click(screen.getByRole("radio", { name: /annual days/i }));

  expect(
    screen.getByRole("spinbutton", { name: /days worked annually/i }),
  ).toBeInTheDocument();
});

// gross salary £70,779.22 — postgrad threshold £21,000. Above = £49,779.22. 6% = £2,986.75.
test("inside IR35: postgrad loan deducted from net pay — 180 days at £450/day in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await user.click(screen.getByRole("button", { name: /inside ir35/i }));
  await user.selectOptions(
    screen.getByRole("combobox", { name: /tax year/i }),
    "2026/27",
  );
  await user.click(screen.getByRole("button", { name: /^student loan$/i }));
  await user.click(screen.getByRole("checkbox", { name: "Postgrad Loan" }));
  await setupInsideIR35(user, { days: "180", rate: "450" });

  expect(
    screen.getByRole("definition", { name: /postgrad loan/i }),
  ).toHaveTextContent("£2,986.75");
});

// 100 days × £250 = £25,000 assignment income. Umbrella companies pass the 0.5% apprenticeship levy
// on to the contractor alongside employer NI:
// gross salary = (£25,000 + 15% × £5,000) ÷ 1.155 = £22,294.37, levy = 0.5% × £22,294.37 = £111.47.
test("inside IR35: apprenticeship levy is deducted before the PAYE salary — 100 days at £250/day in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupInsideIR35(user, { days: "100", rate: "250" });

  expect(
    screen.getByRole("definition", { name: /apprenticeship levy/i }),
  ).toHaveTextContent("£111.47");
  expect(
    screen.getByRole("definition", { name: /employer ni/i }),
  ).toHaveTextContent("£2,594.16");
  expect(
    screen.getByRole("definition", { name: /gross paye salary/i }),
  ).toHaveTextContent("£22,294.37");
});

// 100 days × £250 = £25,000 with a £1,500 annual umbrella margin. Net after margin £23,500.
// gross salary = (£23,500 + 15% × £5,000) ÷ 1.155 = £20,995.67.
test("inside IR35: umbrella margin is deducted before the PAYE salary — 100 days at £250/day with £1,500 margin in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupInsideIR35(user, { days: "100", rate: "250" });

  await user.click(screen.getByRole("button", { name: /^umbrella company$/i }));
  const marginInput = screen.getByRole("spinbutton", {
    name: /annual umbrella margin/i,
  });
  await user.clear(marginInput);
  await user.type(marginInput, "1500");

  expect(
    screen.getByRole("definition", { name: /umbrella margin/i }),
  ).toHaveTextContent("£1,500.00");
  expect(
    screen.getByRole("definition", { name: /gross paye salary/i }),
  ).toHaveTextContent("£20,995.67");
});

test("inside IR35: umbrella margin row is hidden when no margin is entered", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupInsideIR35(user, { days: "100", rate: "250" });

  expect(
    screen.queryByRole("definition", { name: /umbrella margin/i }),
  ).not.toBeInTheDocument();
});

// Contractors paid directly by an agency or client do not normally have the apprenticeship levy
// passed on. Without it: gross salary = (£25,000 + 15% × £5,000) ÷ 1.15 = £22,391.30.
test("inside IR35: turning off the apprenticeship levy removes it from the calculation — 100 days at £250/day in 2026/27", async () => {
  const user = userEvent.setup();
  render(<Home />);
  await setupInsideIR35(user, { days: "100", rate: "250" });

  await user.click(screen.getByRole("button", { name: /^umbrella company$/i }));
  const levyCheckbox = screen.getByRole("checkbox", {
    name: /apprenticeship levy is passed on to me/i,
  });
  expect(levyCheckbox).toBeChecked();
  await user.click(levyCheckbox);

  expect(
    screen.queryByRole("definition", { name: /apprenticeship levy/i }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole("definition", { name: /employer ni/i }),
  ).toHaveTextContent("£2,608.70");
  expect(
    screen.getByRole("definition", { name: /gross paye salary/i }),
  ).toHaveTextContent("£22,391.30");
});
