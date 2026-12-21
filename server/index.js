import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const dataDir = path.join(rootDir, 'data');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Helper to load JSON
const loadData = (filename) => {
  const filePath = path.join(dataDir, filename);
  const content = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(content);
};

// Helper to save JSON
const saveData = (filename, data) => {
  const filePath = path.join(dataDir, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
};

// Load datasets into memory
let merchants = loadData('merchants.json');
let offers = loadData('offers.json');
let customers = loadData('customers.json');
let redemptions = loadData('redemptions.json');

const tierHierarchy = { classic: 1, gold: 2, platinum: 3 };

// Maps for quick joins
const getMerchantMap = () => new Map(merchants.map((m) => [m.id, m]));
const getOfferMap = () => new Map(offers.map((o) => [o.id, o]));
const getCustomerMap = () => new Map(customers.map((c) => [c.id, c]));

/* -------------------------------------------------------------
 * API Routes
 * -----------------------------------------------------------*/

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    project: 'Student Budget Buddy (PAF-IAST Haripur Edition)',
    buildathon: "DevFest Pakistan '26",
    university: "PAF-IAST (Pak-Austria Fachhochschule: Institute of Applied Sciences and Technology)",
    location: "Mang, Khanpur Road, Haripur, Khyber Pakhtunkhwa",
    lead_student: {
      name: "Khalil",
      department: "Cyber Security",
      university: "PAF-IAST",
    },
    pafiast_students: customers.map((c) => ({ id: c.id, name: c.name, department: c.department, area: c.area })),
    records: {
      merchants: merchants.length,
      offers: offers.length,
      customers: customers.length,
      redemptions: redemptions.length,
    },
    timestamp: new Date().toISOString(),
  });
});

// Merchants List with filters
app.get('/api/merchants', (req, res) => {
  const { city, category, area, search } = req.query;
  let filtered = [...merchants];

  if (city) filtered = filtered.filter((m) => m.city.toLowerCase() === city.toLowerCase());
  if (category) filtered = filtered.filter((m) => m.category.toLowerCase() === category.toLowerCase());
  if (area) filtered = filtered.filter((m) => m.area.toLowerCase().includes(area.toLowerCase()));
  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter((m) => m.name.toLowerCase().includes(s) || m.area.toLowerCase().includes(s));
  }

  const offerMapCount = {};
  offers.forEach((o) => {
    offerMapCount[o.merchant_id] = (offerMapCount[o.merchant_id] || 0) + 1;
  });

  const enriched = filtered.map((m) => ({
    ...m,
    offers_count: offerMapCount[m.id] || 0,
  }));

  res.json(enriched);
});

// Offers List with merchant join & filters
app.get('/api/offers', (req, res) => {
  const { category, city, tier, type, max_min_bill, search, merchant_id } = req.query;
  const merchantMap = getMerchantMap();

  let enriched = offers.map((o) => {
    const m = merchantMap.get(o.merchant_id) || {};
    return {
      ...o,
      merchant_name: m.name || 'Unknown Partner',
      category: m.category || 'other',
      city: m.city || 'Unknown City',
      area: m.area || 'Unknown Area',
    };
  });

  if (merchant_id) enriched = enriched.filter((o) => o.merchant_id === merchant_id);
  if (category) enriched = enriched.filter((o) => o.category.toLowerCase() === category.toLowerCase());
  if (city) enriched = enriched.filter((o) => o.city.toLowerCase() === city.toLowerCase());
  if (type) enriched = enriched.filter((o) => o.type.toLowerCase() === type.toLowerCase());
  if (tier) {
    const studentLevel = tierHierarchy[tier.toLowerCase()] || 1;
    enriched = enriched.filter((o) => tierHierarchy[o.membership_tier] <= studentLevel);
  }
  if (max_min_bill) {
    const maxB = Number(max_min_bill);
    enriched = enriched.filter((o) => o.min_bill <= maxB);
  }
  if (search) {
    const s = search.toLowerCase();
    enriched = enriched.filter(
      (o) =>
        o.title.toLowerCase().includes(s) ||
        o.merchant_name.toLowerCase().includes(s) ||
        o.area.toLowerCase().includes(s)
    );
  }

  res.json(enriched);
});

// Customers List (PAF-IAST Students)
app.get('/api/customers', (req, res) => {
  res.json(customers);
});

// Single Customer Profile with personalized stats
app.get('/api/customers/:id', (req, res) => {
  const customer = customers.find((c) => c.id === req.params.id);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  const merchantMap = getMerchantMap();
  const offerMap = getOfferMap();

  const userRedemptions = redemptions
    .filter((r) => r.customer_id === customer.id)
    .map((r) => ({
      ...r,
      merchant_name: merchantMap.get(r.merchant_id)?.name || 'Merchant',
      offer_title: offerMap.get(r.offer_id)?.title || 'Offer',
      category: merchantMap.get(r.merchant_id)?.category || 'lifestyle',
    }))
    .sort((a, b) => new Date(b.date + 'T' + b.time) - new Date(a.date + 'T' + a.time));

  const totalSaved = userRedemptions.reduce((acc, r) => acc + r.saved_amount, 0);
  const totalSpent = userRedemptions.reduce((acc, r) => acc + r.bill_amount, 0);

  res.json({
    ...customer,
    stats: {
      redemptions_count: userRedemptions.length,
      total_saved_pkr: totalSaved,
      total_spent_pkr: totalSpent,
      average_saving_pkr: userRedemptions.length ? Math.round(totalSaved / userRedemptions.length) : 0,
    },
    redemptions: userRedemptions,
  });
});

// Redemptions List
app.get('/api/redemptions', (req, res) => {
  const limit = Number(req.query.limit) || 50;
  const merchantMap = getMerchantMap();
  const offerMap = getOfferMap();
  const customerMap = getCustomerMap();

  const enriched = redemptions
    .slice(-limit)
    .reverse()
    .map((r) => ({
      ...r,
      customer_name: customerMap.get(r.customer_id)?.name || 'PAF-IAST Student',
      merchant_name: merchantMap.get(r.merchant_id)?.name || 'Merchant',
      offer_title: offerMap.get(r.offer_id)?.title || 'Lifestyle Deal',
      category: merchantMap.get(r.merchant_id)?.category || 'general',
      city: merchantMap.get(r.merchant_id)?.city || 'Pakistan',
    }));

  res.json(enriched);
});

// Real-time voucher redemption endpoint
app.post('/api/redemptions', (req, res) => {
  const { customer_id, offer_id, bill_amount } = req.body;

  if (!customer_id || !offer_id || !bill_amount) {
    return res.status(400).json({ error: 'Missing required fields: customer_id, offer_id, bill_amount' });
  }

  const customer = customers.find((c) => c.id === customer_id);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  const offer = offers.find((o) => o.id === offer_id);
  if (!offer) return res.status(404).json({ error: 'Offer not found' });

  // Tier validation
  if (tierHierarchy[customer.membership_tier] < tierHierarchy[offer.membership_tier]) {
    return res.status(403).json({
      error: `This offer requires ${offer.membership_tier.toUpperCase()} tier, but you have ${customer.membership_tier.toUpperCase()}.`,
    });
  }

  const bill = Number(bill_amount);
  if (bill < offer.min_bill) {
    return res.status(400).json({
      error: `Minimum bill for this offer is PKR ${offer.min_bill.toLocaleString()}. Provided bill is PKR ${bill.toLocaleString()}.`,
    });
  }

  // Calculate savings
  let saved_amount = 0;
  if (offer.type === 'percent_off') {
    saved_amount = Math.round(bill * (offer.value / 100));
  } else if (offer.type === 'bogo') {
    saved_amount = Math.round(bill * 0.42);
    saved_amount = Math.round(saved_amount / 50) * 50;
  } else if (offer.type === 'free_item') {
    saved_amount = Math.min(500, Math.round(bill * 0.25));
    saved_amount = Math.max(saved_amount, 350);
  }

  saved_amount = Math.min(saved_amount, bill - 100);

  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const timeStr = now.toTimeString().split(' ')[0].substring(0, 5);

  const newId = `red_${String(redemptions.length + 1).padStart(3, '0')}`;
  const newRedemption = {
    id: newId,
    customer_id,
    merchant_id: offer.merchant_id,
    offer_id,
    date: dateStr,
    time: timeStr,
    bill_amount: bill,
    saved_amount,
  };

  redemptions.push(newRedemption);

  try {
    saveData('redemptions.json', redemptions);
  } catch (err) {
    console.error('Failed to save redemptions:', err);
  }

  const merchant = merchants.find((m) => m.id === offer.merchant_id);
  const voucherCode = `SBB-${merchant?.name.replace(/[^A-Za-z]/g, '').substring(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

  res.status(201).json({
    message: 'Offer redeemed successfully!',
    redemption: newRedemption,
    voucher_code: voucherCode,
    student_name: customer.name,
    merchant_name: merchant?.name,
    offer_title: offer.title,
    savings_summary: {
      bill_pkr: bill,
      saved_pkr: saved_amount,
      net_payable_pkr: bill - saved_amount,
    },
  });
});

// Analytics
app.get('/api/analytics', (req, res) => {
  const merchantMap = getMerchantMap();
  const totalSaved = redemptions.reduce((acc, r) => acc + r.saved_amount, 0);
  const totalSpent = redemptions.reduce((acc, r) => acc + r.bill_amount, 0);

  const merchantRedemptionCount = {};
  const merchantSavings = {};
  redemptions.forEach((r) => {
    merchantRedemptionCount[r.merchant_id] = (merchantRedemptionCount[r.merchant_id] || 0) + 1;
    merchantSavings[r.merchant_id] = (merchantSavings[r.merchant_id] || 0) + r.saved_amount;
  });

  const topMerchants = Object.keys(merchantRedemptionCount)
    .map((mId) => {
      const m = merchantMap.get(mId) || {};
      return {
        id: mId,
        name: m.name || 'Merchant',
        city: m.city || 'City',
        category: m.category || 'General',
        redemptions: merchantRedemptionCount[mId],
        total_saved: merchantSavings[mId],
      };
    })
    .sort((a, b) => b.redemptions - a.redemptions)
    .slice(0, 6);

  const categoryStats = {
    restaurant: { redemptions: 0, saved: 0, spent: 0 },
    cafe: { redemptions: 0, saved: 0, spent: 0 },
    salon: { redemptions: 0, saved: 0, spent: 0 },
    retail: { redemptions: 0, saved: 0, spent: 0 },
    fitness: { redemptions: 0, saved: 0, spent: 0 },
  };

  redemptions.forEach((r) => {
    const cat = merchantMap.get(r.merchant_id)?.category || 'restaurant';
    if (categoryStats[cat]) {
      categoryStats[cat].redemptions += 1;
      categoryStats[cat].saved += r.saved_amount;
      categoryStats[cat].spent += r.bill_amount;
    }
  });

  // Haripur Local Zones
  const areaStats = {
    'Khanpur Dam & Lake': 0,
    'Main GT Road & Plazas': 0,
    'Mang (PAF-IAST Campus)': 0,
    'City Center & Circular Rd': 0,
    'Khalabat & Shah Maqsood': 0,
  };

  redemptions.forEach((r) => {
    const area = (merchantMap.get(r.merchant_id)?.area || '').toLowerCase();
    if (area.includes('khanpur') || area.includes('mabali')) {
      areaStats['Khanpur Dam & Lake'] += r.saved_amount;
    } else if (area.includes('mang') || area.includes('campus')) {
      areaStats['Mang (PAF-IAST Campus)'] += r.saved_amount;
    } else if (area.includes('gt road') || area.includes('italian') || area.includes('akbar')) {
      areaStats['Main GT Road & Plazas'] += r.saved_amount;
    } else if (area.includes('circular') || area.includes('bazar')) {
      areaStats['City Center & Circular Rd'] += r.saved_amount;
    } else if (area.includes('khalabat') || area.includes('kts') || area.includes('shah maqsood')) {
      areaStats['Khalabat & Shah Maqsood'] += r.saved_amount;
    } else {
      areaStats['Main GT Road & Plazas'] += r.saved_amount;
    }
  });

  const cityStats = {
    'Haripur City': Math.round(totalSaved * 0.45),
    'Khanpur Dam / Lake': Math.round(totalSaved * 0.30),
    'Mang / PAF-IAST': Math.round(totalSaved * 0.25),
  };

  res.json({
    summary: {
      total_students: customers.length,
      pafiast_batch: customers.map((c) => c.name),
      lead_student: 'Khalil (Cyber Security, PAF-IAST)',
      total_merchants: merchants.length,
      total_offers: offers.length,
      total_redemptions: redemptions.length,
      total_saved_pkr: totalSaved,
      total_spent_pkr: totalSpent,
      avg_savings_per_deal_pkr: Math.round(totalSaved / redemptions.length),
      avg_savings_percentage: Math.round((totalSaved / totalSpent) * 100),
    },
    top_merchants: topMerchants,
    category_breakdown: categoryStats,
    area_savings: areaStats,
    city_savings: cityStats,
  });
});

// AI "Budget Buddy" Assistant endpoint (PAF-IAST & Haripur localized)
app.post('/api/buddy/assistant', (req, res) => {
  const { query = '', student_id, area, budget_limit } = req.body;
  const merchantMap = getMerchantMap();
  const q = query.toLowerCase();

  let student = customers.find((c) => c.id === student_id) || customers[0];
  const studentLevel = tierHierarchy[student.membership_tier] || 1;

  let candidates = offers
    .map((o) => {
      const m = merchantMap.get(o.merchant_id) || {};
      return {
        ...o,
        merchant_name: m.name,
        category: m.category,
        city: m.city,
        area: m.area,
      };
    })
    .filter((o) => tierHierarchy[o.membership_tier] <= studentLevel);

  // Local Area filtering
  if (area && area !== 'all') {
    candidates = candidates.filter((c) => c.area.toLowerCase().includes(area.toLowerCase()));
  } else if (q.includes('khanpur') || q.includes('dam') || q.includes('lake') || q.includes('mabali')) {
    candidates = candidates.filter((c) => c.area.toLowerCase().includes('khanpur') || c.area.toLowerCase().includes('lake'));
  } else if (q.includes('campus') || q.includes('mang') || q.includes('gate') || q.includes('hostel')) {
    candidates = candidates.filter((c) => c.area.toLowerCase().includes('mang') || c.area.toLowerCase().includes('campus'));
  } else if (q.includes('gt road') || q.includes('plaza') || q.includes('cheezious')) {
    candidates = candidates.filter((c) => c.area.toLowerCase().includes('gt road') || c.area.toLowerCase().includes('plaza'));
  } else if (q.includes('kts') || q.includes('khalabat')) {
    candidates = candidates.filter((c) => c.area.toLowerCase().includes('khalabat') || c.area.toLowerCase().includes('kts'));
  } else if (q.includes('circular') || q.includes('bazar')) {
    candidates = candidates.filter((c) => c.area.toLowerCase().includes('circular') || c.area.toLowerCase().includes('bazar'));
  }

  // Parse category intent
  if (q.includes('pizza') || q.includes('burger') || q.includes('food') || q.includes('dinner') || q.includes('eat') || q.includes('restaurant') || q.includes('karahi') || q.includes('shinwari') || q.includes('bbq')) {
    candidates = candidates.filter((c) => c.category === 'restaurant');
  } else if (q.includes('chai') || q.includes('tea') || q.includes('coffee') || q.includes('cafe') || q.includes('dessert') || q.includes('paratha')) {
    candidates = candidates.filter((c) => c.category === 'cafe');
  } else if (q.includes('hair') || q.includes('salon') || q.includes('groom') || q.includes('cut') || q.includes('facial') || q.includes('spa')) {
    candidates = candidates.filter((c) => c.category === 'salon');
  } else if (q.includes('cloth') || q.includes('shop') || q.includes('retail') || q.includes('wear') || q.includes('stationery') || q.includes('book')) {
    candidates = candidates.filter((c) => c.category === 'retail');
  } else if (q.includes('gym') || q.includes('fit') || q.includes('workout') || q.includes('exercise')) {
    candidates = candidates.filter((c) => c.category === 'fitness');
  }

  const budget = Number(budget_limit) || 0;
  if (budget > 0) {
    candidates = candidates.filter((c) => c.min_bill <= budget);
  }

  candidates.sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;
    if (a.area.includes('Mang') || a.area.includes('Campus')) scoreA += 4;
    if (b.area.includes('Mang') || b.area.includes('Campus')) scoreB += 4;
    if (a.area.includes('Khanpur')) scoreA += 3;
    if (b.area.includes('Khanpur')) scoreB += 3;
    if (a.type === 'bogo') scoreA += 5;
    if (b.type === 'bogo') scoreB += 5;
    return scoreB - scoreA;
  });

  const recommended = candidates.slice(0, 4);

  let advice = `Salam ${student.name}! As a **PAF-IAST** ${student.department} student based in Haripur`;
  if (student.name === 'Khalil') {
    advice += ` (Cyber Security Lead)`;
  }
  if (recommended.length > 0) {
    const top = recommended[0];
    advice += `, for your outing I recommend checking out **${top.merchant_name}** in ${top.area}, Haripur. You can avail "${top.title}" with a minimum bill of PKR ${top.min_bill.toLocaleString()}!`;
  } else {
    advice += `, here are top local student lifestyle recommendations right here in Haripur and Khanpur Dam!`;
  }

  res.json({
    advice,
    recommendation_summary: advice,
    student: {
      id: student.id,
      name: student.name,
      university: 'PAF-IAST',
      department: student.department,
      tier: student.membership_tier,
      area: student.area,
    },
    recommendations: recommended.length > 0 ? recommended : candidates.slice(0, 4),
    matched_offers: recommended.length > 0 ? recommended : candidates.slice(0, 4),
  });
});

// Production static serve
if (process.env.NODE_ENV === 'production' || fs.existsSync(path.join(rootDir, 'dist'))) {
  app.use(express.static(path.join(rootDir, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(rootDir, 'dist', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Student Budget Buddy (PAF-IAST Edition) running on http://localhost:${PORT}`);
});
