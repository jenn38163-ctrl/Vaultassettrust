import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  TrendingUp, Shield, Activity, RefreshCw, AlertTriangle, Scale, Coins, Percent,
  DollarSign, Calendar, Landmark, Info, ArrowRight, Layers, Sliders, ChevronRight,
  BookOpen, Calculator, Sparkles, Check, BadgeAlert, AlertCircle, HelpCircle,
  Briefcase, ArrowDownUp, Receipt, LineChart, ShieldAlert
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend } from 'recharts';

// Define structures for our bond simulation
interface BondAsset {
  id: string;
  name: string;
  category: 'TREASURY' | 'CORP_IG' | 'CORP_HY' | 'PRIVATE_CREDIT';
  rating: string;
  coupon: number;
  maturityYears: number;
  parValue: number;
  baseRate: number;
  description: string;
  isCallable: boolean;
  hasSinkingFund: boolean;
}

interface StripComponent {
  id: string;
  type: 'PRINCIPAL' | 'COUPON';
  cusip: string;
  maturityMonths: number;
  value: number;
  isOwned: boolean;
}

export default function BondCreditPortfolio() {
  // 1. Core State variables for Interactive Simulation
  const [interestRateShift, setInterestRateShift] = useState<number>(1.25); // in percentage points, e.g. +1.25%
  const [maturityYears, setMaturityYears] = useState<number>(10);
  const [inflationRate, setInflationRate] = useState<number>(4.5); // e.g. 4.5% inflation
  
  // Custom Bond specs
  const [bondCoupon, setBondCoupon] = useState<number>(5.5);
  const [selectedCategory, setSelectedCategory] = useState<'TREASURY' | 'CORP_IG' | 'CORP_HY' | 'PRIVATE_CREDIT'>('CORP_IG');
  const [isCallable, setIsCallable] = useState<boolean>(true);
  const [hasSinkingFund, setHasSinkingFund] = useState<boolean>(false);

  // Brokerage Simulator State
  const [brokerCapacity, setBrokerCapacity] = useState<'PRINCIPAL' | 'AGENT'>('PRINCIPAL');
  const [markupPercent, setMarkupPercent] = useState<number>(1.5); // e.g. 1.5% markup
  const [commissionAmount, setCommissionAmount] = useState<number>(35); // Agent commission in USD
  const [tradeAction, setTradeAction] = useState<'BUY' | 'SELL'>('BUY');
  const [tradeSize, setTradeSize] = useState<number>(10000); // USD face value

  // Tax Simulator State
  const [marginalTaxRate, setMarginalTaxRate] = useState<number>(24); // % tax bracket
  const [taxStateRate, setTaxStateRate] = useState<number>(5); // State tax
  const [bondTaxType, setBondTaxType] = useState<'TAXABLE' | 'FED_EXEMPT' | 'FULLY_EXEMPT'>('TAXABLE');

  // ETF Allocation States
  const [allocationTreasury, setAllocationTreasury] = useState<number>(20);
  const [allocationCorpIG, setAllocationCorpIG] = useState<number>(30);
  const [allocationCorpHY, setAllocationCorpHY] = useState<number>(20);
  const [allocationPrivateCredit, setAllocationPrivateCredit] = useState<number>(30);

  // Active Tab inside the Bond Suite
  const [activeTab, setActiveTab] = useState<'portfolio' | 'risks' | 'brokerage' | 'taxes' | 'strips' | 'calculators'>('portfolio');
  const [activeRiskFactor, setActiveRiskFactor] = useState<string>('interest');

  // STRIPS Simulator States
  const [stripMaturityYears, setStripMaturityYears] = useState<number>(10);
  const [stripParValue, setStripParValue] = useState<number>(1000);
  const [stripCouponRate, setStripCouponRate] = useState<number>(4.5);
  const [isStripped, setIsStripped] = useState<boolean>(false);
  const [stripsList, setStripsList] = useState<StripComponent[]>([]);
  const [stripsActionMessage, setStripsActionMessage] = useState<string>('');

  // Interactive Calculators States
  const [basisPointsInput, setBasisPointsInput] = useState<number>(50); // bps
  const [calcBondPrice, setCalcBondPrice] = useState<number>(950);
  const [calcCouponRate, setCalcCouponRate] = useState<number>(6.5);
  const [calcParValue, setCalcParValue] = useState<number>(1000);
  const [calcYearsToMaturity, setCalcYearsToMaturity] = useState<number>(10);
  const [calcYearsToCall, setCalcYearsToCall] = useState<number>(5);
  const [calcCallPrice, setCalcCallPrice] = useState<number>(1030);
  const [cmoPrepaymentRate, setCmoPrepaymentRate] = useState<number>(10); // CPR in %
  const [selectedAgency, setSelectedAgency] = useState<'GINNIE' | 'FANNIE' | 'FREDDIE'>('GINNIE');

  // STRIPS Logic Handlers
  const handleStripBond = () => {
    if (stripParValue < 100 || stripParValue % 100 !== 0) {
      setStripsActionMessage("Error: STRIPS par value must be in multiples of $100 and a minimum of $100.");
      return;
    }
    const components: StripComponent[] = [];
    const yieldRate = 0.04;
    const principalValue = stripParValue / Math.pow(1 + yieldRate / 2, stripMaturityYears * 2);
    components.push({
      id: 'principal',
      type: 'PRINCIPAL',
      cusip: '912828' + Math.floor(100 + Math.random() * 899) + 'P',
      maturityMonths: stripMaturityYears * 12,
      value: principalValue,
      isOwned: true
    });

    const semiannualCoupons = stripMaturityYears * 2;
    const singleCouponAmt = (stripCouponRate / 100 * stripParValue) / 2;
    for (let i = 1; i <= semiannualCoupons; i++) {
      const discFactor = Math.pow(1 + yieldRate / 2, i);
      const tintValue = singleCouponAmt / discFactor;
      components.push({
        id: `tint-${i}`,
        type: 'COUPON',
        cusip: '912830' + Math.floor(100 + Math.random() * 899) + 'C',
        maturityMonths: i * 6,
        value: tintValue,
        isOwned: true
      });
    }

    setStripsList(components);
    setIsStripped(true);
    setStripsActionMessage(`Successfully stripped Treasury Bond into ${components.length} separate CUSIP securities (1 Principal STRIP & ${semiannualCoupons} Interest STRIPS) in the Commercial Book-Entry System (CBES).`);
  };

  const handleReassembleBond = () => {
    const missingCount = stripsList.filter(s => !s.isOwned).length;
    if (missingCount > 0) {
      setStripsActionMessage(`Error: Cannot reassemble. You are missing ${missingCount} STRIPS component(s). Commercial Book-Entry System requires 100% of the pieces to reconstruct the unified security.`);
      return;
    }
    setIsStripped(false);
    setStripsList([]);
    setStripsActionMessage("Successfully reassembled all separate STRIPS pieces back into a single cohesive Treasury Bond with a unified CUSIP.");
  };

  const toggleOwnStrip = (id: string) => {
    setStripsList(prev => prev.map(s => s.id === id ? { ...s, isOwned: !s.isOwned } : s));
  };

  // Normalize Allocation to 100%
  const totalAlloc = allocationTreasury + allocationCorpIG + allocationCorpHY + allocationPrivateCredit;
  const normalizedAllocations = useMemo(() => {
    if (totalAlloc === 0) return { treasury: 25, corpIG: 25, corpHY: 25, privateCredit: 25 };
    return {
      treasury: Math.round((allocationTreasury / totalAlloc) * 100),
      corpIG: Math.round((allocationCorpIG / totalAlloc) * 100),
      corpHY: Math.round((allocationCorpHY / totalAlloc) * 100),
      privateCredit: Math.round((allocationPrivateCredit / totalAlloc) * 100)
    };
  }, [allocationTreasury, allocationCorpIG, allocationCorpHY, allocationPrivateCredit, totalAlloc]);

  // Handle asset allocation helper
  const handleSetPreset = (preset: 'conservative' | 'balanced' | 'high_yield' | 'private_credit_focus') => {
    if (preset === 'conservative') {
      setAllocationTreasury(50);
      setAllocationCorpIG(40);
      setAllocationCorpHY(10);
      setAllocationPrivateCredit(0);
    } else if (preset === 'balanced') {
      setAllocationTreasury(25);
      setAllocationCorpIG(35);
      setAllocationCorpHY(20);
      setAllocationPrivateCredit(20);
    } else if (preset === 'high_yield') {
      setAllocationTreasury(10);
      setAllocationCorpIG(15);
      setAllocationCorpHY(45);
      setAllocationPrivateCredit(30);
    } else if (preset === 'private_credit_focus') {
      setAllocationTreasury(5);
      setAllocationCorpIG(10);
      setAllocationCorpHY(15);
      setAllocationPrivateCredit(70);
    }
  };

  // 12 Risk Factors mapped from user text
  const riskFactors = [
    {
      id: 'interest',
      title: 'Interest Rate Risk',
      subtitle: 'Market Value vs. Yields',
      impact: 'HIGH',
      icon: <TrendingUp className="text-rose-400" size={16} />,
      summary: "The risk that changes in interest rates—in the U.S. or other world markets—may reduce, or increase, the market value of a bond you hold. Interest rate risk increases the longer you hold a bond.",
      details: "When interest rates rise, newly issued bonds offer higher coupons. Existing bonds with lower interest rates become less attractive to buyers, forcing you to discount their price if you want to sell them. Conversely, if interest rates fall, your fixed-rate bond with a higher coupon will trade at a premium."
    },
    {
      id: 'duration',
      title: 'Duration Risk',
      subtitle: 'Price Sensitivity Metric',
      impact: 'HIGH',
      icon: <Activity className="text-orange-400" size={16} />,
      summary: "This risk is associated with the sensitivity of a bond's price to a 1 percent change in interest rates.",
      details: "Duration, stated in years, measures how much a bond's price fluctuates when interest rates move up or down. A higher duration means higher sensitivity. For example, a bond with a 10-year duration will lose roughly 10% of its value if interest rates rise by 1.00%."
    },
    {
      id: 'opportunity',
      title: 'Opportunity Risk',
      subtitle: 'Holding Period Constraints',
      impact: 'MEDIUM',
      icon: <Briefcase className="text-yellow-400" size={16} />,
      summary: "The risk that a better opportunity will come around that you may be unable to act upon. The longer the term, the greater the chance a more attractive option appears.",
      details: "Also known as holding period risk. Lock-ups prevent capital reallocation to higher-yielding assets when market conditions improve. Long-term bonds are much more exposed to this risk."
    },
    {
      id: 'credit',
      title: 'Credit (or Default) Risk',
      subtitle: 'Issuer Financial Solvency',
      impact: 'CRITICAL',
      icon: <ShieldAlert className="text-red-400" size={16} />,
      summary: "The risk that a bond issuer fails to make interest payments or return the principal upon maturity.",
      details: "Except for U.S. Treasuries (widely considered default risk-free), most bonds face credit risk, which is indicated by credit ratings from NRSROs (like S&P, Moody's, Fitch). High-yield bonds offer higher yields to compensate for elevated credit risk."
    },
    {
      id: 'call',
      title: 'Call Risk',
      subtitle: 'Early Redemption Trigger',
      impact: 'MEDIUM',
      icon: <BadgeAlert className="text-indigo-400" size={16} />,
      summary: "The risk that an issuer redeems a bond early when interest rates are falling, forcing reinvestment in lower rates.",
      details: "Similar to homeowners refinancing a mortgage when rates drop. Callable bonds can be paid off early by the issuer to reduce their debt servicing costs, depriving you of high-coupon returns. Call risk directly leads to Reinvestment Risk."
    },
    {
      id: 'refunding',
      title: 'Refunding Risk',
      subtitle: 'Forced Redemption Provisions',
      impact: 'MEDIUM',
      icon: <RefreshCw className="text-amber-400" size={16} />,
      summary: "Some bonds contain sinking fund provisions requiring issuers to periodically retire a certain portion of debt.",
      details: "Often seen in utility and industrial bonds. The issuer can fulfill sinking fund requirements by purchasing bonds in the secondary market or forcing direct purchases from bondholders at predetermined prices, leading to unexpected reinvestment bottlenecks."
    },
    {
      id: 'reinvestment',
      title: 'Reinvestment Risk',
      subtitle: 'Lower Capital Deployment Yields',
      impact: 'MEDIUM',
      icon: <Coins className="text-sky-400" size={16} />,
      summary: "The risk that no available investments provide similar returns to a bond that was called or mandatorily refunded.",
      details: "When rates drop and a bond is redeemed early, the investor is forced to re-deploy their capital into the prevailing low-yield market, resulting in a permanent reduction of aggregate cash-flow income."
    },
    {
      id: 'inflation',
      title: 'Inflation (Purchasing Power) Risk',
      subtitle: 'Decline in Real Returns',
      impact: 'HIGH',
      icon: <Percent className="text-teal-400" size={16} />,
      summary: "The risk that a bond's yield fails to keep pace with purchasing power inflation rates.",
      details: "If you purchase a 5-year bond yielding a 5% coupon, but inflation escalates to 8%, your real return is -3% annually. Your purchasing power declines over time. Only inflation-protected securities (like TIPS) guard against this risk."
    },
    {
      id: 'liquidity',
      title: 'Liquidity Risk',
      subtitle: 'Bid-Ask Spreads & Trading Vol',
      impact: 'HIGH',
      icon: <Layers className="text-cyan-400" size={16} />,
      summary: "The risk of being unable to quickly find a buyer for a bond you need to sell, leading to discounted execution prices.",
      details: "Frequently traded bonds are liquid with tight spreads. Off-the-run corporates trade intermittently and have high liquidity risk. Individual investors can check corporate bond trading activity using FINRA's Market Data Center."
    },
    {
      id: 'event',
      title: 'Event Risk',
      subtitle: 'Sudden Rating Adjustments',
      impact: 'LOW',
      icon: <AlertCircle className="text-purple-400" size={16} />,
      summary: "The risk that an unexpected corporate restructure, merger, acquisition, or buyout impairs a company's solvency.",
      details: "Hostile takeovers or leveraged buyouts (LBOs) often add massive debt load to a company's balance sheet overnight, causing immediate rating downgrades and massive drops in bond prices. This is extremely difficult to anticipate."
    },
    {
      id: 'sovereign',
      title: 'Sovereign Risk',
      subtitle: 'Nation-State Solvency & Politics',
      impact: 'HIGH',
      icon: <Landmark className="text-blue-400" size={16} />,
      summary: "A country's unique set of risks including political, cultural, environmental, and macroeconomic instability.",
      details: "Emerging markets present higher sovereign risk. Political turmoil, civil unrest, or balance of payments crises can cause a national government to default on its sovereign debt, converting nominal gains to total losses."
    },
    {
      id: 'currency',
      title: 'Currency Risk',
      subtitle: 'Exchange Rate Volatility',
      impact: 'HIGH',
      icon: <Scale className="text-emerald-400" size={16} />,
      summary: "The risk that exchange rate shifts between foreign issuance currencies and the USD dilute your overall return.",
      details: "If you hold a Euro-denominated bond yielding 6% but the Euro depreciates significantly against the U.S. dollar, your conversion back to USD can erase all coupon interest, transforming foreign gains into real domestic losses."
    }
  ];

  // Calculated Bond Valuation Metrics (Dynamic)
  // Let's model a bond with the current maturity, coupon rate and the interest rate shift.
  // Base rate is determined by the asset class:
  const baseRates = {
    TREASURY: 4.2,   // 4.2% Base risk free rate
    CORP_IG: 5.3,    // 5.3% Investment Grade Corporate
    CORP_HY: 7.8,    // 7.8% High Yield Corporate
    PRIVATE_CREDIT: 9.5 // 9.5% Private Alternative Credit
  };

  const currentBaseRate = baseRates[selectedCategory];
  const yieldToMaturity = currentBaseRate + interestRateShift; // Adjusted YTM based on rate shifts

  // Present Value of Bond calculations
  // P = C * [1 - (1+y)^-N] / y + M / (1+y)^N
  const calculatedBondPrice = useMemo(() => {
    const y = yieldToMaturity / 100;
    const C = (bondCoupon / 100) * 1000; // assume $1,000 par
    const M = 1000;
    const N = maturityYears;
    
    if (y === 0) return C * N + M;
    
    const pvOfCoupons = C * (1 - Math.pow(1 + y, -N)) / y;
    const pvOfPar = M * Math.pow(1 + y, -N);
    return pvOfCoupons + pvOfPar;
  }, [bondCoupon, yieldToMaturity, maturityYears]);

  const parValue = 1000;
  const pricePercentageOfPar = (calculatedBondPrice / parValue) * 100;
  const isPremium = calculatedBondPrice > parValue;
  const isDiscount = calculatedBondPrice < parValue;

  // Approximate Duration (Macaulay approximation)
  const calculatedDuration = useMemo(() => {
    const y = yieldToMaturity / 100;
    const c = bondCoupon / 100;
    const t = maturityYears;
    
    // Simplified MacDuration approximation formula for coupon bonds
    const num = (1 + y) - (1 + y + t * (c - y)) / (c * (Math.pow(1 + y, t) - 1) + y);
    const macDur = num / y;
    const modDur = macDur / (1 + y);
    return isNaN(modDur) || modDur <= 0 ? t * 0.82 : Math.min(modDur, t);
  }, [yieldToMaturity, bondCoupon, maturityYears]);

  // Sensitive percentage change
  const priceFluctuationSensitivity = calculatedDuration * 1.00; // sensitivity to a 1% interest rate change

  // Re-investment and call factors
  const isRefinanceDangerZone = isCallable && interestRateShift < -1.0;

  // ETF Portfolio stats based on user allocation weights
  const portfolioYTM = useMemo(() => {
    const wTreasury = normalizedAllocations.treasury / 100;
    const wCorpIG = normalizedAllocations.corpIG / 100;
    const wCorpHY = normalizedAllocations.corpHY / 100;
    const wPrivateCredit = normalizedAllocations.privateCredit / 100;

    return (wTreasury * baseRates.TREASURY) +
           (wCorpIG * baseRates.CORP_IG) +
           (wCorpHY * baseRates.CORP_HY) +
           (wPrivateCredit * baseRates.PRIVATE_CREDIT);
  }, [normalizedAllocations]);

  const portfolioDuration = useMemo(() => {
    const wTreasury = normalizedAllocations.treasury / 100;
    const wCorpIG = normalizedAllocations.corpIG / 100;
    const wCorpHY = normalizedAllocations.corpHY / 100;
    const wPrivateCredit = normalizedAllocations.privateCredit / 100;

    // Approximated weights for duration classes
    return (wTreasury * 7.5) + (wCorpIG * 6.2) + (wCorpHY * 4.5) + (wPrivateCredit * 3.1);
  }, [normalizedAllocations]);

  const projectedAnnualIncome = useMemo(() => {
    const wTreasury = normalizedAllocations.treasury / 100;
    const wCorpIG = normalizedAllocations.corpIG / 100;
    const wCorpHY = normalizedAllocations.corpHY / 100;
    const wPrivateCredit = normalizedAllocations.privateCredit / 100;

    // Use typical coupons for allocation
    const portfolioCoupon = (wTreasury * 3.8) + (wCorpIG * 4.8) + (wCorpHY * 7.2) + (wPrivateCredit * 9.8);
    return (portfolioCoupon / 100) * 100000; // Based on $100k investment
  }, [normalizedAllocations]);

  // Generate Yield-to-Price Curve for chart
  const yieldPriceChartData = useMemo(() => {
    const data = [];
    const baseVal = baseRates[selectedCategory];
    // Evaluate rate shifts from -4% to +4%
    for (let shift = -4; shift <= 4; shift += 0.5) {
      const targetRate = baseVal + shift;
      const y = targetRate / 100;
      const C = (bondCoupon / 100) * 1000;
      const M = 1000;
      const N = maturityYears;
      let price = M;
      if (y > 0) {
        const pvOfCoupons = C * (1 - Math.pow(1 + y, -N)) / y;
        const pvOfPar = M * Math.pow(1 + y, -N);
        price = pvOfCoupons + pvOfPar;
      } else {
        price = C * N + M;
      }
      data.push({
        shift: `${shift > 0 ? '+' : ''}${shift}%`,
        yield: targetRate.toFixed(2),
        price: Math.round(price),
        label: `YTM ${targetRate.toFixed(1)}%`
      });
    }
    return data;
  }, [selectedCategory, bondCoupon, maturityYears]);

  // Pie Chart allocation data
  const pieChartData = [
    { name: 'U.S. Treasuries', value: normalizedAllocations.treasury, color: '#3b82f6' },
    { name: 'Inv. Grade Corporate', value: normalizedAllocations.corpIG, color: '#10b981' },
    { name: 'High-Yield Corporate', value: normalizedAllocations.corpHY, color: '#f59e0b' },
    { name: 'Private/Alternative Credit', value: normalizedAllocations.privateCredit, color: '#8b5cf6' }
  ].filter(d => d.value > 0);

  // Broker transaction calculation
  const brokerCalculation = useMemo(() => {
    const rawTotalValue = (calculatedBondPrice / 1000) * tradeSize;
    let adjustedPrice = rawTotalValue;
    let markupValue = 0;
    let totalClientCost = rawTotalValue;
    
    if (brokerCapacity === 'PRINCIPAL') {
      markupValue = rawTotalValue * (markupPercent / 100);
      if (tradeAction === 'BUY') {
        // Principal adds markup to the client's buy price
        totalClientCost = rawTotalValue + markupValue;
      } else {
        // Principal subtracts markdown from client's sell yield
        totalClientCost = rawTotalValue - markupValue;
      }
    } else {
      // Agent capacity charges commission
      totalClientCost = tradeAction === 'BUY' 
        ? rawTotalValue + commissionAmount 
        : rawTotalValue - commissionAmount;
    }
    return {
      rawPrice: rawTotalValue,
      markup: markupValue,
      commission: commissionAmount,
      total: totalClientCost,
      markupPerBond: (calculatedBondPrice * (markupPercent / 100))
    };
  }, [calculatedBondPrice, tradeSize, brokerCapacity, markupPercent, commissionAmount, tradeAction]);

  // Tax calculation
  const taxCalculation = useMemo(() => {
    const annualCouponPayment = (bondCoupon / 100) * tradeSize;
    let federalTax = 0;
    let stateTax = 0;
    
    if (bondTaxType === 'TAXABLE') {
      federalTax = annualCouponPayment * (marginalTaxRate / 100);
      stateTax = annualCouponPayment * (taxStateRate / 100);
    } else if (bondTaxType === 'FED_EXEMPT') {
      // State taxes still apply (like municipal bonds held out of state)
      stateTax = annualCouponPayment * (taxStateRate / 100);
    } // FULLY_EXEMPT has 0 fed and 0 state taxes (in-state municipal bonds)

    const totalTax = federalTax + stateTax;
    const netIncome = annualCouponPayment - totalTax;
    const taxEquivYield = bondCoupon / (1 - (marginalTaxRate / 100));

    return {
      grossIncome: annualCouponPayment,
      federalTax,
      stateTax,
      totalTax,
      netIncome,
      netYield: (netIncome / tradeSize) * 100,
      taxEquivYield
    };
  }, [bondCoupon, tradeSize, bondTaxType, marginalTaxRate, taxStateRate]);

  // Bps and Solver Calculators Calculations
  const bpsCalculation = useMemo(() => {
    const percentage = basisPointsInput / 100;
    const decimal = basisPointsInput / 10000;
    const effectOnTradeSize = tradeSize * decimal;
    return { percentage, decimal, effectOnTradeSize };
  }, [basisPointsInput, tradeSize]);

  const solversCalculation = useMemo(() => {
    const annualCouponAmt = calcParValue * (calcCouponRate / 100);
    const currentYield = (annualCouponAmt / calcBondPrice) * 100;
    
    const C = annualCouponAmt;
    const F = calcParValue;
    const P = calcBondPrice;
    const N = calcYearsToMaturity;
    
    let approxYTM = 0;
    if (N > 0) {
      approxYTM = ((C + (F - P) / N) / ((F + P) / 2)) * 100;
    }
    
    const CP = calcCallPrice;
    const NC = calcYearsToCall;
    let approxYTC = 0;
    if (NC > 0) {
      approxYTC = ((C + (CP - P) / NC) / ((CP + P) / 2)) * 100;
    }
    
    const approxYTW = Math.min(approxYTM, approxYTC);
    
    return {
      currentYield,
      approxYTM: isNaN(approxYTM) ? 0 : approxYTM,
      approxYTC: isNaN(approxYTC) ? 0 : approxYTC,
      approxYTW: isNaN(approxYTW) ? 0 : approxYTW
    };
  }, [calcParValue, calcCouponRate, calcBondPrice, calcYearsToMaturity, calcCallPrice, calcYearsToCall]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl p-6 text-slate-100 max-w-7xl mx-auto my-6 font-sans">
      
      {/* Top Header Panel */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center border-b border-slate-800 pb-6 mb-6 gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-inner">
              <Landmark size={28} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight text-white uppercase font-mono">Sovereign Debt & Private Credit Console</h1>
                <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-black tracking-widest uppercase">
                  Alternative Credit ETF Active
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
                Analyze U.S. treasuries, high-yield corporates, and private alternative credit portfolios. 
                Analyze 12 unique macro risk factors, dynamic duration, sinking funds, and brokerage markup spreads with real-time portfolio cash flow projections.
              </p>
            </div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex flex-wrap gap-1 bg-slate-950 p-1.5 rounded-xl border border-slate-800 self-stretch lg:self-auto">
          <button
            onClick={() => setActiveTab('portfolio')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === 'portfolio'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <Briefcase size={14} />
            Portfolio Allocation
          </button>
          <button
            onClick={() => setActiveTab('risks')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === 'risks'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <ShieldAlert size={14} />
            Risk Factor Engine (12)
          </button>
          <button
            onClick={() => setActiveTab('brokerage')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === 'brokerage'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <ArrowDownUp size={14} />
            Brokerage & Commissions
          </button>
          <button
            onClick={() => setActiveTab('taxes')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === 'taxes'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <Receipt size={14} />
            Bonds & Tax Shield
          </button>
          <button
            onClick={() => setActiveTab('strips')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === 'strips'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <Layers size={14} />
            Treasury STRIPS Terminal
          </button>
          <button
            onClick={() => setActiveTab('calculators')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === 'calculators'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <Calculator size={14} />
            Solvers & GSE Spectrums
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        
        {/* TAB 1: PORTFOLIO ALLOCATION & PRIVATE CREDIT ETF */}
        {activeTab === 'portfolio' && (
          <motion.div
            key="portfolio"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* High-level portfolio statistics banner */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-lg">
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block">ETF Portfolio Value</span>
                  <span className="text-2xl font-black text-white font-mono">$100,000.00</span>
                  <p className="text-[10px] text-indigo-400 mt-1">Sovereign & Alternative Credit</p>
                </div>
                <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <Coins size={20} />
                </div>
              </div>

              <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-lg">
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 block">Weighted Yield-to-Maturity</span>
                  <span className="text-2xl font-black text-emerald-400 font-mono">{portfolioYTM.toFixed(2)}%</span>
                  <p className="text-[10px] text-slate-400 mt-1">Calculated allocation YTM</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <TrendingUp size={20} />
                </div>
              </div>

              <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-lg">
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-amber-400 block">Weighted Avg Duration</span>
                  <span className="text-2xl font-black text-amber-400 font-mono">{portfolioDuration.toFixed(1)} Yrs</span>
                  <p className="text-[10px] text-slate-400 mt-1">Interest rate fluctuation index</p>
                </div>
                <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Activity size={20} />
                </div>
              </div>

              <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-lg">
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-violet-400 block">Proj. Annual Cash Return</span>
                  <span className="text-2xl font-black text-violet-400 font-mono">${projectedAnnualIncome.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                  <p className="text-[10px] text-slate-400 mt-1">Regular income cash distribution</p>
                </div>
                <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
                  <Percent size={20} />
                </div>
              </div>
            </div>

            {/* Core Portfolio Customizer and Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Slider panel */}
              <div className="lg:col-span-5 bg-slate-950/30 border border-slate-800 rounded-2xl p-6 space-y-6">
                <div>
                  <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <Sliders size={16} className="text-indigo-400" />
                    Asset Allocation customizer
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Adjust exposure weights dynamically to observe the trade-offs of private credit vs government safety.</p>
                </div>

                {/* Preset Fast Selection buttons */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Sector Presets</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleSetPreset('conservative')}
                      className="p-2 text-left bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 rounded-xl text-[11px] font-bold uppercase tracking-wider text-slate-300 transition-all flex items-center gap-1.5"
                    >
                      <Shield size={12} className="text-blue-400" />
                      Conservative Risk
                    </button>
                    <button
                      onClick={() => handleSetPreset('balanced')}
                      className="p-2 text-left bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 rounded-xl text-[11px] font-bold uppercase tracking-wider text-slate-300 transition-all flex items-center gap-1.5"
                    >
                      <Scale size={12} className="text-emerald-400" />
                      Balanced Growth
                    </button>
                    <button
                      onClick={() => handleSetPreset('high_yield')}
                      className="p-2 text-left bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 rounded-xl text-[11px] font-bold uppercase tracking-wider text-slate-300 transition-all flex items-center gap-1.5"
                    >
                      <TrendingUp size={12} className="text-amber-400" />
                      Aggressive Corporate
                    </button>
                    <button
                      onClick={() => handleSetPreset('private_credit_focus')}
                      className="p-2 text-left bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 rounded-xl text-[11px] font-bold uppercase tracking-wider text-slate-300 transition-all flex items-center gap-1.5"
                    >
                      <Sparkles size={12} className="text-purple-400" />
                      Private Credit Focus
                    </button>
                  </div>
                </div>

                {/* Sliders for each category */}
                <div className="space-y-4 pt-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Interactive Weights</span>
                  
                  {/* U.S. Treasuries */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-blue-400 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                        U.S. Treasury Bonds
                      </span>
                      <span className="font-mono font-bold text-slate-200">{normalizedAllocations.treasury}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={allocationTreasury}
                      onChange={(e) => setAllocationTreasury(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>

                  {/* Investment Grade Corp */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-emerald-400 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        Investment Grade Corporate
                      </span>
                      <span className="font-mono font-bold text-slate-200">{normalizedAllocations.corpIG}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={allocationCorpIG}
                      onChange={(e) => setAllocationCorpIG(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  {/* High Yield Corp */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-amber-400 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        High-Yield Bonds (Corporate)
                      </span>
                      <span className="font-mono font-bold text-slate-200">{normalizedAllocations.corpHY}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={allocationCorpHY}
                      onChange={(e) => setAllocationCorpHY(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />
                  </div>

                  {/* Private Credit */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-purple-400 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                        Private / Alternative Credit
                      </span>
                      <span className="font-mono font-bold text-slate-200">{normalizedAllocations.privateCredit}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={allocationPrivateCredit}
                      onChange={(e) => setAllocationPrivateCredit(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                  </div>
                </div>

                {/* Private Credit ETF highlights */}
                <div className="p-4 bg-purple-500/5 border border-purple-500/20 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 text-purple-400">
                    <Sparkles size={16} />
                    <span className="text-xs font-mono font-bold uppercase tracking-wider">Alternative Private Credit ETF Benefits</span>
                  </div>
                  <ul className="text-[11px] text-slate-300 space-y-1.5 list-disc pl-4 leading-relaxed">
                    <li><strong>Direct Exposure:</strong> Grants retail investors instant access to the alternative credit and middle-market direct lending space, historically reserved for institutions.</li>
                    <li><strong>Liquidity & Transparency:</strong> Eliminates long capital lock-up periods, trading on-exchange with clear daily net asset value (NAV) transparency.</li>
                    <li><strong>Enhanced Yield:</strong> Provides high-income potential within conservative asset allocations.</li>
                  </ul>
                </div>
              </div>

              {/* Chart and detailed breakdown */}
              <div className="lg:col-span-7 bg-slate-950/20 border border-slate-800 rounded-2xl p-6 space-y-6">
                <div>
                  <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-300">Portfolio Sector Distribution</h3>
                  <p className="text-xs text-slate-400 mt-1">Review weighted allocation of asset classes within the investment pool.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  
                  {/* Recharts Pie Chart */}
                  <div className="h-52 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {pieChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => `${value}%`} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Legend detailed stats */}
                  <div className="space-y-2">
                    {pieChartData.map((item, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-950/60 rounded-xl border border-slate-800 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-xs font-bold text-slate-300">{item.name}</span>
                        </div>
                        <span className="text-xs font-mono font-black text-white">{item.value}%</span>
                      </div>
                    ))}
                    {pieChartData.length === 0 && (
                      <div className="text-center text-xs text-slate-500 py-6">All allocation pools are zero. Adjust sliders to begin.</div>
                    )}
                  </div>
                </div>

                {/* Category details registry */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Allocated Asset classes detail</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 bg-slate-950/40 border border-slate-800 rounded-xl">
                      <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400 block mb-1">U.S. Treasuries</span>
                      <p className="text-[11px] text-slate-300 leading-relaxed">Backed by the full faith and credit of the US government. Deemed free of default risk, but fully exposed to interest rate and inflation risks.</p>
                    </div>

                    <div className="p-3.5 bg-slate-950/40 border border-slate-800 rounded-xl">
                      <span className="text-[9px] uppercase font-mono tracking-wider text-emerald-400 block mb-1">Investment Grade Corporate</span>
                      <p className="text-[11px] text-slate-300 leading-relaxed">Corporate debt from stable issuers (BBB- rating or higher). Balancing steady yields with moderate credit risk and interest rate duration sensitivity.</p>
                    </div>

                    <div className="p-3.5 bg-slate-950/40 border border-slate-800 rounded-xl">
                      <span className="text-[9px] uppercase font-mono tracking-wider text-amber-400 block mb-1">High-Yield Corporate</span>
                      <p className="text-[11px] text-slate-300 leading-relaxed">Speculative debt (rated below BBB-) offering higher coupon rates. Lower duration risk but significantly higher credit defaults and event risk profiles.</p>
                    </div>

                    <div className="p-3.5 bg-slate-950/40 border border-slate-800 rounded-xl">
                      <span className="text-[9px] uppercase font-mono tracking-wider text-purple-400 block mb-1">Alternative Private Credit</span>
                      <p className="text-[11px] text-slate-300 leading-relaxed">Non-bank direct lending agreements. Offers premium yields over traditional fixed income, lower duration exposure, but specialized liquidity risks.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: 12 RISK FACTORS ENGINE */}
        {activeTab === 'risks' && (
          <motion.div
            key="risks"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Risk Factor Sidebar List */}
            <div className="lg:col-span-4 bg-slate-950/30 border border-slate-800 rounded-2xl p-4.5 space-y-2 max-h-[640px] overflow-y-auto">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block px-2 mb-2">12 Core Risk Factors</span>
              {riskFactors.map((rf) => {
                const isSelected = activeRiskFactor === rf.id;
                return (
                  <button
                    key={rf.id}
                    onClick={() => setActiveRiskFactor(rf.id)}
                    className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between group ${
                      isSelected
                        ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400 shadow-lg'
                        : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`p-1.5 rounded-lg bg-slate-950 border border-slate-850 ${isSelected ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'}`}>
                        {rf.icon}
                      </span>
                      <div>
                        <p className="text-xs font-bold font-mono uppercase tracking-tight text-slate-200">{rf.title}</p>
                        <p className="text-[9px] text-slate-500 group-hover:text-slate-400 mt-0.5">{rf.subtitle}</p>
                      </div>
                    </div>
                    <span className={`text-[8px] font-mono px-1.5 py-0.2 rounded font-black tracking-wider uppercase ${
                      rf.impact === 'CRITICAL' ? 'bg-red-500/15 text-red-400' :
                      rf.impact === 'HIGH' ? 'bg-orange-500/15 text-orange-400' :
                      rf.impact === 'MEDIUM' ? 'bg-yellow-500/15 text-yellow-400' : 'bg-slate-500/15 text-slate-400'
                    }`}>
                      {rf.impact}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Risk Interactive Panel details */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Top details block */}
              {riskFactors.map((rf) => {
                if (rf.id !== activeRiskFactor) return null;
                return (
                  <motion.div
                    key={rf.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-slate-950/40 border border-slate-800 rounded-2xl p-6 space-y-6"
                  >
                    <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                      <div className="flex items-center gap-3">
                        <span className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                          {rf.icon}
                        </span>
                        <div>
                          <h3 className="text-base font-mono font-black uppercase text-white">{rf.title}</h3>
                          <p className="text-xs text-slate-400 font-medium">{rf.subtitle}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wider">Severity Impact Rating</span>
                        <span className={`inline-block mt-1 text-xs font-mono px-2.5 py-0.5 rounded-full font-black tracking-widest uppercase ${
                          rf.impact === 'CRITICAL' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                          rf.impact === 'HIGH' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                          rf.impact === 'MEDIUM' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : 'bg-slate-500/10 text-slate-400 border border-slate-800'
                        }`}>
                          {rf.impact}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl">
                        <p className="text-xs font-semibold text-indigo-300 italic">"{rf.summary}"</p>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{rf.details}</p>
                    </div>

                    {/* DYNAMIC INTERACTIVE SIMULATIONS PER SELECTED FACTOR */}
                    
                    {/* SIMULATOR 1: INTEREST RATE RISK (PRICE SENSITIVITY CURVE & PAR COMPARISON) */}
                    {rf.id === 'interest' && (
                      <div className="border-t border-slate-800/80 pt-6 space-y-6">
                        <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850 space-y-4">
                          <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                            <Sliders size={14} className="text-rose-400" />
                            Live Interest Rate Shift Model
                          </h4>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            
                            {/* Controls */}
                            <div className="space-y-4">
                              <div className="space-y-1.5">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Select Bond Asset Class</label>
                                <select
                                  value={selectedCategory}
                                  onChange={(e) => setSelectedCategory(e.target.value as any)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs focus:outline-none"
                                >
                                  <option value="TREASURY">U.S. Treasury Bond (Base Yield: 4.2%)</option>
                                  <option value="CORP_IG">Corporate Inv. Grade (Base Yield: 5.3%)</option>
                                  <option value="CORP_HY">Corporate High-Yield (Base Yield: 7.8%)</option>
                                  <option value="PRIVATE_CREDIT">Private Alternative Credit (Base Yield: 9.5%)</option>
                                </select>
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Coupon Rate (%)</label>
                                  <input
                                    type="number"
                                    step="0.1"
                                    value={bondCoupon}
                                    onChange={(e) => setBondCoupon(Math.max(0, Number(e.target.value)))}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1 text-slate-200 text-xs focus:outline-none"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Maturity (Years)</label>
                                  <input
                                    type="range"
                                    min="1"
                                    max="30"
                                    value={maturityYears}
                                    onChange={(e) => setMaturityYears(Number(e.target.value))}
                                    className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg"
                                  />
                                  <span className="text-[10px] font-mono text-slate-400 block text-right">{maturityYears} Years</span>
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <div className="flex justify-between items-center">
                                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Macro Interest Rate Shift</label>
                                  <span className="text-xs font-mono font-bold text-rose-400">
                                    {interestRateShift > 0 ? '+' : ''}{interestRateShift.toFixed(2)}%
                                  </span>
                                </div>
                                <input
                                  type="range"
                                  min="-4"
                                  max="4"
                                  step="0.25"
                                  value={interestRateShift}
                                  onChange={(e) => setInterestRateShift(Number(e.target.value))}
                                  className="w-full accent-rose-500 h-1.5 bg-slate-800 rounded-lg"
                                />
                                <div className="flex justify-between text-[9px] font-mono text-slate-500">
                                  <span>-4.00% (Rate Cut)</span>
                                  <span>No Change</span>
                                  <span>+4.00% (Rate Hike)</span>
                                </div>
                              </div>
                            </div>

                            {/* Outputs */}
                            <div className="bg-slate-900/60 p-4 border border-slate-850 rounded-xl space-y-3 flex flex-col justify-between">
                              <div>
                                <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 block mb-1">Calculated Valuation Outcomes</span>
                                <div className="flex items-baseline justify-between mt-2">
                                  <span className="text-xs text-slate-300 font-medium">Yield-to-Maturity (YTM)</span>
                                  <span className="text-sm font-bold font-mono text-white">{yieldToMaturity.toFixed(2)}%</span>
                                </div>
                                
                                <div className="flex items-baseline justify-between mt-2.5">
                                  <span className="text-xs text-slate-300 font-medium">Bond Price Valuation</span>
                                  <span className={`text-lg font-black font-mono ${isPremium ? 'text-emerald-400' : isDiscount ? 'text-rose-400' : 'text-slate-300'}`}>
                                    ${calculatedBondPrice.toFixed(2)}
                                  </span>
                                </div>

                                <div className="flex items-baseline justify-between mt-1 border-t border-slate-800/80 pt-2 text-[11px]">
                                  <span className="text-slate-400">Price Status:</span>
                                  <span className={`font-black uppercase tracking-wider text-[10px] ${isPremium ? 'text-emerald-400' : isDiscount ? 'text-rose-400' : 'text-slate-400'}`}>
                                    {isPremium ? 'Trading at a Premium' : isDiscount ? 'Trading at a Discount' : 'Trading at Par ($1000)'}
                                  </span>
                                </div>
                              </div>

                              <div className="p-3 bg-slate-950 rounded-lg text-[11px] leading-relaxed text-slate-300 space-y-1 border border-slate-850">
                                <p><strong>How it works:</strong> If interest rates increase, your bond is less attractive compared to newly issued debt. If you wanted to sell it today, you would have to discount its price to <strong>{pricePercentageOfPar.toFixed(1)}% of par</strong> ($1,000).</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Recharts Yield-Price Area Chart */}
                        <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850">
                          <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-1">
                            <LineChart size={14} className="text-indigo-400" />
                            Inverse Relationship Curve: Yield (YTM) vs. Bond Price
                          </h4>
                          <div className="h-44">
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart data={yieldPriceChartData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                                <defs>
                                  <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                  </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                <XAxis dataKey="yield" tick={{ fill: '#94a3b8', fontSize: 9 }} />
                                <YAxis domain={[500, 1500]} tick={{ fill: '#94a3b8', fontSize: 9 }} />
                                <Tooltip formatter={(value: number) => [`$${value}`, 'Bond Price']} />
                                <Area type="monotone" dataKey="price" stroke="#6366f1" fillOpacity={1} fill="url(#priceGrad)" strokeWidth={2} />
                              </AreaChart>
                            </ResponsiveContainer>
                          </div>
                          <span className="text-[9px] text-slate-500 font-mono mt-2 block text-center">Note: Notice the falling price slope as yields rise (illustrating market risk).</span>
                        </div>
                      </div>
                    )}

                    {/* SIMULATOR 2: DURATION RISK CALCULATOR */}
                    {rf.id === 'duration' && (
                      <div className="border-t border-slate-800/80 pt-6 space-y-4">
                        <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850 grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">Sensitivity Analysis Controls</h4>
                            <div className="space-y-3">
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Maturity Horizon</label>
                                <input
                                  type="range"
                                  min="1"
                                  max="30"
                                  value={maturityYears}
                                  onChange={(e) => setMaturityYears(Number(e.target.value))}
                                  className="w-full accent-orange-500 h-1.5 bg-slate-800 rounded-lg"
                                />
                                <span className="text-[10px] font-mono text-slate-400 text-right block mt-1">{maturityYears} Years Horizon</span>
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Coupon Yield Setting</label>
                                <input
                                  type="range"
                                  min="1"
                                  max="15"
                                  step="0.25"
                                  value={bondCoupon}
                                  onChange={(e) => setBondCoupon(Number(e.target.value))}
                                  className="w-full accent-orange-500 h-1.5 bg-slate-800 rounded-lg"
                                />
                                <span className="text-[10px] font-mono text-slate-400 text-right block mt-1">{bondCoupon.toFixed(2)}% Coupon</span>
                              </div>
                            </div>
                          </div>

                          <div className="bg-slate-900/60 p-4 border border-slate-850 rounded-xl space-y-3">
                            <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">Duration Sensitivity Readout</h4>
                            
                            <div className="grid grid-cols-2 gap-4 pt-1">
                              <div className="bg-slate-950 p-3 rounded-lg border border-slate-850">
                                <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500 block">Approx. Duration</span>
                                <span className="text-lg font-black font-mono text-white mt-1 block">{calculatedDuration.toFixed(2)} Yrs</span>
                              </div>
                              <div className="bg-slate-950 p-3 rounded-lg border border-slate-850">
                                <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500 block">Sensitivity (1% move)</span>
                                <span className="text-lg font-black font-mono text-orange-400 mt-1 block">±{priceFluctuationSensitivity.toFixed(2)}%</span>
                              </div>
                            </div>

                            <div className="text-[11px] text-slate-300 leading-relaxed space-y-2 pt-2 border-t border-slate-800/80">
                              <p><strong>Duration Risk:</strong> Since your bond has an approximate duration of <strong>{calculatedDuration.toFixed(1)} years</strong>, a 1% upward shift in interest rates will cause your bond value to drop by roughly <strong>{priceFluctuationSensitivity.toFixed(2)}%</strong>.</p>
                              <p className="text-[10px] text-slate-400 italic">Notice: Longer maturities and lower coupons produce higher duration sensitivities.</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* SIMULATOR 3: CALL RISK & REINVESTMENT RISK */}
                    {rf.id === 'call' && (
                      <div className="border-t border-slate-800/80 pt-6 space-y-4">
                        <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850 space-y-4">
                          <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">Refinancing & Redemption Model</h4>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                              <div className="flex items-center justify-between p-3 bg-slate-900 rounded-xl border border-slate-850">
                                <div>
                                  <p className="text-xs font-bold text-white">Call Provision Included</p>
                                  <p className="text-[9px] text-slate-400">Can the issuer buy this bond back early?</p>
                                </div>
                                <button
                                  onClick={() => setIsCallable(!isCallable)}
                                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                                    isCallable 
                                      ? 'bg-indigo-600 text-white' 
                                      : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
                                  }`}
                                >
                                  {isCallable ? 'CALLABLE' : 'NON-CALLABLE'}
                                </button>
                              </div>

                              <div className="space-y-1.5">
                                <div className="flex justify-between items-center">
                                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Market Rate Environment</label>
                                  <span className={`text-xs font-bold font-mono ${interestRateShift < 0 ? 'text-emerald-400' : 'text-slate-400'}`}>
                                    {interestRateShift > 0 ? '+' : ''}{interestRateShift.toFixed(2)}% Shift
                                  </span>
                                </div>
                                <input
                                  type="range"
                                  min="-3"
                                  max="3"
                                  step="0.5"
                                  value={interestRateShift}
                                  onChange={(e) => setInterestRateShift(Number(e.target.value))}
                                  className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg"
                                />
                                <span className="text-[9px] text-slate-500 font-mono block">Calculates central bank rate cuts or hikes.</span>
                              </div>
                            </div>

                            <div className="bg-slate-900/60 p-4 border border-slate-850 rounded-xl space-y-3">
                              <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">Call Likelihood Indicator</h4>
                              
                              {isCallable ? (
                                <div className="space-y-3">
                                  {interestRateShift < -1.0 ? (
                                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl space-y-1 text-red-400">
                                      <div className="flex items-center gap-1.5 font-bold text-xs">
                                        <AlertTriangle size={14} />
                                        <span>CRITICAL REDEMPTION ZONE</span>
                                      </div>
                                      <p className="text-[10px] leading-relaxed text-red-200">
                                        Market rates have fallen significantly below coupon pricing (Refinancing rate cut is {interestRateShift}%). 
                                        The issuer is highly likely to invoke early call redemption to refinance at lower cost. 
                                        This triggers immediate <strong>Reinvestment Risk</strong>.
                                      </p>
                                    </div>
                                  ) : (
                                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-1 text-emerald-400">
                                      <div className="flex items-center gap-1.5 font-bold text-xs">
                                        <Check size={14} />
                                        <span>LOW REDEMPTION PROBABILITY</span>
                                      </div>
                                      <p className="text-[10px] leading-relaxed text-emerald-200">
                                        Interest rates are stable or elevated. The issuer has no financial incentive to refinance. Your bond yields are safe for now.
                                      </p>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
                                  <p className="text-xs font-bold mb-1">Non-Callable Bond Protection</p>
                                  <p className="text-[10px] leading-relaxed text-indigo-200">
                                    Since this bond lacks call provisions, investors are completely isolated from early forced redemptions. 
                                    Your coupon flow is guaranteed regardless of how low central bank interest rates sink.
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* SIMULATOR 4: CREDIT RISK & DEFAULT RATINGS */}
                    {rf.id === 'credit' && (
                      <div className="border-t border-slate-800/80 pt-6 space-y-4">
                        <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850 space-y-4">
                          <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">Credit Ratings Matrix (NRSROs Comparison)</h4>
                          <p className="text-[11px] text-slate-400">Review credit quality definitions and standard default risks on commercial bonds.</p>
                          
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs font-mono">
                              <thead>
                                <tr className="text-[9px] uppercase font-black text-slate-500 tracking-widest border-b border-slate-800 pb-2">
                                  <th className="py-2">Quality Segment</th>
                                  <th className="py-2">S&P/Fitch Rating</th>
                                  <th className="py-2">Moody's Rating</th>
                                  <th className="py-2">Default Risk Probability</th>
                                  <th className="py-2">Typical Asset Class</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-850/60 text-[11px]">
                                <tr>
                                  <td className="py-3 font-semibold text-emerald-400">Prime Grade</td>
                                  <td className="py-3">AAA</td>
                                  <td className="py-3">Aaa</td>
                                  <td className="py-3 text-slate-400">&lt; 0.05%</td>
                                  <td className="py-3 font-sans text-slate-300">U.S. Treasuries, AAA Sovereigns</td>
                                </tr>
                                <tr>
                                  <td className="py-3 font-semibold text-teal-400">High Grade</td>
                                  <td className="py-3">AA+ to AA-</td>
                                  <td className="py-3">Aa1 to Aa3</td>
                                  <td className="py-3 text-slate-400">0.25%</td>
                                  <td className="py-3 font-sans text-slate-300">Premium Tech, Sovereign Nations</td>
                                </tr>
                                <tr>
                                  <td className="py-3 font-semibold text-sky-400">Upper Medium</td>
                                  <td className="py-3">A+ to A-</td>
                                  <td className="py-3">A1 to A3</td>
                                  <td className="py-3 text-slate-400">0.85%</td>
                                  <td className="py-3 font-sans text-slate-300">Blue-Chip Corporate Debt</td>
                                </tr>
                                <tr className="border-b-2 border-dashed border-indigo-500/30">
                                  <td className="py-3 font-semibold text-blue-400">Lower Medium</td>
                                  <td className="py-3">BBB+ to BBB-</td>
                                  <td className="py-3">Baa1 to Baa3</td>
                                  <td className="py-3 text-slate-400">2.10%</td>
                                  <td className="py-3 font-sans text-slate-300">Standard Corporates (LTM)</td>
                                </tr>
                                <tr className="bg-amber-500/5">
                                  <td className="py-3 font-semibold text-amber-400">Non-Investment (Speculative)</td>
                                  <td className="py-3">BB+ to BB-</td>
                                  <td className="py-3">Ba1 to Ba3</td>
                                  <td className="py-3 text-amber-500">8.40%</td>
                                  <td className="py-3 font-sans text-amber-300">High-Yield "Junk" Corporates</td>
                                </tr>
                                <tr className="bg-red-500/5">
                                  <td className="py-3 font-semibold text-red-400">Highly Speculative / Junk</td>
                                  <td className="py-3">B+ to CCC</td>
                                  <td className="py-3">B1 to Caa</td>
                                  <td className="py-3 text-red-500">24.50%+</td>
                                  <td className="py-3 font-sans text-red-300">Emerging Markets, Distress Debt</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                          <span className="text-[9px] text-slate-500 block text-right font-mono">Note: AAA U.S. treasuries are widely deemed free of default risk.</span>
                        </div>
                      </div>
                    )}

                    {/* SIMULATOR 5: INFLATION RISK */}
                    {rf.id === 'inflation' && (
                      <div className="border-t border-slate-800/80 pt-6 space-y-4">
                        <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850 space-y-4">
                          <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">Purchasing Power & Real Yield Decay</h4>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                              <div className="space-y-1.5">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Macro Inflation Rate (%)</label>
                                <input
                                  type="range"
                                  min="0"
                                  max="15"
                                  step="0.5"
                                  value={inflationRate}
                                  onChange={(e) => setInflationRate(Number(e.target.value))}
                                  className="w-full accent-teal-500 h-1.5 bg-slate-800 rounded-lg"
                                />
                                <span className="text-xs font-mono font-bold text-teal-400 block text-right">{inflationRate.toFixed(1)}% Inflation</span>
                              </div>

                              <div className="space-y-1.5">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Your Bond Coupon Yield</label>
                                <input
                                  type="range"
                                  min="1"
                                  max="10"
                                  step="0.25"
                                  value={bondCoupon}
                                  onChange={(e) => setBondCoupon(Number(e.target.value))}
                                  className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg"
                                />
                                <span className="text-xs font-mono font-bold text-slate-300 block text-right">{bondCoupon.toFixed(2)}% Coupon</span>
                              </div>
                            </div>

                            {/* Outputs */}
                            <div className="bg-slate-900/60 p-4 border border-slate-850 rounded-xl space-y-2 flex flex-col justify-between">
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Real Return Analysis</span>
                                <div className="flex items-center justify-between mt-3">
                                  <span className="text-xs text-slate-300">Nominal Return</span>
                                  <span className="text-xs font-bold font-mono text-white">{bondCoupon.toFixed(2)}%</span>
                                </div>
                                <div className="flex items-center justify-between mt-1">
                                  <span className="text-xs text-slate-300">Inflation Drag</span>
                                  <span className="text-xs font-bold font-mono text-rose-400">-{inflationRate.toFixed(1)}%</span>
                                </div>
                                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80">
                                  <span className="text-xs font-bold text-slate-300">Real Purchasing Power Yield</span>
                                  <span className={`text-sm font-black font-mono ${(bondCoupon - inflationRate) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {(bondCoupon - inflationRate).toFixed(2)}%
                                  </span>
                                </div>
                              </div>

                              <div className="p-3 bg-slate-950 rounded-lg text-[10px] text-slate-300 leading-relaxed border border-slate-850">
                                {(bondCoupon - inflationRate) < 0 ? (
                                  <p className="text-rose-200"><strong>Alert:</strong> Since inflation is higher than your bond yield, you are actively losing purchasing power annually. Consider inflation-adjusted assets like TIPS to lock in positive real gains.</p>
                                ) : (
                                  <p className="text-emerald-200"><strong>Safe:</strong> Your nominal returns exceed the inflation drag, preserving positive real purchasing power expansion.</p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* SIMULATOR 6: CURRENCY RISK */}
                    {rf.id === 'currency' && (
                      <div className="border-t border-slate-800/80 pt-6 space-y-4">
                        <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850 space-y-4">
                          <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">Foreign Exchange Volatility impact</h4>
                          <p className="text-[11px] text-slate-400">Analyze how a change in the exchange rate between the currency in which your bond is issued (e.g. Euros) and the U.S. dollar can dilute or magnify returns.</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 bg-slate-900 rounded-xl space-y-3">
                              <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold block">Foreign Yield Gain</span>
                              <div className="space-y-1">
                                <p className="text-lg font-black font-mono text-white">€1,060.00 EUR</p>
                                <p className="text-[10px] text-slate-400">Total Euro value including a 6% coupon return on a €1,000 bond.</p>
                              </div>
                            </div>

                            <div className="p-4 bg-slate-900 rounded-xl space-y-3">
                              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">FX Exchange Shift Scenarios</span>
                              <div className="space-y-2 text-xs">
                                <div className="flex justify-between items-center p-2 bg-slate-950 rounded border border-slate-800 text-emerald-400">
                                  <span>EUR Appreciates +15%:</span>
                                  <span className="font-bold font-mono">$1,219.00 USD (+21.9% Net)</span>
                                </div>
                                <div className="flex justify-between items-center p-2 bg-slate-950 rounded border border-slate-800 text-slate-300">
                                  <span>Flat EUR/USD Rate (1.00):</span>
                                  <span className="font-bold font-mono">$1,060.00 USD (+6.0% Net)</span>
                                </div>
                                <div className="flex justify-between items-center p-2 bg-slate-950 rounded border border-slate-800 text-rose-400">
                                  <span>EUR Depreciates -20%:</span>
                                  <span className="font-bold font-mono">$848.00 USD (-15.2% Net Loss)</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Default catch-all for other risk factors */}
                    {!['interest', 'duration', 'call', 'credit', 'inflation', 'currency'].includes(rf.id) && (
                      <div className="border-t border-slate-800/80 pt-6">
                        <div className="p-5 bg-slate-950 rounded-2xl border border-slate-850 text-slate-300 text-xs leading-relaxed space-y-3">
                          <h4 className="font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5 text-[11px]">
                            <BookOpen size={14} className="text-indigo-400" />
                            Macro Analysis Checklist
                          </h4>
                          <p>To insulate fiduciary assets from this factor, Sentinel risk models recommend:</p>
                          <ul className="list-disc pl-5 space-y-1.5 text-slate-400 text-[11px]">
                            <li>Extensive multi-issuer syndication and sector diversification (using highly liquid private credit ETF wrappers).</li>
                            <li>Checking real-time secondary market volumes on FINRA's Market Data Center before execution.</li>
                            <li>Purchasing sovereign high-grade structures to isolate sovereign default risk profiles.</li>
                            <li>Consulting with your legal fiduciaries to secure matching credit line guarantees.</li>
                          </ul>
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* TAB 3: BROKERAGE COMMISSIONS & ROLES */}
        {activeTab === 'brokerage' && (
          <motion.div
            key="brokerage"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Input Controls */}
            <div className="lg:col-span-5 bg-slate-950/30 border border-slate-800 rounded-2xl p-6 space-y-5">
              <div>
                <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Calculator size={16} className="text-indigo-400" />
                  Brokerage Transaction Calculator
                </h3>
                <p className="text-xs text-slate-400 mt-1">Calculate trade executions to analyze the impact of principal markups vs agency commissions on your net return.</p>
              </div>

              <div className="space-y-4">
                {/* Buy/Sell toggle */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Trade Action</label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    <button
                      onClick={() => setTradeAction('BUY')}
                      className={`py-1.5 text-xs font-bold uppercase rounded-lg transition-all ${
                        tradeAction === 'BUY' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                      }`}
                    >
                      Buy Bond
                    </button>
                    <button
                      onClick={() => setTradeAction('SELL')}
                      className={`py-1.5 text-xs font-bold uppercase rounded-lg transition-all ${
                        tradeAction === 'SELL' ? 'bg-rose-600 text-white' : 'text-slate-400'
                      }`}
                    >
                      Sell Bond
                    </button>
                  </div>
                </div>

                {/* Face Value */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Trade Size Face Value ($)</label>
                  <input
                    type="number"
                    value={tradeSize}
                    onChange={(e) => setTradeSize(Math.max(1000, Number(e.target.value)))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 text-xs focus:outline-none"
                    placeholder="e.g. 10000"
                  />
                </div>

                {/* Role Toggle */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Broker Capacity Role</label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    <button
                      onClick={() => setBrokerCapacity('PRINCIPAL')}
                      className={`py-1.5 text-xs font-bold uppercase rounded-lg transition-all ${
                        brokerCapacity === 'PRINCIPAL' ? 'bg-emerald-600/20 border border-emerald-500/30 text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      Principal Capacity
                    </button>
                    <button
                      onClick={() => setBrokerCapacity('AGENT')}
                      className={`py-1.5 text-xs font-bold uppercase rounded-lg transition-all ${
                        brokerCapacity === 'AGENT' ? 'bg-sky-600/20 border border-sky-500/30 text-sky-400' : 'text-slate-400'
                      }`}
                    >
                      Agent Capacity
                    </button>
                  </div>
                </div>

                {/* Secondary capacity parameters */}
                {brokerCapacity === 'PRINCIPAL' ? (
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Markup / Markdown Spread</label>
                      <span className="text-xs font-mono font-bold text-emerald-400">{markupPercent}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.25"
                      max="3.0"
                      step="0.05"
                      value={markupPercent}
                      onChange={(e) => setMarkupPercent(Number(e.target.value))}
                      className="w-full accent-emerald-500 h-1.5 bg-slate-800 rounded-lg"
                    />
                    <span className="text-[9px] text-slate-500 font-mono block">The broker increases (buy) or decreases (sell) the security's par value pricing as compensation.</span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Flat Agent Commission Fee</label>
                      <span className="text-xs font-mono font-bold text-sky-400">${commissionAmount}</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="150"
                      step="5"
                      value={commissionAmount}
                      onChange={(e) => setCommissionAmount(Number(e.target.value))}
                      className="w-full accent-sky-500 h-1.5 bg-slate-800 rounded-lg"
                    />
                    <span className="text-[9px] text-slate-500 font-mono block">Commission flat fee charged to match trades on client's behalf. Appears on trade confirmation slips.</span>
                  </div>
                )}
              </div>
            </div>

            {/* Calculations and detailed breakdown */}
            <div className="lg:col-span-7 bg-slate-950/20 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div>
                <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-300">Transaction Confirmation</h3>
                <p className="text-xs text-slate-400 mt-1">Review the settlement ledger breakdown for your projected order.</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-2.5">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Itemized Description</span>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Value (USD)</span>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300">Bond Class Unit Price (per $1,000 Par)</span>
                  <span className="font-mono text-white">${calculatedBondPrice.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300">Base Net Settlement Value</span>
                  <span className="font-mono text-white">${brokerCalculation.rawPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>

                {brokerCapacity === 'PRINCIPAL' ? (
                  <div className="flex justify-between items-center text-xs text-emerald-400 font-mono bg-emerald-500/5 p-2 rounded">
                    <span>Principal Markup / Markdown Adjustment ({markupPercent}%)</span>
                    <span>{tradeAction === 'BUY' ? '+' : '-'}${brokerCalculation.markup.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                ) : (
                  <div className="flex justify-between items-center text-xs text-sky-400 font-mono bg-sky-500/5 p-2 rounded">
                    <span>Agency Flat Commission Fee</span>
                    <span>{tradeAction === 'BUY' ? '+' : '-'}${brokerCalculation.commission.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between items-center font-bold text-xs border-t border-slate-800/80 pt-3">
                  <span className="text-white uppercase font-mono">Total Net Client Payment Amount</span>
                  <span className="font-mono text-white text-sm">
                    ${brokerCalculation.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Informational descriptions of the roles based on the text */}
              <div className="space-y-4 pt-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Understanding Broker Roles & Spreads</span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
                  <div className="p-4 bg-slate-900/50 border border-slate-850 rounded-xl space-y-1.5">
                    <p className="font-bold text-emerald-400 uppercase font-mono text-[10px] tracking-wider flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Principal Capacity Execution
                    </p>
                    <p className="text-[11px] text-slate-300">
                      The brokerage firm sells you a bond it <strong>already owns in inventory</strong>. To make a profit, the firm markups the price you pay (when buying) or markdowns the price they pay you (when selling).
                    </p>
                  </div>

                  <div className="p-4 bg-slate-900/50 border border-slate-850 rounded-xl space-y-1.5">
                    <p className="font-bold text-sky-400 uppercase font-mono text-[10px] tracking-wider flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                      Agency Capacity Execution
                    </p>
                    <p className="text-[11px] text-slate-300">
                      The brokerage firm acts simply on your behalf as an <strong>agent to match trade flows</strong> in the secondary market. No markups are embedded. You are charged a transparent, flat commission fee shown on the confirm.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 4: BONDS AND TAXES SHIELD */}
        {activeTab === 'taxes' && (
          <motion.div
            key="taxes"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Input controls */}
            <div className="lg:col-span-5 bg-slate-950/30 border border-slate-880 rounded-2xl p-6 space-y-5">
              <div>
                <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Receipt size={16} className="text-indigo-400" />
                  Bonds & Taxation Calculator
                </h3>
                <p className="text-xs text-slate-400 mt-1">Calculate federal and state tax drag based on bond issuer structures and tax bracket exposures.</p>
              </div>

              <div className="space-y-4 text-xs">
                {/* Bond Tax Type */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Bond Issuer Tax Category</label>
                  <select
                    value={bondTaxType}
                    onChange={(e) => setBondTaxType(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none"
                  >
                    <option value="TAXABLE">Fully Taxable Corporate Debt (All states & federal)</option>
                    <option value="FED_EXEMPT">U.S. Treasury Bond (Exempt from state & local taxes)</option>
                    <option value="FULLY_EXEMPT">Municipal Bonds / In-State Debt (Exempt from state & federal)</option>
                  </select>
                </div>

                {/* Marginal Bracket */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Federal Marginal Tax Bracket</label>
                    <span className="font-mono font-bold text-white">{marginalTaxRate}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="37"
                    step="1"
                    value={marginalTaxRate}
                    onChange={(e) => setMarginalTaxRate(Number(e.target.value))}
                    className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg"
                  />
                  <div className="flex justify-between text-[8px] font-mono text-slate-500">
                    <span>10% Bracket</span>
                    <span>24% Avg Bracket</span>
                    <span>37% High Bracket</span>
                  </div>
                </div>

                {/* State Tax */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">State / Local Income Tax Rate</label>
                    <span className="font-mono font-bold text-white">{taxStateRate}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="12"
                    step="0.5"
                    value={taxStateRate}
                    onChange={(e) => setTaxStateRate(Number(e.target.value))}
                    className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg"
                  />
                  <span className="text-[9px] text-slate-500 font-mono block">Applies to corporates or municipal bonds issued in other states.</span>
                </div>
              </div>
            </div>

            {/* Calculations Display */}
            <div className="lg:col-span-7 bg-slate-950/20 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div>
                <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-300">Annual Tax Liability ledger</h3>
                <p className="text-xs text-slate-400 mt-1">Calculated impact on a hypothetical ${tradeSize.toLocaleString()} face value bond holdings.</p>
              </div>

              <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-850 space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">Annual Coupon Rate:</span>
                  <span className="font-mono text-white font-bold">{bondCoupon.toFixed(2)}%</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">Gross Annual Pre-Tax Cash Flow:</span>
                  <span className="font-mono text-white font-bold">${taxCalculation.grossIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>

                <div className="flex justify-between items-center border-t border-slate-800 pt-2.5">
                  <span className="text-slate-400 font-medium">Federal Tax Bracket Drag:</span>
                  <span className="font-mono text-rose-400 font-bold">-${taxCalculation.federalTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">State / Local Tax Drag:</span>
                  <span className="font-mono text-rose-400 font-bold">-${taxCalculation.stateTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>

                <div className="flex justify-between items-center border-t border-slate-850/80 pt-2.5 text-emerald-400">
                  <span className="font-bold">Net After-Tax Income:</span>
                  <span className="font-mono font-black text-sm">${taxCalculation.netIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>

                <div className="flex justify-between items-center border-t border-slate-850 pt-2.5 text-[11px] font-mono text-slate-300">
                  <span>Net Yield After Tax:</span>
                  <span>{taxCalculation.netYield.toFixed(2)}%</span>
                </div>

                <div className="flex justify-between items-center text-[11px] font-mono text-slate-300">
                  <span>Tax-Equivalent Yield (TEY):</span>
                  <span>{taxCalculation.taxEquivYield.toFixed(2)}%</span>
                </div>
              </div>

              {/* Publication references block */}
              <div className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl space-y-2">
                <div className="flex items-center gap-1.5 text-indigo-400 text-xs">
                  <BookOpen size={14} />
                  <span className="font-bold font-mono uppercase tracking-wider">Internal Revenue Service Reference</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Tax guidelines for coupon interest or bond fund dividends depend on issuing entities, capital gains, or holding maturities. Refer to <strong>IRS Publication 550 (Investment Income and Expenses)</strong> and the <strong>IRS Net Investment Income Tax (NIIT) FAQs</strong> for verified filing protocols.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 5: TREASURY STRIPS TERMINAL */}
        {activeTab === 'strips' && (
          <motion.div
            key="strips"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* STRIPS Config Block */}
            <div className="lg:col-span-5 bg-slate-950/30 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div>
                <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Layers size={16} className="text-indigo-400" />
                  Commercial Book-Entry System (CBES)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Separate Trading of Registered Interest and Principal of Securities. 
                  Under <strong>31 CFR 356.31</strong>, eligible fixed-principal notes and bonds may be stripped into single zero-coupon pieces.
                </p>
              </div>

              <div className="space-y-4 text-xs">
                {/* Par Value */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Treasury Bond Par Value</label>
                    <span className="font-mono font-bold text-white">${stripParValue.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max="10000"
                    step="100"
                    value={stripParValue}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setStripParValue(val);
                      if (isStripped) setIsStripped(false); // Reset if changed
                    }}
                    className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg"
                  />
                  <div className="flex justify-between text-[8px] font-mono text-slate-500">
                    <span>Min $100</span>
                    <span>Multiples of $100 mandatory</span>
                    <span>Max $10,000</span>
                  </div>
                </div>

                {/* Maturity Years */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Remaining Maturity (Years)</label>
                    <span className="font-mono font-bold text-white">{stripMaturityYears} Years</span>
                  </div>
                  <select
                    value={stripMaturityYears}
                    onChange={(e) => {
                      setStripMaturityYears(Number(e.target.value));
                      if (isStripped) setIsStripped(false);
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none"
                  >
                    <option value="5">5-Year Treasury Note (10 Semiannual Coupons)</option>
                    <option value="10">10-Year Treasury Note (20 Semiannual Coupons)</option>
                    <option value="20">20-Year Treasury Bond (40 Semiannual Coupons)</option>
                    <option value="30">30-Year Treasury Bond (60 Semiannual Coupons)</option>
                  </select>
                </div>

                {/* Coupon Rate */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Coupon Rate (%)</label>
                    <span className="font-mono font-bold text-white">{stripCouponRate.toFixed(2)}%</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="8"
                    step="0.1"
                    value={stripCouponRate}
                    onChange={(e) => {
                      setStripCouponRate(Number(e.target.value));
                      if (isStripped) setIsStripped(false);
                    }}
                    className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg"
                  />
                </div>

                {/* Primary CBES Operations */}
                <div className="pt-4 border-t border-slate-850 space-y-3">
                  {!isStripped ? (
                    <button
                      onClick={handleStripBond}
                      className="w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2"
                    >
                      <Layers size={14} />
                      STRIP Treasury Bond
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <button
                        onClick={handleReassembleBond}
                        className="w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
                      >
                        <RefreshCw size={14} className="animate-spin-slow" />
                        Reassemble STRIPS
                      </button>
                      <button
                        onClick={() => {
                          // Replenish all owned pieces
                          setStripsList(prev => prev.map(s => ({ ...s, isOwned: true })));
                          setStripsActionMessage("Replenished all missing STRIPS components in your Commercial Book-Entry ledger.");
                        }}
                        className="w-full py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase border border-slate-700 text-slate-400 hover:text-slate-200 transition-all"
                      >
                        Buy Back / Replenish All Pieces
                      </button>
                    </div>
                  )}
                </div>

                {/* Operations Logger output */}
                {stripsActionMessage && (
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 text-[11px] leading-relaxed">
                    <span className="font-bold text-indigo-400 font-mono block mb-1">CBES Operations Log:</span>
                    <p className="text-slate-300">{stripsActionMessage}</p>
                  </div>
                )}
              </div>
            </div>

            {/* STRIPS Ledger and Phantom Income */}
            <div className="lg:col-span-7 space-y-6">
              {/* Ledger Container */}
              <div className="bg-slate-950/20 border border-slate-800 rounded-2xl p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-300">
                      STRIPS Portfolio Ledger
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {!isStripped 
                        ? "Treasury is currently unified. Strip the security to see individual zero-coupon tranches."
                        : `Commercial book-entry ledger showing separated principal and coupon pieces.`}
                    </p>
                  </div>
                  {isStripped && (
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                      stripsList.every(s => s.isOwned)
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    }`}>
                      {stripsList.filter(s => s.isOwned).length} / {stripsList.length} Pieces Held
                    </span>
                  )}
                </div>

                {!isStripped ? (
                  <div className="h-64 border border-dashed border-slate-800 rounded-xl flex flex-col justify-center items-center text-center p-6 bg-slate-950/40">
                    <Layers className="text-slate-600 mb-2.5" size={32} />
                    <p className="text-xs text-slate-400 max-w-sm">
                      When a Treasury is stripped, the principal payment and each interest payment become <strong>separate zero-coupon securities</strong> with unique CUSIPs.
                    </p>
                    <span className="text-[10px] font-mono text-indigo-400 mt-2">
                      e.g., a 10-year bond strips into 1 principal piece + 20 interest payments (21 separate pieces)
                    </span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* List summary */}
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div className="p-3 bg-slate-950 rounded-xl border border-slate-850">
                        <span className="text-[10px] text-slate-500 font-mono block uppercase">Stripped Principal (Book Value)</span>
                        <span className="font-mono text-white font-bold text-sm">
                          ${(stripsList.find(s => s.type === 'PRINCIPAL')?.value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </span>
                        <p className="text-[9px] text-slate-400 mt-1">Recorded at book value (par minus unamortized discount).</p>
                      </div>
                      <div className="p-3 bg-slate-950 rounded-xl border border-slate-850">
                        <span className="text-[10px] text-slate-500 font-mono block uppercase">Coupons (TINT Components)</span>
                        <span className="font-mono text-white font-bold text-sm">
                          {stripsList.filter(s => s.type === 'COUPON').length} Pieces @ ${( (stripCouponRate / 100 * stripParValue) / 2 ).toFixed(2)} each
                        </span>
                        <p className="text-[9px] text-slate-400 mt-1">Represents individual semiannual interest claims.</p>
                      </div>
                    </div>

                    {/* Scrollable list of CUSIPs */}
                    <div className="border border-slate-850 rounded-xl overflow-hidden bg-slate-950/60 max-h-60 overflow-y-auto">
                      <table className="w-full text-left border-collapse text-[11px]">
                        <thead>
                          <tr className="border-b border-slate-850 bg-slate-900 font-mono text-[9px] uppercase tracking-wider text-slate-400">
                            <th className="px-3 py-2">CUSIP</th>
                            <th className="px-3 py-2">Component Type</th>
                            <th className="px-3 py-2">Maturity</th>
                            <th className="px-3 py-2">Fair Value</th>
                            <th className="px-3 py-2 text-right">Hold / Sell</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900 font-mono">
                          {stripsList.map((strip) => (
                            <tr key={strip.id} className={`hover:bg-slate-900/30 transition-colors ${!strip.isOwned ? 'opacity-40 bg-rose-950/10' : ''}`}>
                              <td className="px-3 py-1.5 font-bold text-indigo-300">{strip.cusip}</td>
                              <td className="px-3 py-1.5">
                                <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${
                                  strip.type === 'PRINCIPAL' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                }`}>
                                  {strip.type}
                                </span>
                              </td>
                              <td className="px-3 py-1.5 text-slate-300">{strip.maturityMonths / 12} Yrs</td>
                              <td className="px-3 py-1.5 text-white font-bold">${strip.value.toFixed(2)}</td>
                              <td className="px-3 py-1.5 text-right">
                                <button
                                  onClick={() => {
                                    toggleOwnStrip(strip.id);
                                    if (strip.isOwned) {
                                      setStripsActionMessage(`Sold STRIPS component ${strip.cusip} for $${strip.value.toFixed(2)} in the secondary market. You can no longer reassemble the Treasury Bond without buying it back.`);
                                    } else {
                                      setStripsActionMessage(`Purchased STRIPS component ${strip.cusip} back into your Commercial Book-Entry ledger.`);
                                    }
                                  }}
                                  className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all border ${
                                    strip.isOwned
                                      ? "bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20"
                                      : "bg-indigo-600 text-white border-transparent hover:bg-indigo-500"
                                  }`}
                                >
                                  {strip.isOwned ? "Sell Piece" : "Buy Piece"}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

              {/* Form 1099-OID Panel (Phantom Income Education) */}
              <div className="bg-slate-950/30 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-rose-400">
                  <Receipt size={18} />
                  <h4 className="text-sm font-mono font-black uppercase tracking-wider">Phantom Income Tax Exposure (Form 1099-OID)</h4>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Even though zero-coupon STRIPS do not pay regular cash interest, the IRS considers their price appreciation to be interest earned over time. 
                  This is called **Original Issue Discount (OID)**, and you must report it as phantom income and pay taxes on it annually, even though you collect no cash until maturity!
                </p>

                {/* Simulated Form 1099-OID */}
                <div className="bg-amber-950/10 border border-amber-500/20 rounded-xl p-4 space-y-3 font-mono text-xs">
                  <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                    <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">Form 1099-OID Preview</span>
                    <span className="text-[9px] text-slate-500">OMB No. 1545-0117</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-2.5 bg-slate-950 rounded border border-slate-850">
                      <span className="text-[8px] text-slate-500 uppercase block">Box 1: Original Issue Discount</span>
                      <span className="text-white font-bold text-sm">
                        ${isStripped 
                          ? ((stripParValue * (stripCouponRate / 100)) * (marginalTaxRate / 100) * 0.75).toFixed(2)
                          : "0.00"}
                      </span>
                    </div>
                    <div className="p-2.5 bg-slate-950 rounded border border-slate-850">
                      <span className="text-[8px] text-slate-500 uppercase block">Box 2: Other Periodic Interest</span>
                      <span className="text-slate-400 font-bold">$0.00 (Zero Coupon STRIP)</span>
                    </div>
                  </div>
                  <div className="p-2 bg-slate-950 rounded border border-slate-850 text-[10px] text-slate-400">
                    <span className="font-bold text-slate-300">IRS Instruction Notice:</span>
                    <p className="mt-1">
                      The amount shown in Box 1 represents annual accrued interest on zero-coupon Treasury STRIPS. 
                      This amount is taxable at your marginal rate of <strong>{marginalTaxRate}%</strong>, leading to an estimated phantom tax liability of <strong className="text-rose-400">${isStripped ? (((stripParValue * (stripCouponRate / 100)) * (marginalTaxRate / 100) * 0.75) * (marginalTaxRate / 100)).toFixed(2) : "0.00"}</strong> for the current tax year.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 6: SOLVERS & GSE SPECTRUMS */}
        {activeTab === 'calculators' && (
          <motion.div
            key="calculators"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Column 1: Solvers & Bps */}
            <div className="lg:col-span-6 space-y-6">
              {/* Basis Points Converter */}
              <div className="bg-slate-950/30 border border-slate-800 rounded-2xl p-6 space-y-5">
                <div>
                  <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <Percent size={16} className="text-indigo-400" />
                    Basis Points (bps) Converter
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    A basis point is 1/100th of 1 percent (0.01%). Used regularly by bond traders and the Federal Reserve.
                  </p>
                </div>

                <div className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Select Basis Points (bps)</label>
                      <span className="font-mono font-bold text-white text-base">{basisPointsInput} bps</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="200"
                      step="1"
                      value={basisPointsInput}
                      onChange={(e) => setBasisPointsInput(Number(e.target.value))}
                      className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3 font-mono text-center">
                    <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-850">
                      <span className="text-[8px] text-slate-500 uppercase block">Percentage</span>
                      <span className="text-indigo-300 font-bold text-sm">{(basisPointsInput / 100).toFixed(2)}%</span>
                    </div>
                    <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-850">
                      <span className="text-[8px] text-slate-500 uppercase block">Decimal</span>
                      <span className="text-indigo-300 font-bold text-sm">{(basisPointsInput / 10000).toFixed(4)}</span>
                    </div>
                    <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-850">
                      <span className="text-[8px] text-slate-500 uppercase block">Trade Impact</span>
                      <span className="text-emerald-400 font-bold text-sm">${((basisPointsInput / 10000) * tradeSize).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-850 text-[11px] text-slate-400">
                    <span className="font-bold text-slate-300">Fed Funds Context:</span>
                    <p className="mt-1">
                      When the Federal Reserve announces a interest rate cut of <strong>{basisPointsInput} bps</strong>, it translates to a <strong>{(basisPointsInput / 100).toFixed(2)}%</strong> decrease in the target borrowing rates across commercial banking systems.
                    </p>
                  </div>
                </div>
              </div>

              {/* Yield-to-Worst (YTW) Solver */}
              <div className="bg-slate-950/30 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div>
                  <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <Calculator size={16} className="text-indigo-400" />
                    Yield to Worst (YTW) Solver
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Calculate and compare Current Yield, Yield to Maturity (YTM), and Yield to Call (YTC) on callable coupon bonds.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-1">Bond Price ($)</label>
                    <input
                      type="number"
                      value={calcBondPrice}
                      onChange={(e) => setCalcBondPrice(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-200 focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-1">Coupon Rate (%)</label>
                    <input
                      type="number"
                      value={calcCouponRate}
                      onChange={(e) => setCalcCouponRate(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-200 focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-1">Years to Maturity</label>
                    <input
                      type="number"
                      value={calcYearsToMaturity}
                      onChange={(e) => setCalcYearsToMaturity(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-200 focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-1">Call Price ($)</label>
                    <input
                      type="number"
                      value={calcCallPrice}
                      onChange={(e) => setCalcCallPrice(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-200 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 space-y-2 text-xs font-mono">
                  <div className="flex justify-between items-center text-slate-400">
                    <span>Current Yield:</span>
                    <span className="text-white font-bold">{solversCalculation.currentYield.toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-400">
                    <span>Approx. Yield to Maturity (YTM):</span>
                    <span className="text-white font-bold">{solversCalculation.approxYTM.toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-400">
                    <span>Approx. Yield to Call (YTC):</span>
                    <span className="text-white font-bold">{solversCalculation.approxYTC.toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-slate-800 pt-2 text-rose-400 font-bold text-sm">
                    <span className="flex items-center gap-1">
                      <AlertCircle size={14} />
                      Yield to Worst (YTW):
                    </span>
                    <span>{solversCalculation.approxYTW.toFixed(2)}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2: Agency Spectrum & CMOs */}
            <div className="lg:col-span-6 space-y-6">
              {/* Agency vs GSE Spectrum */}
              <div className="bg-slate-950/30 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div>
                  <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <Shield size={16} className="text-indigo-400" />
                    Agency Securities Safety Spectrum
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Ginnie Mae is a government agency backed by the full faith and credit of the U.S. Government. Fannie Mae & Freddie Mac are Government-Sponsored Enterprises (GSEs) and carry no such explicit guarantee.
                  </p>
                </div>

                {/* Switchable spectrum content */}
                <div className="flex gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-850">
                  {['GINNIE', 'FANNIE', 'FREDDIE'].map((agency) => (
                    <button
                      key={agency}
                      onClick={() => setSelectedAgency(agency as any)}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all ${
                        selectedAgency === agency
                          ? 'bg-indigo-600 text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {agency === 'GINNIE' ? 'Ginnie Mae' : agency === 'FANNIE' ? 'Fannie Mae' : 'Freddie Mac'}
                    </button>
                  ))}
                </div>

                {/* Display Agency Details */}
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-850 space-y-2.5 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono uppercase text-slate-500">Government Classification</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      selectedAgency === 'GINNIE' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-yellow-500/10 text-yellow-400'
                    }`}>
                      {selectedAgency === 'GINNIE' ? 'Federal Government Agency' : 'Government-Sponsored Enterprise (GSE)'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono uppercase text-slate-500">Explicit Full Faith Backing</span>
                    <span className="font-mono text-white font-bold">
                      {selectedAgency === 'GINNIE' ? 'YES (100% Backed)' : 'NO (Chartered but Private)'}
                    </span>
                  </div>
                  <p className="text-slate-300 text-[11px] leading-relaxed pt-1 border-t border-slate-900">
                    {selectedAgency === 'GINNIE' 
                      ? "Ginnie Mae (Government National Mortgage Association) bonds are completely default-free, carrying the same full faith credit of the U.S. government as direct Treasury instruments."
                      : selectedAgency === 'FANNIE'
                      ? "Fannie Mae (Federal National Mortgage Association) is chartered by Congress to increase liquidity but is privately operated. These securities pay slightly higher yields to offset the lack of federal full faith backing."
                      : "Freddie Mac (Federal Home Loan Mortgage Corporation) pool-backed securities carry the same GSE structure, offering premium yield rates but with a slightly distinct secondary market profile."}
                  </p>
                </div>
              </div>

              {/* CMO Tranche Waterfall Simulation */}
              <div className="bg-slate-950/30 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div>
                  <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <Activity size={16} className="text-indigo-400" />
                    Collateralized Mortgage Obligation (CMO) Waterfall
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Mortgage securities are structured into multiple tranches to distribute prepayment risk and amortization schedules.
                  </p>
                </div>

                {/* CPR speed controller */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Constant Prepayment Rate (CPR)</label>
                    <span className="font-mono font-bold text-white">{cmoPrepaymentRate}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="30"
                    step="5"
                    value={cmoPrepaymentRate}
                    onChange={(e) => setCmoPrepaymentRate(Number(e.target.value))}
                    className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg"
                  />
                  <div className="flex justify-between text-[8px] font-mono text-slate-500">
                    <span>0% (No Prepayments)</span>
                    <span>15% (Average)</span>
                    <span>30% (High contraction risk)</span>
                  </div>
                </div>

                {/* Waterfall Visual tranches */}
                <div className="space-y-2 text-xs">
                  {/* Tranche A */}
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex justify-between items-center">
                    <div>
                      <span className="font-mono font-bold text-indigo-400 block">Class A Tranche (Fast Pay)</span>
                      <p className="text-[10px] text-slate-400">First in line to receive all principal and prepayment payoffs.</p>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-emerald-400 font-bold block">
                        Average Life: {Math.max(1, 4 - (cmoPrepaymentRate / 10)).toFixed(1)} Yrs
                      </span>
                      <span className="text-[9px] text-slate-500">Contraction Risk: HIGH</span>
                    </div>
                  </div>

                  {/* Tranche B */}
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex justify-between items-center">
                    <div>
                      <span className="font-mono font-bold text-indigo-400 block">Class B Tranche (Mid Pay)</span>
                      <p className="text-[10px] text-slate-400">Locked from principal repayments until Class A is fully retired.</p>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-white font-bold block">
                        Average Life: {Math.max(3, 10 - (cmoPrepaymentRate / 6)).toFixed(1)} Yrs
                      </span>
                      <span className="text-[9px] text-slate-500">Contraction Risk: MODERATE</span>
                    </div>
                  </div>

                  {/* Tranche C */}
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex justify-between items-center">
                    <div>
                      <span className="font-mono font-bold text-indigo-400 block">Class C Tranche (Z-Tranche / Slow Pay)</span>
                      <p className="text-[10px] text-slate-400">Accrues interest but receives zero cash flow until Class A & B retire.</p>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-rose-400 font-bold block">
                        Average Life: {Math.max(12, 25 - (cmoPrepaymentRate / 3)).toFixed(1)} Yrs
                      </span>
                      <span className="text-[9px] text-slate-500">Extension Risk: HIGH</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
