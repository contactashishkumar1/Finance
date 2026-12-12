/**
 * ArthCalculator.in - Master Global Search Overlay & Autocomplete Engine
 * Asset Path Location: /js/search.js
 * High-performance client-side search with multi-word token scoring, clean plain names, domain badges, and keyboard navigation.
 */
(function() {
    const catalog = [
    {
        "name": "50/30/20 Budget Planner",
        "url": "/50-30-20-rule/",
        "icon": "\ud83d\udc64",
        "category": "Personal",
        "keys": "50 30 20 rule 50/30/20 budget planner personal personal formula finance calculator"
    },
    {
        "name": "Advance Tax Calculator",
        "url": "/advance-tax/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "advance tax advance tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Advance Tax Penalty Calculator",
        "url": "/advance-tax-penalty-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "advance tax penalty calculator advance tax penalty calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Advanced Home Affordability Calculator",
        "url": "/home-affordability/",
        "icon": "\ud83c\udfe0",
        "category": "Loans",
        "keys": "home affordability advanced home affordability calculator loans formula finance calculator home loan emi down payment eligibility"
    },
    {
        "name": "Agriculture Income Tax Calculator",
        "url": "/agriculture-income-tax-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "agriculture income tax calculator agriculture income tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Alpha Calculator",
        "url": "/alpha/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "alpha alpha calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Altman Z-Score Calculator",
        "url": "/altman-z-score/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "altman z score altman z-score calculator business business formula finance calculator"
    },
    {
        "name": "Asset Allocation Calculator",
        "url": "/asset-allocation/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "asset allocation asset allocation calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Atal Pension Yojana (APY) Calculator",
        "url": "/apy-calculator/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "apy calculator atal pension yojana (apy) calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "Balance Transfer vs Personal Loan Calculator",
        "url": "/balance-transfer-vs-personal-loan/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "balance transfer vs personal loan balance transfer vs personal loan calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Beta Calculator",
        "url": "/beta/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "beta beta calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "BNPL Late Fee Annualized APR Calculator",
        "url": "/bnpl-late-fee-apr/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "bnpl late fee apr bnpl late fee annualized apr calculator loans loans formula finance calculator"
    },
    {
        "name": "Bonus Calculator",
        "url": "/bonus-calculator/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "bonus calculator bonus calculator salary salary formula finance calculator"
    },
    {
        "name": "Bonus Stripping Loss Disallowance Calculator",
        "url": "/bonus-stripping-94-8/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "bonus stripping 94 8 bonus stripping loss disallowance calculator trading trading formula finance calculator"
    },
    {
        "name": "Break Even Calculator",
        "url": "/break-even-calculator/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "break even calculator break even calculator business business formula finance calculator"
    },
    {
        "name": "Brokerage Calculator",
        "url": "/brokerage-calculator/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "brokerage calculator brokerage calculator trading trading formula finance calculator nifty banknifty stock trading derivatives calls puts payoff greeks delta theta gamma vega iv implied volatility margin"
    },
    {
        "name": "Budget Planner",
        "url": "/budget-planner/",
        "icon": "\ud83d\udc64",
        "category": "Personal",
        "keys": "budget planner budget planner personal personal formula finance calculator"
    },
    {
        "name": "Business Loan EMI Calculator",
        "url": "/business-loan-emi/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "business loan emi business loan emi calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "CAGR Calculator",
        "url": "/cagr/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "cagr cagr calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Capital Gains Exemption Calculator",
        "url": "/capital-gains-exemption-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "capital gains exemption calculator capital gains exemption calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Capital Gains Indexation Calculator",
        "url": "/capital-gains-indexation-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "capital gains indexation calculator capital gains indexation calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Capital Gains Tax Calculator",
        "url": "/capital-gains-tax/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "capital gains tax capital gains tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Car Loan Calculator",
        "url": "/car-loan/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "car loan car loan calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Car Purchase Planner",
        "url": "/car-purchase/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "car purchase car purchase planner planning planning formula finance calculator"
    },
    {
        "name": "Carbon Credit Valuation & Sequestration Estimator",
        "url": "/carbon-credit-valuation/",
        "icon": "\u26a1",
        "category": "EV & Green",
        "keys": "carbon credit valuation carbon credit valuation & sequestration estimator ev & green ev formula finance calculator"
    },
    {
        "name": "Cash Conversion Cycle CCC Calculator",
        "url": "/cash-conversion-cycle/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "cash conversion cycle cash conversion cycle ccc calculator business business formula finance calculator"
    },
    {
        "name": "Cash-Futures Arbitrage Spread Return Calculator",
        "url": "/cash-futures-arbitrage-yield/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "cash futures arbitrage yield cash-futures arbitrage spread return calculator trading trading formula finance calculator"
    },
    {
        "name": "Child Education Cost 2040 Projector (SIP Goal Planner)",
        "url": "/child-education-planner/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "child education planner child education cost 2040 projector (sip goal planner) planning planning formula finance calculator"
    },
    {
        "name": "CIBIL Score Simulator",
        "url": "/cibil-score-simulator/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "cibil score simulator cibil score simulator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Clubbing of Income Calculator",
        "url": "/clubbing-of-income-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "clubbing of income calculator clubbing of income calculator tax tax formula finance calculator"
    },
    {
        "name": "Commercial Property Rental Yield Calculator",
        "url": "/commercial-property-rental-yield/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "commercial property rental yield commercial property rental yield calculator real estate realestate formula finance calculator"
    },
    {
        "name": "Commission Calculator",
        "url": "/commission-calculator/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "commission calculator commission calculator business business formula finance calculator"
    },
    {
        "name": "Compound Interest Calculator",
        "url": "/compound-interest/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "compound interest compound interest calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Construction Material Calculator",
        "url": "/house-construction-material/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "house construction material construction material calculator real estate realestate formula finance calculator"
    },
    {
        "name": "Contribution Margin Calculator",
        "url": "/contribution-margin/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "contribution margin contribution margin calculator business business formula finance calculator"
    },
    {
        "name": "Corporate Car Lease vs Buy Calculator",
        "url": "/car-lease-vs-buy/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "car lease vs buy corporate car lease vs buy calculator salary salary formula finance calculator"
    },
    {
        "name": "Corporate FD vs Bank FD Calculator",
        "url": "/corporate-fd-vs-bank-fd-calculator/",
        "icon": "\ud83c\udfe6",
        "category": "Personal",
        "keys": "corporate fd vs bank fd calculator fixed deposit personal finance calculator bank fd interest post tax"
    },
    {
        "name": "Cost of Debt Calculator",
        "url": "/cost-of-debt/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "cost of debt cost of debt calculator business business formula finance calculator"
    },
    {
        "name": "Cost of Equity Calculator",
        "url": "/cost-of-equity/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "cost of equity cost of equity calculator business business formula finance calculator"
    },
    {
        "name": "Covered Call Break-Even & Cushion Calculator",
        "url": "/covered-call-downside-cushion/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "covered call downside cushion covered call break-even & cushion calculator trading trading formula finance calculator"
    },
    {
        "name": "Credit Card Balance Transfer Calculator",
        "url": "/credit-card-balance-transfer-calculator/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "credit card balance transfer calculator loans debt formula finance calculator emi interest apr"
    },
    {
        "name": "Credit Card Interest Calculator",
        "url": "/credit-card-interest/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "credit card interest calculator loans debt formula finance calculator apr minimum due"
    },
    {
        "name": "Credit Card Minimum Due Calculator",
        "url": "/credit-card-minimum-due/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "credit card minimum due credit card minimum due calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "Credit Card Reward Calculator",
        "url": "/credit-card-rewards/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "credit card rewards credit card reward calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "Credit Card Reward Points to Rupee Calculator",
        "url": "/credit-card-reward-points-rupee/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "credit card reward points rupee credit card reward points to rupee calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "Crorepati Calculator",
        "url": "/crorepati-calculator/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "crorepati calculator crorepati calculator planning planning formula finance calculator"
    },
    {
        "name": "Crypto Tax Calculator",
        "url": "/crypto-tax-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "crypto tax calculator crypto tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "CTC to In-Hand Calculator",
        "url": "/ctc-to-in-hand/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "ctc to in hand ctc to in-hand calculator salary salary formula finance calculator take home pay net salary gross deduction ctc epf pf gratuity hra rent allowance"
    },
    {
        "name": "Current Ratio Calculator",
        "url": "/current-ratio/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "current ratio current ratio calculator business business formula finance calculator"
    },
    {
        "name": "DCF Stock Valuation",
        "url": "/dcf/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "dcf dcf stock valuation business business formula finance calculator"
    },
    {
        "name": "Debt Consolidation Calculator",
        "url": "/debt-consolidation-calculator/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "debt consolidation calculator debt consolidation calculator loans loans formula finance calculator"
    },
    {
        "name": "Debt Payoff Calculator",
        "url": "/debt-payoff/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "debt payoff debt payoff calculator trading trading formula finance calculator nifty banknifty stock trading derivatives calls puts payoff greeks delta theta gamma vega iv implied volatility margin"
    },
    {
        "name": "Debt to Equity Ratio Calculator",
        "url": "/debt-to-equity/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "debt to equity debt to equity ratio calculator business business formula finance calculator"
    },
    {
        "name": "Debt to Income Ratio Calculator",
        "url": "/debt-to-income/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "debt to income debt to income ratio calculator loans loans formula finance calculator"
    },
    {
        "name": "Discount Calculator",
        "url": "/discount-calculator/",
        "icon": "\ud83d\udc64",
        "category": "Personal",
        "keys": "discount calculator discount calculator personal personal formula finance calculator"
    },
    {
        "name": "Dividend Discount Model DDM Calculator",
        "url": "/dividend-discount-model/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "dividend discount model dividend discount model ddm calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Dividend Growth Calculator",
        "url": "/dividend-growth/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "dividend growth dividend growth calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Dividend Stripping Calculator (Sec 94(7))",
        "url": "/dividend-stripping-94-7/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "dividend stripping 94 7 dividend stripping calculator (sec 94(7)) trading trading formula finance calculator"
    },
    {
        "name": "Dividend Tax Calculator",
        "url": "/dividend-tax-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "dividend tax calculator dividend tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Dividend Yield Calculator",
        "url": "/dividend-yield/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "dividend yield dividend yield calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Dividend Yield on Cost Calculator",
        "url": "/yield-on-cost/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "yield on cost dividend yield on cost calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "DSCR Calculator",
        "url": "/dscr/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "dscr dscr calculator loans loans formula finance calculator"
    },
    {
        "name": "DuPont Analysis Calculator",
        "url": "/dupont-analysis/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "dupont analysis dupont analysis calculator business business formula finance calculator"
    },
    {
        "name": "E-Way Bill Validity Calculator",
        "url": "/eway-bill-validity-calculator/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "eway bill validity calculator e-way bill validity calculator business business formula finance calculator"
    },
    {
        "name": "Early Retirement Planner",
        "url": "/early-retirement/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "early retirement early retirement planner planning planning formula finance calculator fire financial independence retire early pension corpus 4 percent rule"
    },
    {
        "name": "EBITDA Calculator",
        "url": "/ebitda/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "ebitda ebitda calculator business business formula finance calculator"
    },
    {
        "name": "Education Cost Calculator",
        "url": "/education-cost/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "education cost education cost calculator planning planning formula finance calculator"
    },
    {
        "name": "Education Loan Moratorium & Capitalization Calculator",
        "url": "/education-loan-moratorium/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "education loan moratorium education loan moratorium & capitalization calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Education Loan Refinancing Calculator",
        "url": "/education-loan-refinancing-calculator/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "education loan refinancing calculator education loan refinancing calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Education Planning Calculator",
        "url": "/education-planning/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "education planning education planning calculator planning planning formula finance calculator"
    },
    {
        "name": "ELSS vs PPF vs FD Comparison Calculator",
        "url": "/elss-vs-ppf-vs-fd/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "elss vs ppf vs fd elss vs ppf vs fd comparison calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "Emergency Fund Planner",
        "url": "/emergency-fund/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "emergency fund emergency fund planner planning planning formula finance calculator"
    },
    {
        "name": "EMI Calculator",
        "url": "/emi/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "emi emi calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Enterprise Value Calculator",
        "url": "/enterprise-value/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "enterprise value enterprise value calculator business business formula finance calculator"
    },
    {
        "name": "EPF Calculator",
        "url": "/epf/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "epf epf calculator salary salary formula finance calculator take home pay net salary gross deduction ctc epf pf gratuity hra rent allowance"
    },
    {
        "name": "EPF vs VPF vs PPF Comparison Calculator",
        "url": "/epf-vs-vpf-vs-ppf/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "epf vs vpf vs ppf epf vs vpf vs ppf comparison calculator salary salary formula finance calculator take home pay net salary gross deduction ctc epf pf gratuity hra rent allowance post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "EPS Pension Calculator",
        "url": "/eps-calculator/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "eps calculator eps pension calculator salary salary formula finance calculator"
    },
    {
        "name": "ESI Contribution Calculator",
        "url": "/esi-calculator/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "esi calculator esi contribution calculator salary salary formula finance calculator"
    },
    {
        "name": "ESOP & RSU Wealth Simulator",
        "url": "/esop-simulator/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "esop simulator esop & rsu wealth simulator salary salary formula finance calculator"
    },
    {
        "name": "ESOP Dilution & Valuation Calculator",
        "url": "/esop-dilution-calculator/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "esop dilution calculator esop dilution & valuation calculator salary salary formula finance calculator"
    },
    {
        "name": "ESOP Perquisite Tax Calculator",
        "url": "/esop-perquisite-tax-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "esop perquisite tax calculator esop perquisite tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "ESOP Value Calculator",
        "url": "/esop-calculator/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "esop calculator esop value calculator salary salary formula finance calculator"
    },
    {
        "name": "EV Battery Replacement Fund Planner",
        "url": "/ev-battery-fund-planner/",
        "icon": "\u26a1",
        "category": "EV & Green",
        "keys": "ev battery fund planner ev battery replacement fund planner ev & green ev formula finance calculator"
    },
    {
        "name": "EV vs Petrol Cost Calculator",
        "url": "/ev-vs-petrol/",
        "icon": "\u26a1",
        "category": "EV & Green",
        "keys": "ev vs petrol ev vs petrol cost calculator ev & green ev formula finance calculator"
    },
    {
        "name": "EV vs. Petrol Cost Per KM Calculator",
        "url": "/ev-vs-petrol-cost/",
        "icon": "\u26a1",
        "category": "EV & Green",
        "keys": "ev vs petrol cost ev vs. petrol cost per km calculator ev & green ev formula finance calculator"
    },
    {
        "name": "Expense Ratio Calculator",
        "url": "/expense-ratio/",
        "icon": "\ud83d\udc64",
        "category": "Personal",
        "keys": "expense ratio expense ratio calculator personal personal formula finance calculator"
    },
    {
        "name": "Expense Tracker",
        "url": "/expense-tracker/",
        "icon": "\ud83d\udc64",
        "category": "Personal",
        "keys": "expense tracker expense tracker personal personal formula finance calculator"
    },
    {
        "name": "F&O Tax Audit Turnover Calculator",
        "url": "/fo-tax-audit-turnover-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "fo tax audit turnover calculator f&o tax audit turnover calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Fibonacci Retracement Calculator",
        "url": "/fibonacci-retracement-calculator/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "fibonacci retracement calculator fibonacci retracement calculator trading trading formula finance calculator"
    },
    {
        "name": "Financial Goal Planner",
        "url": "/financial-goal-planner/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "financial goal planner financial goal planner planning planning formula finance calculator"
    },
    {
        "name": "Financial Independence Calculator",
        "url": "/financial-independence/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "financial independence financial independence calculator planning planning formula finance calculator"
    },
    {
        "name": "Financial Leverage Calculator",
        "url": "/financial-leverage/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "financial leverage financial leverage calculator business business formula finance calculator"
    },
    {
        "name": "FIRE Calculator",
        "url": "/fire-calculator/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "fire calculator fire calculator planning planning formula finance calculator fire financial independence retire early pension corpus 4 percent rule"
    },
    {
        "name": "Fixed Deposit (FD) Calculator",
        "url": "/fd/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "fd fixed deposit (fd) calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "Fixed vs Floating Home Loan Interest Rate Calculator",
        "url": "/fixed-vs-floating-rate/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "fixed vs floating rate fixed vs floating home loan interest rate calculator loans loans formula finance calculator"
    },
    {
        "name": "Flat vs Reducing Interest Rate Loan Calculator",
        "url": "/flat-vs-reducing-rate/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "flat vs reducing rate flat vs reducing interest rate loan calculator loans loans formula finance calculator"
    },
    {
        "name": "Foreign Freelance Tax Calculator",
        "url": "/foreign-tax-optimizer/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "foreign tax optimizer foreign freelance tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Form 67 Foreign Tax Credit Calculator",
        "url": "/foreign-tax-credit-form-67/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "foreign tax credit form 67 form 67 foreign tax credit calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Freelance Rate & Project Quote Calculator",
        "url": "/freelance-rate-calculator/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "freelance rate calculator freelance rate & project quote calculator salary salary formula finance calculator"
    },
    {
        "name": "Freelancer vs Salaried Tax Calculator",
        "url": "/freelancer-vs-salaried/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "freelancer vs salaried freelancer vs salaried tax calculator tax tax formula finance calculator"
    },
    {
        "name": "Future Value Calculator",
        "url": "/future-value/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "future value future value calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Futures Profit Calculator",
        "url": "/futures-profit/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "futures profit futures profit calculator trading trading formula finance calculator"
    },
    {
        "name": "Gift Tax Calculator",
        "url": "/gift-tax-sec-56-2-x/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "gift tax sec 56 2 x gift tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Goal Based Portfolio Rebalancing Planner",
        "url": "/goal-portfolio/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "goal portfolio goal based portfolio rebalancing planner mutual funds stocks formula finance calculator"
    },
    {
        "name": "Goal Priority Planner",
        "url": "/goal-priority/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "goal priority goal priority planner planning planning formula finance calculator"
    },
    {
        "name": "Goal SIP Calculator",
        "url": "/goal-sip-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "goal sip calculator goal sip calculator mutual funds stocks formula finance calculator mutual fund sip systematic investment plan compounding wealth returns"
    },
    {
        "name": "Goal Step Up SIP Calculator",
        "url": "/goal-step-up/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "goal step up goal step up sip calculator planning planning formula finance calculator"
    },
    {
        "name": "Gold Loan vs. Personal Loan Optimizer ( Edition)",
        "url": "/gold-loan-vs-personal-loan/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "gold loan vs personal loan gold loan vs. personal loan optimizer ( edition) loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Gratuity Calculator",
        "url": "/gratuity/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "gratuity gratuity calculator salary salary formula finance calculator take home pay net salary gross deduction ctc epf pf gratuity hra rent allowance"
    },
    {
        "name": "Gratuity Exemption Calculator",
        "url": "/gratuity-exemption-calculator/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "gratuity exemption calculator gratuity exemption calculator salary salary formula finance calculator take home pay net salary gross deduction ctc epf pf gratuity hra rent allowance"
    },
    {
        "name": "GST Calculator",
        "url": "/gst/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "gst gst calculator business business formula finance calculator"
    },
    {
        "name": "GST Composition Scheme Calculator",
        "url": "/gst-composition-scheme-calculator/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "gst composition scheme calculator gst composition scheme calculator business business formula finance calculator"
    },
    {
        "name": "GST Export LUT Tax Savings Calculator",
        "url": "/freelance-gst-lut-export-tax/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "freelance gst lut export tax gst export lut tax savings calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "GST Late Fee & Penalty Calculator",
        "url": "/gst-late-fee-calculator/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "gst late fee calculator gst late fee & penalty calculator business business formula finance calculator"
    },
    {
        "name": "GST Profit Calculator",
        "url": "/gst-profit-calculator/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "gst profit calculator gst profit calculator business business formula finance calculator"
    },
    {
        "name": "GST RCM Calculator",
        "url": "/rcm-calculator/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "rcm calculator gst rcm calculator business business formula finance calculator"
    },
    {
        "name": "Health Insurance Top-Up vs. Base Plan Evaluator Calculator",
        "url": "/health-insurance-evaluator/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "health insurance evaluator health insurance top-up vs. base plan evaluator calculator planning planning formula finance calculator"
    },
    {
        "name": "Home Construction Cost Calculator",
        "url": "/home-construction-cost/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "home construction cost home construction cost calculator real estate realestate formula finance calculator"
    },
    {
        "name": "Home Loan Balance Transfer (HLBT) Savings Tool Calculator",
        "url": "/home-loan-balance-transfer/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "home loan balance transfer home loan balance transfer (hlbt) savings tool calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Home Loan EMI Calculator",
        "url": "/home-loan/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "home loan home loan emi calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "HRA Exemption Calculator",
        "url": "/hra/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "hra hra exemption calculator salary salary formula finance calculator take home pay net salary gross deduction ctc epf pf gratuity hra rent allowance"
    },
    {
        "name": "HUF Tax Savings Calculator",
        "url": "/huf-tax-savings-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "huf tax savings calculator huf tax savings calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Human Life Value Calculator",
        "url": "/hlv-calculator/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "hlv calculator human life value calculator planning planning formula finance calculator"
    },
    {
        "name": "In-Hand Salary Calculator",
        "url": "/in-hand-salary/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "in hand salary in-hand salary calculator salary salary formula finance calculator take home pay net salary gross deduction ctc epf pf gratuity hra rent allowance"
    },
    {
        "name": "Income from House Property Calculator",
        "url": "/income-from-house-property-calculator/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "income from house property calculator income from house property calculator real estate realestate formula finance calculator"
    },
    {
        "name": "Income Tax Calculator",
        "url": "/income-tax/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "income tax income tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Indian Land Area Unit Converter",
        "url": "/indian-land-unit-converter/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "indian land unit converter indian land area unit converter real estate realestate formula finance calculator land measurement converter area square feet meter yard bigha gaj acre guntha registry"
    },
    {
        "name": "Inflation Adjusted Salary Calculator",
        "url": "/inflation-adjusted-salary-calculator/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "inflation adjusted salary calculator inflation adjusted salary calculator salary salary formula finance calculator take home pay net salary gross deduction ctc epf pf gratuity hra rent allowance"
    },
    {
        "name": "Inflation Adjusted SIP Calculator",
        "url": "/inflation-adjusted-sip-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "inflation adjusted sip calculator inflation adjusted sip calculator mutual funds stocks formula finance calculator mutual fund sip systematic investment plan compounding wealth returns"
    },
    {
        "name": "Inflation Calculator",
        "url": "/inflation/",
        "icon": "\ud83d\udc64",
        "category": "Personal",
        "keys": "inflation inflation calculator personal personal formula finance calculator"
    },
    {
        "name": "Influencer Business Expense & Tax Tracker",
        "url": "/influencer-tax-tracker/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "influencer tax tracker influencer business expense & tax tracker tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Information Ratio Calculator",
        "url": "/information-ratio/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "information ratio information ratio calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Interest Coverage Ratio Calculator",
        "url": "/interest-coverage/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "interest coverage interest coverage ratio calculator business business formula finance calculator"
    },
    {
        "name": "Internal Rate of Return (IRR) Calculator",
        "url": "/irr-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "irr calculator internal rate of return (irr) calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Intraday Profit Calculator",
        "url": "/intraday-profit-calculator/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "intraday profit calculator intraday profit calculator trading trading formula finance calculator"
    },
    {
        "name": "Inventory Turnover Ratio Calculator",
        "url": "/inventory-turnover/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "inventory turnover inventory turnover ratio calculator business business formula finance calculator"
    },
    {
        "name": "Iron Condor 4-Leg Strategy PnL Visualizer",
        "url": "/iron-condor-strategy-pnl/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "iron condor strategy pnl iron condor 4-leg strategy pnl visualizer trading trading formula finance calculator"
    },
    {
        "name": "Joining Bonus Clawback Tax Refund Sec 89(1) Calculator",
        "url": "/joining-bonus-clawback-tax-refund/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "joining bonus clawback tax refund joining bonus clawback tax refund sec 89(1) calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Kisan Vikas Patra (KVP) Calculator",
        "url": "/kvp-calculator/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "kvp calculator kisan vikas patra (kvp) calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "Lease Escalation Calculator",
        "url": "/lease-escalation-calculator/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "lease escalation calculator lease escalation calculator real estate realestate formula finance calculator"
    },
    {
        "name": "Leave Encashment Calculator",
        "url": "/leave-encashment-calculator/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "leave encashment calculator leave encashment calculator salary salary formula finance calculator"
    },
    {
        "name": "Leave Encashment Exemption Calculator",
        "url": "/leave-encashment-taxability-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "leave encashment taxability calculator leave encashment exemption calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Loan Affordability Calculator",
        "url": "/loan-affordability/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "loan affordability loan affordability calculator govt schemes govtschemes formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "Loan Against Mutual Funds Calculator",
        "url": "/loan-against-mutual-funds/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "loan against mutual funds loan against mutual funds calculator loans loans formula finance calculator mutual fund sip systematic investment plan compounding wealth returns emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Loan Balance Calculator",
        "url": "/loan-balance-calculator/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "loan balance calculator loan balance calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Loan Eligibility Calculator",
        "url": "/loan-eligibility/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "loan eligibility loan eligibility calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Loan Prepayment Calculator",
        "url": "/loan-prepayment/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "loan prepayment loan prepayment calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Loan vs Investment Calculator",
        "url": "/loan-vs-investment-calculator/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "loan vs investment calculator loan vs investment calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Long Butterfly Option Strategy Risk-Reward Calculator",
        "url": "/butterfly-spread-option-risk/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "butterfly spread option risk long butterfly option strategy risk-reward calculator trading trading formula finance calculator nifty banknifty stock trading derivatives calls puts payoff greeks delta theta gamma vega iv implied volatility margin"
    },
    {
        "name": "Long Straddle & Strangle Volatility Calculator",
        "url": "/straddle-strangle-volatility-breakeven/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "straddle strangle volatility breakeven long straddle & strangle volatility calculator trading trading formula finance calculator nifty banknifty stock trading derivatives calls puts payoff greeks delta theta gamma vega iv implied volatility margin"
    },
    {
        "name": "LRS & TCS Refund Calculator",
        "url": "/lrs-tcs-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "lrs tcs calculator lrs & tcs refund calculator tax tax formula finance calculator"
    },
    {
        "name": "Lumpsum Calculator",
        "url": "/lumpsum/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "lumpsum lumpsum calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Mahila Samman Savings Certificate Calculator",
        "url": "/mahila-samman-savings-calculator/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "mahila samman savings calculator mahila samman savings certificate calculator govt schemes govtschemes formula finance calculator"
    },
    {
        "name": "Markup Calculator",
        "url": "/markup-calculator/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "markup calculator markup calculator business business formula finance calculator"
    },
    {
    "name": "Amount After Fees Calculator",
    "url": "/money-transfer/calculators/amount-after-fees/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "amount after fees calculator amount after fees money transfer remittance foreign exchange currency transfer calculator"
},
    {
    "name": "Money Transfer Comparison Calculator",
    "url": "/money-transfer/calculators/comparison/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "money transfer comparison calculator comparison money transfer remittance foreign exchange currency transfer calculator"
},
    {
    "name": "Effective Exchange Rate Calculator",
    "url": "/money-transfer/calculators/effective-exchange-rate/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "effective exchange rate calculator effective exchange rate money transfer remittance foreign exchange currency transfer calculator"
},
    {
    "name": "Exchange Rate Calculator",
    "url": "/money-transfer/calculators/exchange-rate/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "exchange rate calculator exchange rate money transfer remittance foreign exchange currency transfer calculator"
},
    {
    "name": "Exchange Rate Markup Calculator",
    "url": "/money-transfer/calculators/exchange-rate-markup/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "exchange rate markup calculator exchange rate markup money transfer remittance foreign exchange currency transfer calculator"
},
    {
    "name": "Money Transfer Calculators",
    "url": "/money-transfer/calculators/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "money transfer calculators calculators money transfer remittance foreign exchange currency transfer calculator"
},
    {
    "name": "International Wire Cost Calculator",
    "url": "/money-transfer/calculators/international-wire-cost/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "international wire cost calculator international wire cost money transfer remittance foreign exchange currency transfer calculator"
},
    {
    "name": "RBI LRS TCS Foreign Remittance Calculator",
    "url": "/money-transfer/calculators/lrs-tcs-remittance/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "rbi lrs tcs foreign remittance calculator lrs tcs remittance money transfer remittance foreign exchange currency transfer calculator lrs tcs tax collected at source 20% 5% 0.5% education medical 7 lakh rbi form a2"
},
    {
    "name": "NRE & NRO Capital Repatriation Tax Calculator",
    "url": "/money-transfer/calculators/nre-nro-repatriation/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "nre & nro capital repatriation tax calculator nre nro repatriation money transfer remittance foreign exchange currency transfer calculator nre nro repatriation form 15ca 15cb 1 million usd quota tds 30% capital gains property sale"
},
    {
    "name": "Received Amount After Conversion",
    "url": "/money-transfer/calculators/received-after-conversion/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "received amount after conversion received after conversion money transfer remittance foreign exchange currency transfer calculator received amount after conversion recipient gets net payout calculation"
},
    {
    "name": "Recipient Gets Calculator",
    "url": "/money-transfer/calculators/recipient-gets/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "recipient gets calculator recipient gets money transfer remittance foreign exchange currency transfer calculator"
},
    {
    "name": "Send Amount Calculator",
    "url": "/money-transfer/calculators/send-amount/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "send amount calculator send amount money transfer remittance foreign exchange currency transfer calculator"
},
    {
    "name": "Total Transfer Cost Calculator",
    "url": "/money-transfer/calculators/total-transfer-cost/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "total transfer cost calculator total transfer cost money transfer remittance foreign exchange currency transfer calculator total transfer cost fee exchange rate markup spread true cost calculator"
},
    {
    "name": "Transfer Cost Calculator",
    "url": "/money-transfer/calculators/transfer-cost/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "transfer cost calculator transfer cost money transfer remittance foreign exchange currency transfer calculator"
},
    {
    "name": "Transfer Fee Calculator",
    "url": "/money-transfer/calculators/transfer-fee/",
    "icon": "📊",
    "category": "Money Transfer",
    "keys": "transfer fee calculator transfer fee money transfer remittance foreign exchange currency transfer calculator"
},
    {
    "name": "Australia to India Money Transfer Guide",
    "url": "/money-transfer/country-guides/australia-to-india/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "australia to india money transfer guide australia to india money transfer remittance foreign exchange currency corridor guide aud to inr australian dollar austrac 10000 payid osko commbank anz nab westpac"
},
    {
    "name": "Australia to Nepal Money Transfer Guide",
    "url": "/money-transfer/country-guides/australia-to-nepal/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "australia to nepal money transfer guide australia to nepal money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "Australia to Philippines Money Transfer Guide",
    "url": "/money-transfer/country-guides/australia-to-philippines/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "australia to philippines money transfer guide australia to philippines money transfer remittance foreign exchange currency corridor guide aud to php payid gcash maya remittance cebuana lhuillier bdo bpi"
},
    {
    "name": "Canada to India Money Transfer Guide",
    "url": "/money-transfer/country-guides/canada-to-india/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "canada to india money transfer guide canada to india money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "Freelancer & Remote Contractor International Payment Guide",
    "url": "/money-transfer/country-guides/freelancer-international-client-payment/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "freelancer & remote contractor international payment guide freelancer international client payment money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "Germany to India Money Transfer Guide",
    "url": "/money-transfer/country-guides/germany-to-india/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "germany to india money transfer guide germany to india money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "Country Guides",
    "url": "/money-transfer/country-guides/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "country guides country guides money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "International Student Tuition Money Transfer Guide",
    "url": "/money-transfer/country-guides/international-student-tuition-transfer/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "international student tuition money transfer guide international student tuition transfer money transfer remittance foreign exchange currency corridor guide student tuition college university fee wire lrs tcs tax 7 lakh 0.5% 5% form a2 swift mt103 flywire"
},
    {
    "name": "Kuwait to India Money Transfer Guide",
    "url": "/money-transfer/country-guides/kuwait-to-india/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "kuwait to india money transfer guide kuwait to india money transfer remittance foreign exchange currency corridor guide kwd to inr kuwait dinar indian rupee paci civil id biometric knet al muzzaini bec lulu exchange nre nro"
},
    {
    "name": "Large Sum & Overseas Property Money Transfer Guide",
    "url": "/money-transfer/country-guides/large-sum-property-overseas-transfer/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "large sum & overseas property money transfer guide large sum property overseas transfer money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "New Zealand to Pacific Islands Money Transfer Guide",
    "url": "/money-transfer/country-guides/new-zealand-to-pacific/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "new zealand to pacific islands money transfer guide new zealand to pacific money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "Qatar to India Money Transfer Guide",
    "url": "/money-transfer/country-guides/qatar-to-india/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "qatar to india money transfer guide qatar to india money transfer remittance foreign exchange currency corridor guide qar to inr qatari riyal rupee qid ooredoo money wps al dar cbq commercial bank imps"
},
    {
    "name": "Saudi Arabia to India Money Transfer Guide",
    "url": "/money-transfer/country-guides/saudi-arabia-to-india/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "saudi arabia to india money transfer guide saudi arabia to india money transfer remittance foreign exchange currency corridor guide sar to inr saudi riyal sama iqama absher stc pay urpay tahweel al rajhi mada"
},
    {
    "name": "Saudi Arabia to Pakistan Money Transfer Guide",
    "url": "/money-transfer/country-guides/saudi-arabia-to-pakistan/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "saudi arabia to pakistan money transfer guide saudi arabia to pakistan money transfer remittance foreign exchange currency corridor guide sar to pkr saudi riyal pakistani rupee roshan digital account rda easypaisa jazzcash"
},
    {
    "name": "Saudi Arabia to Philippines Money Transfer Guide",
    "url": "/money-transfer/country-guides/saudi-arabia-to-philippines/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "saudi arabia to philippines money transfer guide saudi arabia to philippines money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "Sending Money to NRE vs NRO Account Guide",
    "url": "/money-transfer/country-guides/sending-money-to-nre-vs-nro-account/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "sending money to nre vs nro account guide sending money to nre vs nro account money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "Singapore to India Money Transfer Guide",
    "url": "/money-transfer/country-guides/singapore-to-india/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "singapore to india money transfer guide singapore to india money transfer remittance foreign exchange currency corridor guide sgd to inr paynow dbs posb ocbc uob remittance"
},
    {
    "name": "Singapore to Philippines Money Transfer Guide",
    "url": "/money-transfer/country-guides/singapore-to-philippines/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "singapore to philippines money transfer guide singapore to philippines money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "UAE to India Money Transfer Guide",
    "url": "/money-transfer/country-guides/uae-to-india/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "uae to india money transfer guide uae to india money transfer remittance foreign exchange currency corridor guide aed to inr uae dirham al ansari lulu exchange enbd wps"
},
    {
    "name": "UAE to Pakistan Money Transfer Guide",
    "url": "/money-transfer/country-guides/uae-to-pakistan/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "uae to pakistan money transfer guide uae to pakistan money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "UK to India Money Transfer Guide",
    "url": "/money-transfer/country-guides/uk-to-india/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "uk to india money transfer guide uk to india money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "UK to Nigeria Money Transfer Guide",
    "url": "/money-transfer/country-guides/uk-to-nigeria/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "uk to nigeria money transfer guide uk to nigeria money transfer remittance foreign exchange currency corridor guide gbp to ngn british pound nigerian naira cbn bvn nin faster payments lemfi remitly wise domiciliary"
},
    {
    "name": "UK to Pakistan Money Transfer Guide",
    "url": "/money-transfer/country-guides/uk-to-pakistan/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "uk to pakistan money transfer guide uk to pakistan money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "UK to Philippines Money Transfer Guide",
    "url": "/money-transfer/country-guides/uk-to-philippines/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "uk to philippines money transfer guide uk to philippines money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "US to Canada Money Transfer Guide",
    "url": "/money-transfer/country-guides/us-to-canada/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "us to canada money transfer guide us to canada money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "US to China Money Transfer Guide",
    "url": "/money-transfer/country-guides/us-to-china/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "us to china money transfer guide us to china money transfer remittance foreign exchange currency corridor guide usd to cny united states china alipay wechat unionpay safe quota 50000 pinyin exchange rate"
},
    {
    "name": "US to India Money Transfer Guide",
    "url": "/money-transfer/country-guides/us-to-india/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "us to india money transfer guide us to india money transfer remittance foreign exchange currency corridor guide usd to inr dollars to rupees ach debit fincen 10000 nre nro firc tax exemption family maintenance"
},
    {
    "name": "US to Mexico Money Transfer Guide",
    "url": "/money-transfer/country-guides/us-to-mexico/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "us to mexico money transfer guide us to mexico money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "US to Nigeria Money Transfer Guide",
    "url": "/money-transfer/country-guides/us-to-nigeria/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "us to nigeria money transfer guide us to nigeria money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "US to Philippines Money Transfer Guide",
    "url": "/money-transfer/country-guides/us-to-philippines/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "us to philippines money transfer guide us to philippines money transfer remittance foreign exchange currency corridor guide"
},
    {
    "name": "Exchange Rate Guide: UAE Dirham to Indian Rupee",
    "url": "/money-transfer/exchange-rates/aed-to-inr/",
    "icon": "💱",
    "category": "Money Transfer",
    "keys": "exchange rate guide: uae dirham to indian rupee aed to inr money transfer remittance foreign exchange currency exchange rate"
},
    {
    "name": "Exchange Rate Guide: Australian Dollar to Philippine Peso",
    "url": "/money-transfer/exchange-rates/aud-to-php/",
    "icon": "💱",
    "category": "Money Transfer",
    "keys": "exchange rate guide: australian dollar to philippine peso aud to php money transfer remittance foreign exchange currency exchange rate"
},
    {
    "name": "Exchange Rate Guide: British Pound to Indian Rupee",
    "url": "/money-transfer/exchange-rates/gbp-to-inr/",
    "icon": "💱",
    "category": "Money Transfer",
    "keys": "exchange rate guide: british pound to indian rupee gbp to inr money transfer remittance foreign exchange currency exchange rate"
},
    {
    "name": "Exchange Rate Guide: British Pound to Nigerian Naira",
    "url": "/money-transfer/exchange-rates/gbp-to-ngn/",
    "icon": "💱",
    "category": "Money Transfer",
    "keys": "exchange rate guide: british pound to nigerian naira gbp to ngn money transfer remittance foreign exchange currency exchange rate"
},
    {
    "name": "Exchange Rate Guide",
    "url": "/money-transfer/exchange-rates/",
    "icon": "💱",
    "category": "Money Transfer",
    "keys": "exchange rate guide exchange rates money transfer remittance foreign exchange currency exchange rate"
},
    {
    "name": "Exchange Rate Guide: Saudi Riyal to Pakistani Rupee",
    "url": "/money-transfer/exchange-rates/sar-to-pkr/",
    "icon": "💱",
    "category": "Money Transfer",
    "keys": "exchange rate guide: saudi riyal to pakistani rupee sar to pkr money transfer remittance foreign exchange currency exchange rate"
},
    {
    "name": "Exchange Rate Guide: US Dollar to Chinese Yuan (USD to CNY)",
    "url": "/money-transfer/exchange-rates/usd-to-cny/",
    "icon": "💱",
    "category": "Money Transfer",
    "keys": "exchange rate guide: us dollar to chinese yuan (usd to cny) usd to cny money transfer remittance foreign exchange currency exchange rate"
},
    {
    "name": "Exchange Rate Guide: US Dollar to Indian Rupee",
    "url": "/money-transfer/exchange-rates/usd-to-inr/",
    "icon": "💱",
    "category": "Money Transfer",
    "keys": "exchange rate guide: us dollar to indian rupee usd to inr money transfer remittance foreign exchange currency exchange rate"
},
    {
    "name": "Exchange Rate Guide: US Dollar to Mexican Peso",
    "url": "/money-transfer/exchange-rates/usd-to-mxn/",
    "icon": "💱",
    "category": "Money Transfer",
    "keys": "exchange rate guide: us dollar to mexican peso usd to mxn money transfer remittance foreign exchange currency exchange rate"
},
    {
    "name": "Exchange Rate Guide: US Dollar to Philippine Peso",
    "url": "/money-transfer/exchange-rates/usd-to-php/",
    "icon": "💱",
    "category": "Money Transfer",
    "keys": "exchange rate guide: us dollar to philippine peso usd to php money transfer remittance foreign exchange currency exchange rate"
},
    {
    "name": "Money Transfer Hub: Calculators, Guides & Reviews",
    "url": "/money-transfer/",
    "icon": "🌐",
    "category": "Money Transfer",
    "keys": "money transfer hub: calculators, guides & reviews money transfer money transfer remittance foreign exchange currency hub directory"
},
    {
    "name": "International Money Transfer Provider Comparisons",
    "url": "/money-transfer/provider-comparisons/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "international money transfer provider comparisons provider comparisons money transfer remittance foreign exchange currency provider comparison"
},
    {
    "name": "Instarem vs Remitly: Money Transfer Guide",
    "url": "/money-transfer/provider-comparisons/instarem-vs-remitly/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "instarem vs remitly: money transfer guide instarem vs remitly money transfer remittance foreign exchange currency provider comparison remitly economy express cash pickup bank deposit home delivery"
},
    {
    "name": "OFX vs CurrencyFair: Money Transfer Guide",
    "url": "/money-transfer/provider-comparisons/ofx-vs-currencyfair/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "ofx vs currencyfair: money transfer guide ofx vs currencyfair money transfer remittance foreign exchange currency provider comparison ofx ozforex large sum transfer broker forward contract target rate 10000+"
},
    {
    "name": "OFX vs XE: Money Transfer Comparison",
    "url": "/money-transfer/provider-comparisons/ofx-vs-xe/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "ofx vs xe: money transfer comparison ofx vs xe money transfer remittance foreign exchange currency provider comparison ofx ozforex large sum transfer broker forward contract target rate 10000+"
},
    {
    "name": "PayPal vs Western Union: Transfer Guide",
    "url": "/money-transfer/provider-comparisons/paypal-vs-western-union/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "paypal vs western union: transfer guide paypal vs western union money transfer remittance foreign exchange currency provider comparison western union wu cash pickup agent location wire money"
},
    {
    "name": "Remitly vs Western Union: Money Transfer Comparison",
    "url": "/money-transfer/provider-comparisons/remitly-vs-western-union/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "remitly vs western union: money transfer comparison remitly vs western union money transfer remittance foreign exchange currency provider comparison remitly economy express cash pickup bank deposit home delivery"
},
    {
    "name": "Remitly vs Xoom: Money Transfer Guide",
    "url": "/money-transfer/provider-comparisons/remitly-vs-xoom/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "remitly vs xoom: money transfer guide remitly vs xoom money transfer remittance foreign exchange currency provider comparison remitly economy express cash pickup bank deposit home delivery"
},
    {
    "name": "Wise vs Traditional Bank Transfer",
    "url": "/money-transfer/provider-comparisons/wise-vs-bank-transfer/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "wise vs traditional bank transfer wise vs bank transfer money transfer remittance foreign exchange currency provider comparison wise transferwise mid-market rate borderless account debit card fca"
},
    {
    "name": "Wise vs CurrencyFair: Money Transfer Comparison",
    "url": "/money-transfer/provider-comparisons/wise-vs-currencyfair/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "wise vs currencyfair: money transfer comparison wise vs currencyfair money transfer remittance foreign exchange currency provider comparison wise transferwise mid-market rate borderless account debit card fca"
},
    {
    "name": "Wise vs Instarem: Money Transfer Comparison",
    "url": "/money-transfer/provider-comparisons/wise-vs-instarem/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "wise vs instarem: money transfer comparison wise vs instarem money transfer remittance foreign exchange currency provider comparison wise transferwise mid-market rate borderless account debit card fca"
},
    {
    "name": "Wise vs OFX: Money Transfer Comparison Guide",
    "url": "/money-transfer/provider-comparisons/wise-vs-ofx/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "wise vs ofx: money transfer comparison guide wise vs ofx money transfer remittance foreign exchange currency provider comparison wise transferwise mid-market rate borderless account debit card fca"
},
    {
    "name": "Wise vs PayPal: International Money Transfer Comparison",
    "url": "/money-transfer/provider-comparisons/wise-vs-paypal/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "wise vs paypal: international money transfer comparison wise vs paypal money transfer remittance foreign exchange currency provider comparison wise transferwise mid-market rate borderless account debit card fca"
},
    {
    "name": "Wise vs Remitly: Money Transfer Comparison Guide",
    "url": "/money-transfer/provider-comparisons/wise-vs-remitly/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "wise vs remitly: money transfer comparison guide wise vs remitly money transfer remittance foreign exchange currency provider comparison wise transferwise mid-market rate borderless account debit card fca"
},
    {
    "name": "Wise vs Western Union: Money Transfer Guide",
    "url": "/money-transfer/provider-comparisons/wise-vs-western-union/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "wise vs western union: money transfer guide wise vs western union money transfer remittance foreign exchange currency provider comparison wise transferwise mid-market rate borderless account debit card fca"
},
    {
    "name": "Wise vs XE: Money Transfer Comparison Guide",
    "url": "/money-transfer/provider-comparisons/wise-vs-xe/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "wise vs xe: money transfer comparison guide wise vs xe money transfer remittance foreign exchange currency provider comparison wise transferwise mid-market rate borderless account debit card fca"
},
    {
    "name": "Wise vs Xoom: Money Transfer Guide",
    "url": "/money-transfer/provider-comparisons/wise-vs-xoom/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "wise vs xoom: money transfer guide wise vs xoom money transfer remittance foreign exchange currency provider comparison wise transferwise mid-market rate borderless account debit card fca"
},
    {
    "name": "XE vs CurrencyFair: Money Transfer Comparison",
    "url": "/money-transfer/provider-comparisons/xe-vs-currencyfair/",
    "icon": "⚖️",
    "category": "Money Transfer",
    "keys": "xe vs currencyfair: money transfer comparison xe vs currencyfair money transfer remittance foreign exchange currency provider comparison xe money transfer xe.com currency converter hiFX wire"
},
    {
    "name": "CurrencyFair Review 2026: P2P Marketplace Fees, Rates & Verdict",
    "url": "/money-transfer/provider-reviews/currencyfair-review/",
    "icon": "⭐",
    "category": "Money Transfer",
    "keys": "currencyfair review 2026: p2p marketplace fees, rates & verdict currencyfair review money transfer remittance foreign exchange currency provider review"
},
    {
    "name": "Money Transfer Provider Reviews",
    "url": "/money-transfer/provider-reviews/",
    "icon": "⭐",
    "category": "Money Transfer",
    "keys": "money transfer provider reviews provider reviews money transfer remittance foreign exchange currency provider review"
},
    {
    "name": "Instarem Review 2026: Asian Remittance Fees, Rates & Verdict",
    "url": "/money-transfer/provider-reviews/instarem-review/",
    "icon": "⭐",
    "category": "Money Transfer",
    "keys": "instarem review 2026: asian remittance fees, rates & verdict instarem review money transfer remittance foreign exchange currency provider review"
},
    {
    "name": "OFX Money Transfer Review 2026: Large Transfer Fees, Rates & Verdict",
    "url": "/money-transfer/provider-reviews/ofx-review/",
    "icon": "⭐",
    "category": "Money Transfer",
    "keys": "ofx money transfer review 2026: large transfer fees, rates & verdict ofx review money transfer remittance foreign exchange currency provider review ofx ozforex large sum transfer broker forward contract target rate 10000+"
},
    {
    "name": "Payoneer Independent Review (2026)",
    "url": "/money-transfer/provider-reviews/payoneer-review/",
    "icon": "⭐",
    "category": "Money Transfer",
    "keys": "payoneer independent review (2026) payoneer review money transfer remittance foreign exchange currency provider review"
},
    {
    "name": "PayPal Money Transfer Review 2026: Fees, FX Rates & Verdict",
    "url": "/money-transfer/provider-reviews/paypal-review/",
    "icon": "⭐",
    "category": "Money Transfer",
    "keys": "paypal money transfer review 2026: fees, fx rates & verdict paypal review money transfer remittance foreign exchange currency provider review"
},
    {
    "name": "Remitly Review 2026: Express vs Economy Fees, Speed & Verdict",
    "url": "/money-transfer/provider-reviews/remitly-review/",
    "icon": "⭐",
    "category": "Money Transfer",
    "keys": "remitly review 2026: express vs economy fees, speed & verdict remitly review money transfer remittance foreign exchange currency provider review remitly economy express cash pickup bank deposit home delivery"
},
    {
    "name": "Revolut Independent Review (2026)",
    "url": "/money-transfer/provider-reviews/revolut-review/",
    "icon": "⭐",
    "category": "Money Transfer",
    "keys": "revolut independent review (2026) revolut review money transfer remittance foreign exchange currency provider review revolut multi-currency account premium metal exchange rates"
},
    {
    "name": "TorFX Independent Review (2026)",
    "url": "/money-transfer/provider-reviews/torfx-review/",
    "icon": "⭐",
    "category": "Money Transfer",
    "keys": "torfx independent review (2026) torfx review money transfer remittance foreign exchange currency provider review"
},
    {
    "name": "Western Union Review 2026: Agent Network, Cash Pickup, Fees & Verdict",
    "url": "/money-transfer/provider-reviews/western-union-review/",
    "icon": "⭐",
    "category": "Money Transfer",
    "keys": "western union review 2026: agent network, cash pickup, fees & verdict western union review money transfer remittance foreign exchange currency provider review western union wu cash pickup agent location wire money"
},
    {
    "name": "Wise Review 2026: Mid-Market Exchange Rates, Fees & Verdict",
    "url": "/money-transfer/provider-reviews/wise-review/",
    "icon": "⭐",
    "category": "Money Transfer",
    "keys": "wise review 2026: mid-market exchange rates, fees & verdict wise review money transfer remittance foreign exchange currency provider review wise transferwise mid-market rate borderless account debit card fca"
},
    {
    "name": "WorldRemit Independent Review (2026)",
    "url": "/money-transfer/provider-reviews/worldremit-review/",
    "icon": "⭐",
    "category": "Money Transfer",
    "keys": "worldremit independent review (2026) worldremit review money transfer remittance foreign exchange currency provider review"
},
    {
    "name": "XE Money Transfer Review 2026: Zero Transfer Fees, Rates & Verdict",
    "url": "/money-transfer/provider-reviews/xe-review/",
    "icon": "⭐",
    "category": "Money Transfer",
    "keys": "xe money transfer review 2026: zero transfer fees, rates & verdict xe review money transfer remittance foreign exchange currency provider review xe money transfer xe.com currency converter hiFX wire"
},
    {
    "name": "SWIFT & IBAN Guide",
    "url": "/money-transfer/swift-iban/",
    "icon": "🏦",
    "category": "Money Transfer",
    "keys": "swift & iban guide swift iban money transfer remittance foreign exchange currency banking codes"
},
    {
        "name": "Moratorium Interest Calculator",
        "url": "/moratorium-interest-calculator/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "moratorium interest calculator moratorium interest calculator loans loans formula finance calculator"
    },
    {
        "name": "Mortgage Balance Calculator",
        "url": "/mortgage-balance/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "mortgage balance mortgage balance calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Mudra Loan EMI Calculator",
        "url": "/mudra-loan-emi/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "mudra loan emi mudra loan emi calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Multiple Goal Planner",
        "url": "/multiple-goals/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "multiple goals multiple goal planner planning planning formula finance calculator"
    },
    {
        "name": "Mutual Fund Expense Ratio Impact",
        "url": "/mutual-fund-expense-ratio-impact/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "mutual fund expense ratio impact mutual fund expense ratio impact mutual funds stocks formula finance calculator mutual fund sip systematic investment plan compounding wealth returns"
    },
    {
        "name": "Mutual Fund Portfolio Overlap Diversification Tool Calculator",
        "url": "/portfolio-overlap/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "portfolio overlap mutual fund portfolio overlap diversification tool calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Mutual Fund Return Calculator",
        "url": "/mutual-fund-returns/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "mutual fund returns mutual fund return calculator mutual funds stocks formula finance calculator mutual fund sip systematic investment plan compounding wealth returns"
    },
    {
        "name": "National Savings Certificate (NSC) Calculator",
        "url": "/nsc-calculator/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "nsc calculator national savings certificate (nsc) calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "Net Present Value (NPV) Calculator",
        "url": "/npv-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "npv calculator net present value (npv) calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Net Worth Calculator",
        "url": "/net-worth/",
        "icon": "\ud83d\udc64",
        "category": "Personal",
        "keys": "net worth net worth calculator personal personal formula finance calculator"
    },
    {
        "name": "No Cost EMI Calculator",
        "url": "/no-cost-emi/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "no cost emi no cost emi calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Notice Period Pay Buyout Tax & Cost Calculator",
        "url": "/notice-period-buyout-tax-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "notice period buyout tax calculator notice period pay buyout tax & cost calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Notice Period Pay Recovery Calculator",
        "url": "/notice-period-pay-recovery/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "notice period pay recovery notice period pay recovery calculator salary salary formula finance calculator"
    },
    {
        "name": "NPS Calculator",
        "url": "/nps/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "nps nps calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "NPS Tier 1 vs Tier 2 Calculator",
        "url": "/nps-tier-1-vs-tier-2/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "nps tier 1 vs tier 2 nps tier 1 vs tier 2 calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "NPS Tier I vs Tier II Optimizer",
        "url": "/nps-optimizer-2026/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "nps optimizer 2026 nps tier i vs tier ii optimizer govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "NPS vs EPF vs PPF Calculator",
        "url": "/nps-vs-epf-vs-ppf/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "nps vs epf vs ppf nps vs epf vs ppf calculator salary salary formula finance calculator take home pay net salary gross deduction ctc epf pf gratuity hra rent allowance post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "NRE vs NRO Account Tax Calculator",
        "url": "/nre-vs-nro-taxation-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "nre vs nro taxation calculator nre vs nro account tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "NRI Repatriation Calculator (NRO)",
        "url": "/nri-repatriation-limit-calculator/",
        "icon": "\ud83d\udc64",
        "category": "Personal",
        "keys": "nri repatriation limit calculator nri repatriation calculator (nro) personal personal formula finance calculator"
    },
    {
        "name": "Operating Leverage Calculator",
        "url": "/operating-leverage/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "operating leverage operating leverage calculator business business formula finance calculator"
    },
    {
        "name": "Opportunity Cost Calculator",
        "url": "/opportunity-cost-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "opportunity cost calculator opportunity cost calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Option IV Rank (IVR) & Percentile Calculator",
        "url": "/option-iv-rank-percentile/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "option iv rank percentile option iv rank (ivr) & percentile calculator trading trading formula finance calculator nifty banknifty stock trading derivatives calls puts payoff greeks delta theta gamma vega iv implied volatility margin"
    },
    {
        "name": "Option Payoff Calculator",
        "url": "/option-payoff-calculator/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "option payoff calculator option payoff calculator trading trading formula finance calculator nifty banknifty stock trading derivatives calls puts payoff greeks delta theta gamma vega iv implied volatility margin"
    },
    {
        "name": "Option Selling Margin & ROI Calculator",
        "url": "/option-selling-roi-calculator/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "option selling roi calculator option selling margin & roi calculator trading trading formula finance calculator nifty banknifty stock trading derivatives calls puts payoff greeks delta theta gamma vega iv implied volatility margin"
    },
    {
        "name": "Option Wheel Strategy (CSP + Covered Call) ROI Calculator",
        "url": "/nifty-wheel-strategy-roi/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "nifty wheel strategy roi option wheel strategy (csp + covered call) roi calculator trading trading formula finance calculator"
    },
    {
        "name": "Options Profit Calculator",
        "url": "/options-profit/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "options profit options profit calculator trading trading formula finance calculator nifty banknifty stock trading derivatives calls puts payoff greeks delta theta gamma vega iv implied volatility margin"
    },
    {
        "name": "P2P Lending Net Return Calculator",
        "url": "/peer-to-peer-p2p-lending-returns/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "peer to peer p2p lending returns p2p lending net return calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Passive Income Calculator",
        "url": "/passive-income/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "passive income passive income calculator planning planning formula finance calculator"
    },
    {
        "name": "Payback Period Calculator",
        "url": "/payback-period-calculator/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "payback period calculator payback period calculator business business formula finance calculator"
    },
    {
        "name": "PEG Ratio Calculator",
        "url": "/peg-ratio-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "peg ratio calculator peg ratio calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Percentage Calculator",
        "url": "/percentage/",
        "icon": "\ud83d\udc64",
        "category": "Personal",
        "keys": "percentage percentage calculator personal personal formula finance calculator"
    },
    {
        "name": "Personal Loan EMI Calculator",
        "url": "/personal-loan-emi/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "personal loan emi personal loan emi calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "PF Withdrawal Taxability & TDS Calculator",
        "url": "/pf-withdrawal-taxability-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "pf withdrawal taxability calculator pf withdrawal taxability & tds calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Piotroski F-Score Calculator",
        "url": "/piotroski-score-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "piotroski score calculator piotroski f-score calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Portfolio Beta Volatility Calculator",
        "url": "/portfolio-beta/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "portfolio beta portfolio beta volatility calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Portfolio Rebalancing Calculator",
        "url": "/portfolio-rebalancing/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "portfolio rebalancing portfolio rebalancing calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Portfolio Return Calculator",
        "url": "/portfolio-return-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "portfolio return calculator portfolio return calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Position Size Calculator",
        "url": "/position-size-calculator/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "position size calculator position size calculator trading trading formula finance calculator"
    },
    {
        "name": "Post Office Monthly Income (POMIS) Calculator",
        "url": "/pomis-calculator/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "pomis calculator post office monthly income (pomis) calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "Post-Tax Fixed Deposit FD Return Calculator",
        "url": "/post-tax-fd-returns/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "post tax fd returns post-tax fixed deposit fd return calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "PPF Calculator",
        "url": "/ppf/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "ppf ppf calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "Pradhan Mantri Vaya Vandana Yojana PMVVY Calculator",
        "url": "/pmvvy-calculator/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "pmvvy calculator pradhan mantri vaya vandana yojana pmvvy calculator govt schemes govtschemes formula finance calculator"
    },
    {
        "name": "Pre-EMI Interest Calculator",
        "url": "/pre-emi-interest-calculator/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "pre emi interest calculator pre-emi interest calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Present Value (PV) Calculator",
        "url": "/present-value/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "present value present value (pv) calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Professional Tax Calculator (State-wise)",
        "url": "/professional-tax-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "professional tax calculator professional tax calculator (state-wise) tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Profit Margin Calculator",
        "url": "/margin-calculator/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "margin calculator profit margin calculator business business formula finance calculator"
    },
    {
        "name": "Profit Margin Calculator",
        "url": "/profit-margin/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "profit margin profit margin calculator business business formula finance calculator"
    },
    {
        "name": "Property Appreciation Calculator",
        "url": "/property-appreciation/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "property appreciation property appreciation calculator real estate realestate formula finance calculator"
    },
    {
        "name": "Property Area & Plot Size Converter",
        "url": "/property-area-converter/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "property area converter property area & plot size converter real estate realestate formula finance calculator"
    },
    {
        "name": "Property Depreciation SLM vs WDV Calculator",
        "url": "/property-depreciation-slm-vs-wdv/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "property depreciation slm vs wdv property depreciation slm vs wdv calculator real estate realestate formula finance calculator"
    },
    {
        "name": "Property ROI Calculator",
        "url": "/property-roi/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "property roi property roi calculator real estate realestate formula finance calculator"
    },
    {
        "name": "Protective Put Portfolio Hedging Cost Calculator",
        "url": "/protective-put-hedge-cost/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "protective put hedge cost protective put portfolio hedging cost calculator trading trading formula finance calculator"
    },
    {
        "name": "Quick Ratio Calculator",
        "url": "/quick-ratio/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "quick ratio quick ratio calculator business business formula finance calculator"
    },
    {
        "name": "Real Estate vs Equity Calculator",
        "url": "/real-estate-vs-equity/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "real estate vs equity real estate vs equity calculator real estate realestate formula finance calculator"
    },
    {
        "name": "Real Return Calculator",
        "url": "/real-return/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "real return real return calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Recurring Deposit (RD) Calculator",
        "url": "/rd/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "rd recurring deposit (rd) calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "REIT & InvIT Dividend Distribution Yield & Tax Calculator",
        "url": "/reit-invit-dividend-tax-yield/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "reit invit dividend tax yield reit & invit dividend distribution yield & tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "REIT & InvIT Tax Calculator",
        "url": "/reit-dividend-tax-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "reit dividend tax calculator reit & invit tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Remote vs. Office Work Savings Calculator",
        "url": "/remote-vs-office-calculator/",
        "icon": "\ud83d\udc64",
        "category": "Personal",
        "keys": "remote vs office calculator remote vs. office work savings calculator personal personal formula finance calculator"
    },
    {
        "name": "Rent vs Buy Calculator",
        "url": "/rent-vs-buy-calculator/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "rent vs buy calculator rent vs buy calculator real estate realestate formula finance calculator"
    },
    {
        "name": "Rental Yield Calculator",
        "url": "/rental-yield/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "rental yield rental yield calculator real estate realestate formula finance calculator"
    },
    {
        "name": "Required CAGR Calculator",
        "url": "/required-cagr-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "required cagr calculator required cagr calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Retirement Calculator",
        "url": "/retirement/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "retirement retirement calculator planning planning formula finance calculator fire financial independence retire early pension corpus 4 percent rule"
    },
    {
        "name": "Retirement Withdrawal Calculator",
        "url": "/retirement-withdrawal/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "retirement withdrawal retirement withdrawal calculator planning planning formula finance calculator fire financial independence retire early pension corpus 4 percent rule"
    },
    {
        "name": "Return on Capital Employed ROCE Calculator",
        "url": "/roce-calculator/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "roce calculator return on capital employed roce calculator business business formula finance calculator"
    },
    {
        "name": "Return on Equity ROE Calculator",
        "url": "/roe-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "roe calculator return on equity roe calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Risk Reward Calculator",
        "url": "/risk-reward-calculator/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "risk reward calculator risk reward calculator trading trading formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "ROI Calculator",
        "url": "/roi-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "roi calculator roi calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Rolling Returns Calculator",
        "url": "/rolling-returns/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "rolling returns rolling returns calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Rule of 72 Calculator & Guide",
        "url": "/rule-of-72/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "rule of 72 rule of 72 calculator & guide mutual funds stocks formula finance calculator"
    },
    {
        "name": "SaaS & Subscription Leak Audit Tool",
        "url": "/subscription-leak-audit/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "subscription leak audit saas & subscription leak audit tool business business formula finance calculator"
    },
    {
        "name": "SaaS Unit Economics Calculator",
        "url": "/saas-metrics-calculator/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "saas metrics calculator saas unit economics calculator business business formula finance calculator"
    },
    {
        "name": "Salary Breakup Calculator",
        "url": "/salary-breakup/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "salary breakup salary breakup calculator salary salary formula finance calculator take home pay net salary gross deduction ctc epf pf gratuity hra rent allowance"
    },
    {
        "name": "Salary Hike Calculator",
        "url": "/salary-hike/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "salary hike salary hike calculator salary salary formula finance calculator take home pay net salary gross deduction ctc epf pf gratuity hra rent allowance"
    },
    {
        "name": "Savings Bank Interest Calculator",
        "url": "/savings-bank-interest/",
        "icon": "\ud83c\udfe6",
        "category": "Personal",
        "keys": "savings bank interest calculator personal finance calculator bank interest 80tta"
    },
    {
        "name": "Savings Goal Calculator",
        "url": "/savings-goal/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "savings goal savings goal calculator planning planning formula finance calculator"
    },
    {
        "name": "Savings Rate Calculator",
        "url": "/savings-rate/",
        "icon": "\ud83d\udc64",
        "category": "Personal",
        "keys": "savings rate savings rate calculator personal personal formula finance calculator"
    },
    {
        "name": "Section 10(37) Compulsory Land Acquisition Exemption",
        "url": "/sec-10-37-land-acquisition/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "sec 10 37 land acquisition section 10(37) compulsory land acquisition exemption tax tax formula finance calculator land measurement converter area square feet meter yard bigha gaj acre guntha registry"
    },
    {
        "name": "Section 40(b) LLP Partner Remuneration Calculator",
        "url": "/llp-partner-remuneration-40b/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "llp partner remuneration 40b section 40(b) llp partner remuneration calculator business business formula finance calculator"
    },
    {
        "name": "Section 44AD Presumptive Tax Calculator",
        "url": "/44ad-presumptive-tax-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "44ad presumptive tax calculator section 44ad presumptive tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Section 44ADA Presumptive Tax Calculator",
        "url": "/44ada-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "44ada calculator section 44ada presumptive tax calculator tax tax formula finance calculator"
    },
    {
        "name": "Section 44AE Calculator",
        "url": "/44ae-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "44ae calculator section 44ae calculator tax tax formula finance calculator"
    },
    {
        "name": "Section 54 & 54F Tax Exemption Calculator",
        "url": "/section-54-54f-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "section 54 54f calculator section 54 & 54f tax exemption calculator tax tax formula finance calculator"
    },
    {
        "name": "Section 54B Agricultural Land Capital Gain Calculator",
        "url": "/sec-54b-agricultural-land/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "sec 54b agricultural land section 54b agricultural land capital gain calculator tax tax formula finance calculator land measurement converter area square feet meter yard bigha gaj acre guntha registry"
    },
    {
        "name": "Section 54EC Capital Gain Bonds Tax Calculator",
        "url": "/sec-54ec-capital-gain-bonds-tax/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "sec 54ec capital gain bonds tax section 54ec capital gain bonds tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Section 54EC Capital Gains Bond Calculator",
        "url": "/section-54ec-bond-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "section 54ec bond calculator section 54ec capital gains bond calculator tax tax formula finance calculator"
    },
    {
        "name": "Section 54F Capital Gain Exemption Calculator",
        "url": "/sec-54f-capital-gain-exemption/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "sec 54f capital gain exemption section 54f capital gain exemption calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Section 80C Tax Saving Calculator",
        "url": "/80c-tax-saving/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "80c tax saving section 80c tax saving calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Section 80D Tax Saving Calculator",
        "url": "/80d-tax-saving-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "80d tax saving calculator section 80d tax saving calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Section 80DD Disability Dependent Tax Calculator",
        "url": "/sec-80dd-dependent-tax/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "sec 80dd dependent tax section 80dd disability dependent tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Section 80DDB Critical Illness Medical Deduction Calculator",
        "url": "/sec-80ddb-critical-illness/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "sec 80ddb critical illness section 80ddb critical illness medical deduction calculator tax tax formula finance calculator"
    },
    {
        "name": "Section 80E Education Loan Tax Calculator",
        "url": "/sec-80e-education-loan/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "sec 80e education loan section 80e education loan tax calculator tax tax formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Section 80EEA Home Loan Tax Calculator",
        "url": "/sec-80eea-home-loan/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "sec 80eea home loan section 80eea home loan tax calculator tax tax formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Section 80EEB EV Loan Interest Tax Calculator",
        "url": "/sec-80eeb-ev-loan-tax-deduction/",
        "icon": "\u26a1",
        "category": "EV & Green",
        "keys": "sec 80eeb ev loan tax deduction section 80eeb ev loan interest tax calculator ev & green ev formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Section 80EEB EV Loan Tax Calculator",
        "url": "/sec-80eeb-electric-vehicle/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "sec 80eeb electric vehicle section 80eeb ev loan tax calculator tax tax formula finance calculator"
    },
    {
        "name": "Section 80G Donation Tax Deduction Calculator",
        "url": "/80g-donation-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "80g donation calculator section 80g donation tax deduction calculator tax tax formula finance calculator"
    },
    {
        "name": "Section 80GGA Scientific Research Donation Calculator",
        "url": "/sec-80gga-scientific-donation/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "sec 80gga scientific donation section 80gga scientific research donation calculator tax tax formula finance calculator"
    },
    {
        "name": "Section 80TTB Senior Citizen Tax Calculator",
        "url": "/sec-80ttb-senior-citizen-tax/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "sec 80ttb senior citizen tax section 80ttb senior citizen tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Section 80U Disability Tax Calculator",
        "url": "/sec-80u-disability-tax/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "sec 80u disability tax section 80u disability tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Section 87A Rebate Eligibility Calculator",
        "url": "/section-87a-rebate/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "section 87a rebate section 87a rebate eligibility calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Section 89 Salary Arrears Tax Relief Calculator",
        "url": "/salary-arrears-tax-relief-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "salary arrears tax relief calculator section 89 salary arrears tax relief calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven take home pay net salary gross deduction ctc epf pf gratuity hra rent allowance"
    },
    {
        "name": "Senior Citizen Savings Scheme (SCSS) Calculator",
        "url": "/scss-calculator/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "scss calculator senior citizen savings scheme (scss) calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "Sequence of Returns Risk (SRR) Simulator",
        "url": "/srr-simulator/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "srr simulator sequence of returns risk (srr) simulator planning planning formula finance calculator"
    },
    {
        "name": "Set Off and Carry Forward of Losses Calculator",
        "url": "/set-off-carry-forward-losses-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "set off carry forward losses calculator set off and carry forward of losses calculator tax tax formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "SGB Secondary Market Yield Calculator",
        "url": "/sovereign-gold-bond-secondary-market-yield/",
        "icon": "\ud83d\udc64",
        "category": "Personal",
        "keys": "sovereign gold bond secondary market yield sgb secondary market yield calculator personal personal formula finance calculator"
    },
    {
        "name": "SGB vs Physical Gold vs Digital Gold Calculator",
        "url": "/gold-vs-sgb-vs-digital-gold/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "gold vs sgb vs digital gold sgb vs physical gold vs digital gold calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Share Buyback vs Dividend Tax Calculator",
        "url": "/buyback-vs-dividend-tax/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "buyback vs dividend tax share buyback vs dividend tax calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Sharpe Ratio Calculator",
        "url": "/sharpe-ratio/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "sharpe ratio sharpe ratio calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Side Income Calculator",
        "url": "/side-income/",
        "icon": "\ud83d\udc64",
        "category": "Personal",
        "keys": "side income side income calculator personal personal formula finance calculator"
    },
    {
        "name": "Simple Interest Calculator",
        "url": "/simple-interest/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "simple interest simple interest calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "SIP Calculator",
        "url": "/sip/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "sip sip calculator mutual funds stocks formula finance calculator mutual fund sip systematic investment plan compounding wealth returns"
    },
    {
        "name": "SIP Cost of Delay Calculator",
        "url": "/sip-cost-of-delay/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "sip cost of delay sip cost of delay calculator mutual funds stocks formula finance calculator mutual fund sip systematic investment plan compounding wealth returns"
    },
    {
        "name": "SIP vs FD Calculator",
        "url": "/sip-vs-fd/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "sip vs fd sip vs fd calculator govt schemes govtschemes formula finance calculator mutual fund sip systematic investment plan compounding wealth returns post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "Solar + EV Home Ecosystem ROI Calculator",
        "url": "/solar-ev-ecosystem/",
        "icon": "\u26a1",
        "category": "EV & Green",
        "keys": "solar ev ecosystem solar + ev home ecosystem roi calculator ev & green ev formula finance calculator"
    },
    {
        "name": "Solar Rooftop ROI & Subsidy Calculator",
        "url": "/solar-rooftop-calculator/",
        "icon": "\u26a1",
        "category": "EV & Green",
        "keys": "solar rooftop calculator solar rooftop roi & subsidy calculator ev & green ev formula finance calculator"
    },
    {
        "name": "Sortino Ratio Calculator",
        "url": "/sortino-ratio/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "sortino ratio sortino ratio calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Sovereign Gold Bond SGB Returns Calculator",
        "url": "/sgb-returns-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "sgb returns calculator sovereign gold bond sgb returns calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Stamp Duty & Registration",
        "url": "/stamp-duty/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "stamp duty stamp duty & registration real estate realestate formula finance calculator land measurement converter area square feet meter yard bigha gaj acre guntha registry"
    },
    {
        "name": "Startup Burn Rate & Runway Calculator",
        "url": "/startup-burn-rate-runway/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "startup burn rate runway startup burn rate & runway calculator business business formula finance calculator"
    },
    {
        "name": "Step-Down EMI Calculator",
        "url": "/step-down-emi-calculator/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "step down emi calculator step-down emi calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Step-Up Loan EMI & Repayment Optimizer",
        "url": "/step-up-loan-calculator/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "step up loan calculator step-up loan emi & repayment optimizer loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Step-Up SIP Calculator",
        "url": "/step-up-sip/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "step up sip step-up sip calculator mutual funds stocks formula finance calculator mutual fund sip systematic investment plan compounding wealth returns"
    },
    {
        "name": "Stock Average Calculator",
        "url": "/stock-average/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "stock average stock average calculator trading trading formula finance calculator"
    },
    {
        "name": "Stock Pivot Point Calculator",
        "url": "/pivot-point-calculator/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "pivot point calculator stock pivot point calculator trading trading formula finance calculator"
    },
    {
        "name": "Stock Position Size Calculator",
        "url": "/stock-position-size-calculator/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "stock position size calculator stock position size calculator trading trading formula finance calculator"
    },
    {
        "name": "Stop Loss Calculator",
        "url": "/stop-loss/",
        "icon": "\ud83d\udcca",
        "category": "Trading",
        "keys": "stop loss stop loss calculator trading trading formula finance calculator nifty banknifty stock trading derivatives calls puts payoff greeks delta theta gamma vega iv implied volatility margin"
    },
    {
        "name": "STP Calculator",
        "url": "/stp-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "stp calculator stp calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Sukanya Samriddhi Yojana (SSY) Calculator",
        "url": "/ssy/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Govt Schemes",
        "keys": "ssy sukanya samriddhi yojana (ssy) calculator govt schemes govtschemes formula finance calculator post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "Superannuation Fund Calculator",
        "url": "/superannuation-calculator/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "superannuation calculator superannuation fund calculator salary salary formula finance calculator"
    },
    {
        "name": "Surcharge & Marginal Relief Calculator",
        "url": "/surcharge-marginal-relief-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "surcharge marginal relief calculator surcharge & marginal relief calculator tax tax formula finance calculator"
    },
    {
        "name": "SWP Calculator",
        "url": "/swp/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "swp swp calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Take Home Salary Calculator",
        "url": "/take-home-salary/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "take home salary take home salary calculator salary salary formula finance calculator take home pay net salary gross deduction ctc epf pf gratuity hra rent allowance"
    },
    {
        "name": "Target Amount SIP Calculator",
        "url": "/target-sip-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "target sip calculator target amount sip calculator mutual funds stocks formula finance calculator mutual fund sip systematic investment plan compounding wealth returns"
    },
    {
        "name": "Tax Loss Harvesting Calculator",
        "url": "/tax-loss-harvesting/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "tax loss harvesting tax loss harvesting calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Tax Regime Breakeven",
        "url": "/new-old-tax-breakeven/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "new old tax breakeven tax regime breakeven tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "TCS Calculator",
        "url": "/tcs-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "tcs calculator tcs calculator tax tax formula finance calculator"
    },
    {
        "name": "TDS Calculator",
        "url": "/tds-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "tds calculator tds calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "TDS Late Payment Penalty Calculator",
        "url": "/tds-late-payment-penalty-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "tds late payment penalty calculator tds late payment penalty calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "TDS on FD Interest Calculator",
        "url": "/tds-on-fd-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "tds on fd calculator tds on fd interest calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven post office govt scheme small savings tax free interest fixed deposit recurring sukanya samriddhi ssy girl child scheme"
    },
    {
        "name": "TDS on Property Sale (Section 194-IA) Calculator",
        "url": "/tds-on-property-sale-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "tds on property sale calculator tds on property sale (section 194-ia) calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "TDS on Rent (Sec 194-IB) Calculator",
        "url": "/tds-on-rent-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "tds on rent calculator tds on rent (sec 194-ib) calculator tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "TDS on Salary Calculator (Section 192)",
        "url": "/tds-on-salary-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "tds on salary calculator tds on salary calculator (section 192) tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven take home pay net salary gross deduction ctc epf pf gratuity hra rent allowance"
    },
    {
        "name": "Term Insurance Calculator",
        "url": "/term-insurance-calculator/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "term insurance calculator term insurance calculator planning planning formula finance calculator"
    },
    {
        "name": "Time to Financial Freedom Calculator",
        "url": "/time-to-financial-freedom/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "time to financial freedom time to financial freedom calculator planning planning formula finance calculator"
    },
    {
        "name": "Time Value of Money Calculator",
        "url": "/time-value-of-money/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "time value of money time value of money calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Treasury Bills (T-Bill) Yield Calculator",
        "url": "/tbill-yield-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "tbill yield calculator treasury bills t-bill yield calculator mutual funds debt fixed income finance calculator"
    },
    {
        "name": "Treynor Ratio Calculator",
        "url": "/treynor-ratio/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "treynor ratio treynor ratio calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "Trust & NGO Tax Calculator (Sec 11)",
        "url": "/trust-tax-calculator/",
        "icon": "\ud83d\udcd1",
        "category": "Tax",
        "keys": "trust tax calculator trust & ngo tax calculator (sec 11) tax tax formula finance calculator income tax itr deduction exemption slab regime budget 87a 80c 80d capital gains surcharge cess old new breakeven"
    },
    {
        "name": "Two-Wheeler Loan EMI Calculator",
        "url": "/two-wheeler-loan-emi/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "two wheeler loan emi two-wheeler loan emi calculator loans loans formula finance calculator emi interest amortization principal repayment tenure bank cibil score credit"
    },
    {
        "name": "Vacation Goal Calculator",
        "url": "/vacation-goal/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "vacation goal vacation goal calculator planning planning formula finance calculator"
    },
    {
        "name": "WACC Calculator",
        "url": "/wacc/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "wacc wacc calculator business business formula finance calculator"
    },
    {
        "name": "Wealth Projection Calculator",
        "url": "/wealth-projection/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "wealth projection wealth projection calculator planning planning formula finance calculator"
    },
    {
        "name": "Wedding Cost & Marriage Planner",
        "url": "/marriage-planner/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "marriage planner wedding cost & marriage planner planning planning formula finance calculator"
    },
    {
        "name": "Wedding Expense & Inflation Planner ( Edition)",
        "url": "/wedding-inflation-planner/",
        "icon": "\ud83d\udc74",
        "category": "Planning",
        "keys": "wedding inflation planner wedding expense & inflation planner ( edition) planning planning formula finance calculator"
    },
    {
        "name": "Working Capital Calculator",
        "url": "/working-capital/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "working capital working capital calculator business business formula finance calculator"
    },
    {
        "name": "XIRR Calculator",
        "url": "/xirr/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "xirr xirr calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "XIRR vs CAGR vs Absolute Return Calculator",
        "url": "/xirr-vs-cagr-vs-absolute-return/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "xirr vs cagr vs absolute return xirr vs cagr vs absolute return calculator mutual funds stocks formula finance calculator"
    },
    {
        "name": "8th Pay Commission Salary Calculator",
        "url": "/8th-pay-commission-salary-calculator/",
        "icon": "\ud83d\udcb5",
        "category": "Salary",
        "keys": "8th pay commission 8th cpc fitment factor pay matrix level basic pay da merger hra central govt salary calculator"
    },
    {
        "name": "Gold Jewellery Price Calculator",
        "url": "/gold-jewellery-price-calculator/",
        "icon": "\ud83e\ude99",
        "category": "Personal",
        "keys": "gold jewellery price making charges 22k 18k 24k 916 hallmark wastage stone 3% gst calculator india"
    },
    {
        "name": "RERA Carpet Area & Loading % Calculator",
        "url": "/carpet-area-loading-calculator/",
        "icon": "\ud83c\udfe0",
        "category": "Real Estate",
        "keys": "rera carpet area super built up loading percentage effective price sq ft real estate flat calculator"
    },
    {
        "name": "ULIP vs Mutual Fund + Term Plan Calculator",
        "url": "/ulip-vs-mutual-fund-calculator/",
        "icon": "\ud83d\udcc8",
        "category": "Mutual Funds",
        "keys": "ulip vs mutual fund term insurance sec 10(10d) 2.5 lakh ltcg comparison calculator india"
    },
    {
        "name": "GST ITC Set-Off Calculator (Rule 88A)",
        "url": "/gst-itc-setoff-calculator/",
        "icon": "\ud83e\uddfe",
        "category": "Business",
        "keys": "gst itc input tax credit setoff rule 88a igst cgst sgst gstr 3b cash challan rcm calculator"
    },
    {
        "name": "Loan Amortization Schedule Calculator",
        "url": "/amortization-schedule-calculator/",
        "icon": "\ud83c\udfe6",
        "category": "Loans",
        "keys": "loan amortization schedule mortgage prepayment monthly yearly csv emi principal interest calculator"
    },
    {
        "name": "401(k) Retirement & Match Calculator",
        "url": "/401k-calculator/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Planning",
        "keys": "401k retirement employer match irs limit catch up us pension withdrawal calculator"
    },
    {
        "name": "Roth IRA vs Traditional IRA Calculator",
        "url": "/roth-vs-traditional-ira-calculator/",
        "icon": "\ud83c\udfdb\ufe0f",
        "category": "Planning",
        "keys": "roth ira traditional backdoor tax bracket retirement after tax calculator"
    },
    {
        "name": "ROAS & Break-Even CPA Calculator",
        "url": "/roas-break-even-calculator/",
        "icon": "\ud83d\udcbc",
        "category": "Business",
        "keys": "roas break even cpa meta google ads d2c profit margin rto cogs shipping calculator"
    },
    {
        "name": "Debt Snowball vs Debt Avalanche Calculator",
        "url": "/debt-snowball-vs-avalanche-calculator/",
        "icon": "\ud83d\udcb3",
        "category": "Loans",
        "keys": "debt snowball debt avalanche credit card payoff multi loan apr interest saved calculator"
    },
{
    "name": "Education Loan EMI",
    "url": "/education-loan-emi-calculator/",
    "icon": "🎓",
    "category": "Loans",
    "keys": "education loan emi moratorium simple interest section 80e student india"
},
{
    "name": "Loan Against Property",
    "url": "/loan-against-property-calculator/",
    "icon": "🏢",
    "category": "Loans",
    "keys": "loan against property lap emi ltv eligibility mortgage india"
},
{
    "name": "Overdraft vs Term Loan",
    "url": "/overdraft-vs-term-loan-calculator/",
    "icon": "🏦",
    "category": "Loans",
    "keys": "overdraft home saver od sbi maxgain vs term loan interest saved india"
},
{
    "name": "Auto Loan Refinance",
    "url": "/auto-loan-refinance-calculator/",
    "icon": "🚗",
    "category": "Loans",
    "keys": "auto car loan refinance monthly interest savings apr break even"
},
{
    "name": "Reverse Mortgage",
    "url": "/reverse-mortgage-calculator/",
    "icon": "🏡",
    "category": "Loans",
    "keys": "reverse mortgage senior citizen payout home equity lump sum monthly"
},
{
    "name": "Student Loan Repayment",
    "url": "/student-loan-repayment-calculator/",
    "icon": "📚",
    "category": "Loans",
    "keys": "student loan repayment idr save income driven forgiveness payoff"
},
{
    "name": "20/4/10 Car Affordability",
    "url": "/20-4-10-car-affordability-calculator/",
    "icon": "🚙",
    "category": "Loans",
    "keys": "20 4 10 rule car affordability budget down payment emi running cost"
},
{
    "name": "Credit Utilization",
    "url": "/credit-utilization-calculator/",
    "icon": "💳",
    "category": "Loans",
    "keys": "credit utilization ratio cibil fico 30 percent 10 percent paydown"
},
{
    "name": "DRIP Calculator",
    "url": "/drip-dividend-reinvestment-calculator/",
    "icon": "💸",
    "category": "Mutual Funds",
    "keys": "drip dividend reinvestment plan share compounding yield on cost"
},
{
    "name": "Bond YTM Calculator",
    "url": "/bond-ytm-calculator/",
    "icon": "📜",
    "category": "Personal",
    "keys": "bond yield to maturity ytm current yield duration price sensitivity"
},
{
    "name": "Dollar Cost Averaging",
    "url": "/dollar-cost-averaging-calculator/",
    "icon": "📊",
    "category": "Mutual Funds",
    "keys": "dollar cost averaging dca vs lump sum sip periodic investing return"
},
{
    "name": "Graham Number Value",
    "url": "/graham-number-intrinsic-value-calculator/",
    "icon": "💎",
    "category": "Mutual Funds",
    "keys": "benjamin graham number intrinsic value eps bvps margin of safety stock"
},
{
    "name": "Annuity Payout",
    "url": "/annuity-payout-calculator/",
    "icon": "👵",
    "category": "Planning",
    "keys": "annuity payout immediate deferred pension monthly income retirement"
},
{
    "name": "Arbitrage Fund vs FD",
    "url": "/arbitrage-fund-vs-fd-calculator/",
    "icon": "⚖️",
    "category": "Mutual Funds",
    "keys": "arbitrage fund vs bank fd debt fund post tax stcg ltcg slab india"
},
{
    "name": "Crypto Staking & IL",
    "url": "/crypto-staking-impermanent-loss-calculator/",
    "icon": "🪙",
    "category": "Trading",
    "keys": "crypto staking apy apr impermanent loss defi liquidity pool lp vs hodl"
},
{
    "name": "Hourly to Salary",
    "url": "/hourly-to-salary-calculator/",
    "icon": "⏱️",
    "category": "Salary",
    "keys": "hourly wage to annual monthly weekly salary paycheck pto converter"
},
{
    "name": "Overtime Pay",
    "url": "/overtime-pay-calculator/",
    "icon": "🕒",
    "category": "Salary",
    "keys": "overtime pay 1.5x time and half 2x double time payroll hourly"
},
{
    "name": "US Income Tax",
    "url": "/us-income-tax-calculator/",
    "icon": "🇺🇸",
    "category": "Tax",
    "keys": "us federal income tax brackets fica social security medicare standard deduction"
},
{
    "name": "UK Income Tax",
    "url": "/uk-income-tax-calculator/",
    "icon": "🇬🇧",
    "category": "Tax",
    "keys": "uk income tax paye national insurance take home pay hmrc personal allowance"
},
{
    "name": "UAE Gratuity",
    "url": "/uae-gratuity-calculator/",
    "icon": "🇦🇪",
    "category": "Salary",
    "keys": "uae dubai gratuity end of service mohre labour law 21 30 days"
},
{
    "name": "Sec 80CCD NPS Tax",
    "url": "/section-80ccd-nps-tax-calculator/",
    "icon": "🛡️",
    "category": "Tax",
    "keys": "section 80ccd 1b 80ccd 2 corporate nps employer tax saving fy 2026-27 india"
},
{
    "name": "Customs Duty India",
    "url": "/customs-duty-calculator-india/",
    "icon": "🚢",
    "category": "Business",
    "keys": "customs duty bcd sws igst import landing cost cbiz india"
},
{
    "name": "Seller Marketplace Profit",
    "url": "/ecommerce-marketplace-profit-calculator/",
    "icon": "📦",
    "category": "Business",
    "keys": "amazon flipkart meesho seller profit referral closing shipping gst fee"
},
{
    "name": "Startup Valuation & Cap Table",
    "url": "/startup-valuation-cap-table-calculator/",
    "icon": "🦄",
    "category": "Business",
    "keys": "startup pre post money valuation cap table equity dilution esop pool"
},
{
    "name": "SaaS MRR & NDR",
    "url": "/saas-mrr-arr-ndr-calculator/",
    "icon": "☁️",
    "category": "Business",
    "keys": "saas mrr arr growth churn net dollar retention ndr cohort valuation"
},
{
    "name": "EOQ & Reorder Point",
    "url": "/eoq-reorder-point-calculator/",
    "icon": "🏭",
    "category": "Business",
    "keys": "eoq economic order quantity reorder point rop safety stock inventory"
},
{
    "name": "Bill Discounting / TReDS",
    "url": "/bill-discounting-treds-calculator/",
    "icon": "🧾",
    "category": "Business",
    "keys": "bill discounting invoice factoring treds effective apr msme working capital"
},
{
    "name": "VAT & Sales Tax",
    "url": "/vat-sales-tax-calculator/",
    "icon": "🧮",
    "category": "Business",
    "keys": "vat sales tax gst reverse extract add uk eu uae singapore us"
},
{
    "name": "Payment Gateway Fee",
    "url": "/payment-gateway-fee-calculator/",
    "icon": "💠",
    "category": "Business",
    "keys": "payment gateway mdr fee razorpay stripe paypal net payout gross up"
},
{
    "name": "CPM / RPM Ad Revenue",
    "url": "/cpm-cpc-ctr-ad-revenue-calculator/",
    "icon": "📺",
    "category": "Business",
    "keys": "youtube rpm adsense cpm cpc ctr digital ad revenue monetization"
},
{
    "name": "Franchise ROI & Payback",
    "url": "/franchise-roi-payback-calculator/",
    "icon": "🏪",
    "category": "Business",
    "keys": "franchise roi royalty fee capex payback period break even profit"
},
{
    "name": "Home Interior Cost",
    "url": "/home-interior-renovation-cost-calculator/",
    "icon": "🛋️",
    "category": "Real Estate",
    "keys": "home interior design kitchen wardrobe renovation cost per sqft india"
},
{
    "name": "HELOC Payment",
    "url": "/heloc-payment-calculator/",
    "icon": "🏠",
    "category": "Loans",
    "keys": "heloc home equity line of credit draw period interest only repayment"
},
{
    "name": "Coast & Barista FIRE",
    "url": "/coast-fire-barista-fire-calculator/",
    "icon": "🌴",
    "category": "Planning",
    "keys": "coast fire barista fire early semi retirement corpus target age"
},
{
    "name": "Car Insurance IDV & NCB",
    "url": "/car-insurance-idv-ncb-calculator/",
    "icon": "🚘",
    "category": "Personal",
    "keys": "car motor insurance idv irdai depreciation ncb no claim bonus zero dep"
},
{
    "name": "Fuel Cost & Mileage",
    "url": "/fuel-cost-mileage-calculator/",
    "icon": "⛽",
    "category": "Personal",
    "keys": "fuel cost mileage kmpl mpg trip expense petrol diesel cng split"
},
{
    "name": "APR vs APY Converter",
    "url": "/apy-vs-apr-compound-calculator/",
    "icon": "📈",
    "category": "Personal",
    "keys": "apy vs apr effective annual rate ear nominal compounding frequency"
},
{
    "name": "Electricity Bill & kWh",
    "url": "/electricity-bill-calculator/",
    "icon": "⚡",
    "category": "Personal",
    "keys": "electricity bill kwh wattage appliance monthly slab tariff power cost"
},
{
    "name": "MTF Margin Cost",
    "url": "/mtf-margin-trading-cost-calculator/",
    "icon": "📉",
    "category": "Trading",
    "keys": "mtf margin trading facility broker interest pledge leverage break even india"
},
{
    "name": "TROP vs Term + SIP",
    "url": "/trop-vs-pure-term-sip-calculator/",
    "icon": "☂️",
    "category": "Personal",
    "keys": "term insurance trop return of premium vs pure term plus sip irr"
},
{
    "name": "FD Premature Withdrawal Calculator",
    "url": "/fd-premature-withdrawal-calculator/",
    "icon": "🏦",
    "category": "Personal",
    "keys": "fd premature withdrawal penalty card rate step down closure payout india"
},
{
    "name": "Post Office TD Calculator",
    "url": "/post-office-td-calculator/",
    "icon": "📮",
    "category": "Govt Schemes",
    "keys": "post office time deposit potd 1 2 3 5 year rate 80c india post"
},
{
    "name": "NPS Vatsalya Calculator",
    "url": "/nps-vatsalya-calculator/",
    "icon": "👶",
    "category": "Govt Schemes",
    "keys": "nps vatsalya minor child pension corpus age 18 60 pfrda india"
},
{
    "name": "MSME Interest (Sec 16) Calculator",
    "url": "/msme-delayed-payment-interest-calculator/",
    "icon": "⚖️",
    "category": "Business",
    "keys": "msme delayed payment interest section 16 3x rbi bank rate 43b h invoice"
},
{
    "name": "LTA Exemption Calculator",
    "url": "/lta-tax-exemption-calculator/",
    "icon": "✈️",
    "category": "Salary",
    "keys": "lta leave travel allowance section 10 5 tax exemption air rail india"
},
{
    "name": "Chit Fund Return IRR Calculator",
    "url": "/chit-fund-return-calculator/",
    "icon": "🪙",
    "category": "Personal",
    "keys": "chit fund irr xirr auction bid discount foreman commission dividend india"
},
{
    "name": "Gold Loan LTV & EMI Calculator",
    "url": "/gold-loan-ltv-emi-calculator/",
    "icon": "🥇",
    "category": "Loans",
    "keys": "gold loan per gram rate rbi 75 ltv bullet vs emi muthoot sbi calculator"
},
{
    "name": "NRI FCNR Deposit Calculator",
    "url": "/fcnr-deposit-calculator/",
    "icon": "🌐",
    "category": "Personal",
    "keys": "nri fcnr deposit usd gbp eur tax free inr depreciation yield india"
},
{
    "name": "Employer Perquisite Tax Calculator",
    "url": "/employer-perquisite-tax-calculator/",
    "icon": "🚘",
    "category": "Tax",
    "keys": "employer perquisite tax rule 3 rent free accommodation company car india"
},
{
    "name": "Home Loan SIP Offset Calculator",
    "url": "/home-loan-sip-offset-calculator/",
    "icon": "🏡",
    "category": "Loans",
    "keys": "home loan sip offset interest free recovery parallel mutual fund india"
},
{
    "name": "PITI Mortgage Calculator",
    "url": "/piti-mortgage-calculator/",
    "icon": "🏠",
    "category": "Loans",
    "keys": "piti mortgage payment principal interest property tax insurance pmi hoa"
},
{
    "name": "Mortgage Refinance Break-Even Calculator",
    "url": "/mortgage-refinance-break-even-calculator/",
    "icon": "🔄",
    "category": "Loans",
    "keys": "mortgage refinance break even closing costs monthly savings apr"
},
{
    "name": "Bi-Weekly Mortgage Calculator",
    "url": "/biweekly-mortgage-calculator/",
    "icon": "📆",
    "category": "Loans",
    "keys": "biweekly mortgage payoff 26 half payments accelerated interest saved"
},
{
    "name": "Home Closing Costs Calculator",
    "url": "/home-closing-costs-calculator/",
    "icon": "📋",
    "category": "Real Estate",
    "keys": "home closing costs buyer cash to close seller net proceeds escrow title"
},
{
    "name": "CD Ladder Calculator",
    "url": "/cd-ladder-yield-calculator/",
    "icon": "📶",
    "category": "Personal",
    "keys": "cd ladder yield certificate of deposit blended apy rungs maturity"
},
{
    "name": "529 College Savings Calculator",
    "url": "/529-college-savings-calculator/",
    "icon": "🎓",
    "category": "Planning",
    "keys": "529 college savings plan tax free growth tuition roth rollover"
},
{
    "name": "HSA Triple-Tax Savings Calculator",
    "url": "/hsa-triple-tax-savings-calculator/",
    "icon": "🏥",
    "category": "Tax",
    "keys": "hsa health savings account triple tax fica medical retirement corpus"
},
{
    "name": "Social Security Break-Even Calculator",
    "url": "/social-security-breakeven-calculator/",
    "icon": "👴",
    "category": "Planning",
    "keys": "social security break even age 62 vs 67 fra vs 70 delayed credits"
},
{
    "name": "IRS RMD Calculator",
    "url": "/rmd-required-minimum-distribution-calculator/",
    "icon": "📑",
    "category": "Planning",
    "keys": "rmd required minimum distribution irs uniform lifetime table secure 2.0 73"
},
{
    "name": "Canada RRSP vs TFSA Calculator",
    "url": "/canada-rrsp-vs-tfsa-calculator/",
    "icon": "🇨🇦",
    "category": "Planning",
    "keys": "canada rrsp vs tfsa post tax retirement wealth marginal bracket refund"
},
{
    "name": "US Capital Gains Tax Calculator",
    "url": "/us-capital-gains-tax-calculator/",
    "icon": "🇺🇸",
    "category": "Tax",
    "keys": "us capital gains tax stcg ltcg 0 15 20 bracket 3.8 niit surtax"
},
{
    "name": "US Self-Employment Tax Calculator",
    "url": "/us-self-employment-tax-calculator/",
    "icon": "🧾",
    "category": "Tax",
    "keys": "us self employment tax 15.3 schedule se qbi 20 quarterly 1040 es 1099"
},
{
    "name": "UK Stamp Duty (SDLT) Calculator",
    "url": "/uk-stamp-duty-sdlt-calculator/",
    "icon": "🇬🇧",
    "category": "Real Estate",
    "keys": "uk stamp duty sdlt first time buyer 300k additional property 5 surcharge"
},
{
    "name": "UK Salary vs Dividend Calculator",
    "url": "/uk-salary-vs-dividend-calculator/",
    "icon": "💷",
    "category": "Tax",
    "keys": "uk ltd director salary vs dividend tax optimizer corporation tax ni"
},
{
    "name": "Singapore CPF Calculator",
    "url": "/singapore-cpf-calculator/",
    "icon": "🇸🇬",
    "category": "Salary",
    "keys": "singapore cpf contribution oa sa ma split 8000 ow ceiling retirement sum"
},
{
    "name": "Cash-on-Cash Return Calculator",
    "url": "/cash-on-cash-return-calculator/",
    "icon": "🏘️",
    "category": "Real Estate",
    "keys": "cash on cash return coc cap rate dscr rental property cash flow"
},
{
    "name": "Fix & Flip Profit Calculator",
    "url": "/fix-and-flip-profit-calculator/",
    "icon": "🔨",
    "category": "Real Estate",
    "keys": "fix and flip 70 rule mao arv rehab budget house flipping profit"
},
{
    "name": "Airbnb Profit Calculator",
    "url": "/airbnb-profit-calculator/",
    "icon": "🏖️",
    "category": "Real Estate",
    "keys": "airbnb short term rental occupancy adr net profit yield"
},
{
    "name": "Rent Affordability Calculator",
    "url": "/rent-affordability-calculator/",
    "icon": "🛋️",
    "category": "Personal",
    "keys": "rent affordability 30 rule 40x landlord budget"
},
{
    "name": "UK Inheritance Tax Calculator",
    "url": "/uk-inheritance-tax-calculator/",
    "icon": "🏛️",
    "category": "Tax",
    "keys": "uk inheritance tax iht nil rate band 325k rnrb taper 40 percent"
},
{
    "name": "Black-Scholes Greeks Calculator",
    "url": "/black-scholes-options-calculator/",
    "icon": "⚡",
    "category": "Trading",
    "keys": "black scholes option pricing greeks delta gamma theta vega rho call put"
},
{
    "name": "Kelly Criterion Calculator",
    "url": "/kelly-criterion-calculator/",
    "icon": "🎯",
    "category": "Trading",
    "keys": "kelly criterion half kelly optimal position size win rate risk"
},
{
    "name": "P/E & Earnings Yield Calculator",
    "url": "/pe-ratio-valuation-calculator/",
    "icon": "📊",
    "category": "Mutual Funds",
    "keys": "pe ratio forward pe earnings yield 10y bond yield spread valuation"
},
{
    "name": "Stock Split & Bonus Calculator",
    "url": "/stock-split-bonus-calculator/",
    "icon": "✂️",
    "category": "Mutual Funds",
    "keys": "stock split bonus share ratio ex date adjusted price cost basis"
},
{
    "name": "Rights Issue (TERP) Calculator",
    "url": "/terp-rights-issue-calculator/",
    "icon": "📜",
    "category": "Mutual Funds",
    "keys": "terp theoretical ex rights price rights entitlement re value dilution"
},
{
    "name": "Yield to Call (YTC) Calculator",
    "url": "/yield-to-call-calculator/",
    "icon": "🔔",
    "category": "Personal",
    "keys": "yield to call ytc yield to worst ytw callable bond premium risk"
},
{
    "name": "SAFE Note Conversion Calculator",
    "url": "/safe-note-conversion-calculator/",
    "icon": "🚀",
    "category": "Business",
    "keys": "yc post money safe convertible note valuation cap discount series a"
},
{
    "name": "Sequence Risk Simulator Calculator",
    "url": "/sequence-of-returns-risk-calculator/",
    "icon": "📉",
    "category": "Planning",
    "keys": "sequence of returns risk retirement crash order withdrawal survival"
},
{
    "name": "Crypto Profit & Target Calculator",
    "url": "/crypto-profit-loss-calculator/",
    "icon": "🪙",
    "category": "Trading",
    "keys": "crypto profit loss break even fees target price 2x 5x roi"
},
{
    "name": "Crypto Mining Profit Calculator",
    "url": "/crypto-mining-profitability-calculator/",
    "icon": "⛏️",
    "category": "Trading",
    "keys": "crypto mining profitability watts kwh electricity pool rig payback"
},
{
    "name": "COD RTO Loss Calculator",
    "url": "/cod-rto-loss-calculator/",
    "icon": "📦",
    "category": "Business",
    "keys": "cod rto loss prepaid discount d2c ecommerce shipping waste india"
},
{
    "name": "Dimensional Weight Calculator",
    "url": "/dimensional-weight-shipping-calculator/",
    "icon": "📐",
    "category": "Business",
    "keys": "dimensional volumetric weight shipping lxwxh 5000 139 courier"
},
{
    "name": "FIFO vs LIFO Inventory Calculator",
    "url": "/fifo-lifo-inventory-calculator/",
    "icon": "🏭",
    "category": "Business",
    "keys": "fifo lifo weighted average wac inventory cogs ending stock"
},
{
    "name": "SaaS Rule of 40 Calculator",
    "url": "/rule-of-40-calculator/",
    "icon": "☁️",
    "category": "Business",
    "keys": "saas rule of 40 rule of x arr growth fcf margin valuation multiple"
},
{
    "name": "Customer Churn Rate Calculator",
    "url": "/customer-churn-rate-calculator/",
    "icon": "🔁",
    "category": "Business",
    "keys": "customer churn rate annual compound retention mrr churn lifespan"
},
{
    "name": "Food Cost & Menu Pricing Calculator",
    "url": "/food-cost-menu-pricing-calculator/",
    "icon": "🍽️",
    "category": "Business",
    "keys": "restaurant food cost percentage menu dish pricing prime cost cloud kitchen"
},
{
    "name": "Creator Sponsorship Rate Calculator",
    "url": "/sponsorship-rate-calculator/",
    "icon": "🎬",
    "category": "Business",
    "keys": "influencer youtube instagram sponsorship rate cpm usage rights brand deal"
},
{
    "name": "CapEx vs OpEx NPV Calculator",
    "url": "/capex-vs-opex-calculator/",
    "icon": "🖥️",
    "category": "Business",
    "keys": "capex vs opex lease vs buy npv depreciation tax shield wacc"
},
{
    "name": "Sinking Fund Planner Calculator",
    "url": "/sinking-fund-calculator/",
    "icon": "💰",
    "category": "Personal",
    "keys": "sinking fund multi goal monthly savings irregular bills planner"
},
{
    "name": "College / MBA Degree ROI Calculator",
    "url": "/college-degree-roi-calculator/",
    "icon": "🎓",
    "category": "Planning",
    "keys": "college mba degree roi payback opportunity cost tuition salary uplift"
}
];

    let overlay, card, inputField, resultsBox;
    let selectedIndex = -1;
    let currentResults = [];

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag));
    }

    function highlightMatches(text, queryTokens) {
        if (!queryTokens || queryTokens.length === 0) return escapeHTML(text);
        let escaped = escapeHTML(text);
        queryTokens.forEach(token => {
            if (!token) return;
            const regex = new RegExp(`(${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
            escaped = escaped.replace(regex, '<span class="text-blue-600 font-extrabold underline decoration-blue-300">$1</span>');
        });
        return escaped;
    }

    function createOverlayDOMFramework() {
        if (document.getElementById("globalSearchOverlay")) return;

        const container = document.createElement("div");
        container.id = "globalSearchOverlay";
        container.className = "fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] hidden items-start justify-center p-3 sm:p-6 md:p-10 opacity-0 transition-opacity duration-200";
        container.style.boxSizing = "border-box";
        container.innerHTML = `
            <div class="bg-white w-full max-w-2xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden mt-4 sm:mt-8 flex flex-col max-h-[85vh] transform scale-95 transition-transform duration-200" id="globalSearchCard" style="box-sizing: border-box;">
                <!-- Search Input Header -->
                <div class="p-3.5 sm:p-4 border-b border-slate-200 flex items-center gap-3 bg-slate-50/70">
                    <div class="text-blue-600 shrink-0">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                        </svg>
                    </div>
                    <input type="text" id="globalSearchInputField" placeholder="Search 300+ calculators (e.g. sip, income tax, emi, 87a, ctc)..." class="w-full bg-transparent text-slate-800 placeholder-slate-400 font-semibold text-sm sm:text-base focus:outline-none" style="border: none !important; outline: none !important; box-shadow: none !important; padding: 4px 0 !important; width: 100% !important; background: transparent !important; display: block !important;" autocomplete="off" spellcheck="false">
                    <button id="closeSearchBtn" class="text-xs bg-slate-200 hover:bg-slate-300 text-slate-600 font-bold px-2.5 py-1.5 rounded-lg uppercase tracking-wider transition-colors shrink-0">Esc</button>
                </div>

                <!-- Search Results Scroll Box -->
                <div class="flex-1 overflow-y-auto p-2 sm:p-3 space-y-1 bg-white flex flex-col items-stretch divide-y divide-slate-50" id="globalSearchResultsContainer" style="max-height: 58vh;">
                    <!-- Rendered Dynamically -->
                </div>

                <!-- Search Footer Help -->
                <div class="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex flex-wrap justify-between items-center text-[10px] sm:text-xs font-medium text-slate-400 shrink-0 gap-2">
                    <div class="flex items-center gap-2">
                        <span class="inline-flex items-center gap-1"><kbd class="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-mono text-[9px]">↑</kbd><kbd class="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-mono text-[9px]">↓</kbd> Navigate</span>
                        <span class="inline-flex items-center gap-1"><kbd class="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-mono text-[9px]">↵</kbd> Select</span>
                        <span class="inline-flex items-center gap-1"><kbd class="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-mono text-[9px]">Esc</kbd> Close</span>
                    </div>
                    <div class="flex items-center gap-1.5 font-bold text-slate-500">
                        <span class="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                        300+ Verified Calculators
                    </div>
                </div>
            </div>`;
        document.body.appendChild(container);

        overlay = document.getElementById("globalSearchOverlay");
        card = document.getElementById("globalSearchCard");
        inputField = document.getElementById("globalSearchInputField");
        resultsBox = document.getElementById("globalSearchResultsContainer");

        inputField.addEventListener("input", executeFilterQuery);
        inputField.addEventListener("keydown", handleKeyNavigation);
        document.getElementById("closeSearchBtn").addEventListener("click", hideModalContext);
        overlay.addEventListener("click", (e) => { if (e.target === overlay) hideModalContext(); });
    }

    function renderDefaultQuickLaunches() {
        const isMoneyTransfer = typeof window !== 'undefined' && window.location && window.location.pathname.startsWith("/money-transfer/");
        const popularSlugs = isMoneyTransfer ? [
            "/money-transfer/calculators/total-transfer-cost/",
            "/money-transfer/calculators/received-after-conversion/",
            "/money-transfer/country-guides/us-to-china/",
            "/money-transfer/country-guides/kuwait-to-india/",
            "/money-transfer/country-guides/international-student-tuition-transfer/",
            "/money-transfer/provider-comparisons/wise-vs-western-union/",
            "/money-transfer/provider-reviews/wise-review/"
        ] : ["/income-tax/", "/in-hand-salary/", "/step-up-sip/", "/home-loan/", "/ppf/", "/gst/"];

        currentResults = catalog.filter(c => popularSlugs.includes(c.url));
        selectedIndex = -1;

        const badgeTitle = isMoneyTransfer ? "🌐 Popular Money Transfer Tools & Guides" : "⭐ Suggested Quick Launches";
        const badgeSub = isMoneyTransfer ? "Money Transfer Network" : "Popular Calculators";

        let html = `
            <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 py-2 text-left flex items-center justify-between">
                <span>${badgeTitle}</span>
                <span class="text-[10px] text-blue-600 font-semibold">${badgeSub}</span>
            </div>`;

        currentResults.forEach((item, idx) => {
            html += `
                <a href="${item.url}" class="search-result-item flex items-center justify-between p-3 rounded-xl hover:bg-blue-50/80 transition-colors text-left group" data-index="${idx}">
                    <div class="flex items-center gap-3 min-w-0">
                        <span class="text-lg shrink-0 group-hover:scale-110 transition-transform">${item.icon}</span>
                        <div class="flex flex-col min-w-0">
                            <span class="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors truncate">${escapeHTML(item.name)}</span>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <span class="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">${item.category}</span>
                        <span class="text-[11px] font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:inline-block">Launch ↵</span>
                    </div>
                </a>`;
        });

        resultsBox.innerHTML = html;
    }

    function executeFilterQuery(e) {
        const rawQuery = (e ? e.target.value : (inputField ? inputField.value : "")).trim();
        if (rawQuery.length === 0) {
            renderDefaultQuickLaunches();
            return;
        }

        const queryTokens = rawQuery.toLowerCase().split(/\s+/).filter(t => t.length > 0);

        // Advanced Multi-Word Scoring & Ranking Engine
        let scored = [];
        for (let i = 0; i < catalog.length; i++) {
            const item = catalog[i];
            const nameLower = item.name.toLowerCase();
            const urlLower = item.url.toLowerCase();
            const keysLower = (item.keys || "").toLowerCase();
            const catLower = (item.category || "").toLowerCase();

            let score = 0;
            let matchedAllTokens = true;

            // Exact full phrase bonus
            if (nameLower === rawQuery.toLowerCase()) {
                score += 150;
            } else if (nameLower.startsWith(rawQuery.toLowerCase())) {
                score += 80;
            }

            for (let j = 0; j < queryTokens.length; j++) {
                const token = queryTokens[j];
                let tokenMatched = false;

                if (nameLower.includes(token)) {
                    tokenMatched = true;
                    // Extra bonus if word starts with token
                    if (new RegExp(`\\b${token}`, 'i').test(nameLower)) {
                        score += 45;
                    } else {
                        score += 30;
                    }
                }

                if (urlLower.includes(token)) {
                    tokenMatched = true;
                    score += 25;
                }

                if (keysLower.includes(token)) {
                    tokenMatched = true;
                    score += 15;
                }

                if (catLower.includes(token)) {
                    tokenMatched = true;
                    score += 10;
                }

                if (!tokenMatched) {
                    matchedAllTokens = false;
                    break;
                }
            }

            if (matchedAllTokens && score > 0) {
                const isMoneyTransfer = typeof window !== 'undefined' && window.location && window.location.pathname.startsWith("/money-transfer/");
                if (isMoneyTransfer && item.category === "Money Transfer") {
                    score += 65;
                }
                scored.push({ item, score });
            }
        }

        // Sort descending by score
        scored.sort((a, b) => b.score - a.score);
        currentResults = scored.slice(0, 15).map(x => x.item);
        selectedIndex = currentResults.length > 0 ? 0 : -1;

        if (currentResults.length === 0) {
            resultsBox.innerHTML = `
                <div class="py-10 text-center text-slate-500">
                    <div class="text-3xl mb-2">🔍</div>
                    <div class="text-sm font-bold text-slate-800">No calculators found for "${escapeHTML(rawQuery)}"</div>
                    <div class="text-xs text-slate-400 mt-1">Try searching for: <span class="text-blue-600 font-semibold cursor-pointer hover:underline" onclick="document.getElementById('globalSearchInputField').value='sip'; document.getElementById('globalSearchInputField').dispatchEvent(new Event('input'))">sip</span>, <span class="text-blue-600 font-semibold cursor-pointer hover:underline" onclick="document.getElementById('globalSearchInputField').value='tax'; document.getElementById('globalSearchInputField').dispatchEvent(new Event('input'))">tax</span>, <span class="text-blue-600 font-semibold cursor-pointer hover:underline" onclick="document.getElementById('globalSearchInputField').value='emi'; document.getElementById('globalSearchInputField').dispatchEvent(new Event('input'))">emi</span>, <span class="text-blue-600 font-semibold cursor-pointer hover:underline" onclick="document.getElementById('globalSearchInputField').value='salary'; document.getElementById('globalSearchInputField').dispatchEvent(new Event('input'))">salary</span>, <span class="text-blue-600 font-semibold cursor-pointer hover:underline" onclick="document.getElementById('globalSearchInputField').value='ppf'; document.getElementById('globalSearchInputField').dispatchEvent(new Event('input'))">ppf</span></div>
                </div>`;
            return;
        }

        let html = `
            <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 py-2 text-left flex items-center justify-between">
                <span>Found ${currentResults.length} Relevant Results</span>
                <span class="text-[10px] text-slate-400 font-normal">Use ↑↓ to navigate</span>
            </div>`;

        currentResults.forEach((item, idx) => {
            const isSelected = idx === selectedIndex;
            const activeClass = isSelected ? 'bg-blue-50/90 border-blue-200' : 'border-transparent hover:bg-slate-50';
            const highlightedName = highlightMatches(item.name, queryTokens);

            html += `
                <a href="${item.url}" class="search-result-item flex items-center justify-between p-3 rounded-xl border ${activeClass} transition-colors text-left group" data-index="${idx}">
                    <div class="flex items-center gap-3 min-w-0">
                        <span class="text-lg shrink-0 group-hover:scale-110 transition-transform">${item.icon}</span>
                        <div class="flex flex-col min-w-0">
                            <span class="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors truncate">${highlightedName}</span>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <span class="text-[10px] font-bold text-slate-600 bg-slate-100 group-hover:bg-blue-100 group-hover:text-blue-700 px-2 py-0.5 rounded-md transition-colors">${item.category}</span>
                        <span class="text-[11px] font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:inline-block">Launch ↵</span>
                    </div>
                </a>`;
        });

        resultsBox.innerHTML = html;
        updateItemHighlight();
    }

    function updateItemHighlight() {
        const items = resultsBox.querySelectorAll(".search-result-item");
        items.forEach((el, idx) => {
            if (idx === selectedIndex) {
                el.classList.add("bg-blue-50/90", "border-blue-200");
                el.classList.remove("border-transparent");
                el.scrollIntoView({ block: "nearest" });
            } else {
                el.classList.remove("bg-blue-50/90", "border-blue-200");
                el.classList.add("border-transparent");
            }
        });
    }

    function handleKeyNavigation(e) {
        if (!currentResults || currentResults.length === 0) return;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            selectedIndex = (selectedIndex + 1) % currentResults.length;
            updateItemHighlight();
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            selectedIndex = (selectedIndex - 1 + currentResults.length) % currentResults.length;
            updateItemHighlight();
        } else if (e.key === "Enter") {
            e.preventDefault();
            if (selectedIndex >= 0 && selectedIndex < currentResults.length) {
                window.location.href = currentResults[selectedIndex].url;
            } else if (currentResults.length > 0) {
                window.location.href = currentResults[0].url;
            }
        }
    }

    window.showModalContext = function() {
        if (!overlay) createOverlayDOMFramework();
        overlay.classList.remove("hidden");
        overlay.classList.add("flex");
        setTimeout(() => {
            overlay.classList.remove("opacity-0");
            card.classList.remove("scale-95");
            if (inputField) {
                const isMoneyTransfer = typeof window !== 'undefined' && window.location && window.location.pathname.startsWith("/money-transfer/");
                if (isMoneyTransfer) {
                    inputField.placeholder = "Search countries, providers, or tools (e.g. China, Kuwait, Wise, TCS)...";
                } else {
                    inputField.placeholder = "Search any calculator, tool, or guide (e.g. sip, tax, emi)...";
                }
                inputField.focus();
                inputField.select();
                renderDefaultQuickLaunches();
            }
        }, 30);
        document.body.style.overflow = "hidden";
    };

    window.hideModalContext = function() {
        if (!overlay) return;
        overlay.classList.add("opacity-0");
        card.classList.add("scale-95");
        setTimeout(() => {
            overlay.classList.remove("flex");
            overlay.classList.add("hidden");
        }, 200);
        document.body.style.overflow = "";
        if (inputField) inputField.value = "";
    };

    // Context-Aware Navbar Placeholder on Money Transfer Pages
    function applyContextAwarePlaceholder() {
        if (typeof window !== 'undefined' && window.location && window.location.pathname.startsWith("/money-transfer/")) {
            const dt = document.getElementById("desktopSearchTrigger");
            if (dt) {
                dt.placeholder = "Search 87+ transfer tools...";
            }
        }
    }
    document.addEventListener("DOMContentLoaded", applyContextAwarePlaceholder);
    setTimeout(applyContextAwarePlaceholder, 500);

    // Global Event Delegation for Search Triggers
    document.addEventListener("click", function(event) {
        if (!event.target) return;
        if (event.target.id === "desktopSearchTrigger" || event.target.closest("#mobileSearchTrigger") || event.target.closest("[data-search-trigger]")) {
            event.preventDefault();
            window.showModalContext();
        }
    });

    // Global Hotkeys (Cmd+K, Ctrl+K, Esc)
    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            window.hideModalContext();
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            window.showModalContext();
        }
    });
})();
