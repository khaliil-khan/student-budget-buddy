# Student Budget Buddy
### PAF-IAST Haripur Edition — Campus Deals & Smart Budgeting Platform
**Built for DevFest Pakistan '26 Buildathon**

A localized lifestyle discount and allowance-tracking platform built for university students around **PAF-IAST (Mang), Haripur City, and Khanpur Dam**. Everything runs standalone out of the box with a Node.js + Express backend and local JSON datasets ; no external API keys required.

---

## Screenshots

### 01 · Coupons & Deals Explorer
Browse 50 curated student deals across 20 local spots, filter by Haripur zone, category, deal type (`1+1 BOGO`, `% OFF`, `Free Item`), and membership tier.

![Coupons Home Screen](docs/screenshots/coupons-home.jpg)

### 02 · Local Concierge Assistant
Rule-based conversational deal finder that matches your query, Haripur zone, spending cap, and membership tier to the best local coupon stubs.

![Local Concierge Assistant](docs/screenshots/concierge-assistant.jpg)

### 03 · Allowance Passbook (Ledger)
Track monthly pocket-money allowance, remaining cap, total savings, claims used, and breakdowns by category and Haripur zone.

![Allowance Ledger Dashboard](docs/screenshots/allowance-ledger.jpg)

---

## 📌 Executive Summary: What We Are Building & Why

### 1. What is Student Budget Buddy?
**Student Budget Buddy** is a hyper-localized lifestyle discount and budget optimization platform designed specifically for university students and young adults across Pakistan's major educational hubs (**Lahore, Karachi, Islamabad, and Rawalpindi**).

It combines:
1. **Curated Lifestyle Deals**: Hand-picked BOGO (Buy 1 Get 1 Free), flat percentage discounts (15%–30%), and free perks across 5 essential student categories: **Restaurants, Cafes & Chai, Salons & Grooming, Retail & Apparel, and Gym & Fitness**.
2. **Student Allowance & Budget Health Tracker**: Visual burn rate monitor that compares monthly pocket money against lifestyle spending, displaying cumulative PKR saved and average discount percentages.
3. **Interactive Instant Redemption Engine**: In-app counter verification with dynamic voucher codes, QR generation, bill input, and automated discount calculation.
4. **Local "Budget Buddy" Concierge**: A rule-based conversational deal finder that matches student zone, intent, membership tier, and PKR budget to recommend the highest-value discounts — running completely locally with no external API keys.
5. **Student Tier System**: A 3-tier membership structure (`Classic`, `Gold`, `Platinum`) that rewards active students with premium unlocks.
6. **Partner Merchant Hub**: Directory of 20 top Pakistani brands with location maps and active deal counts.

---

### 2. Why Are We Building It? (The Problem & Impact)

* **The Student Financial Squeeze**: University students in Pakistan face high inflation, surging dining costs, and expensive study spaces, all while living on fixed monthly allowances (typically PKR 15,000 to 35,000).
* **Flawed Existing Solutions**: Established coupon apps (like Vouch365 or The Entertainer) charge expensive annual corporate subscription fees (PKR 3,000 to 8,000/year), are aimed at corporate families, and offer zero budgeting or personal finance tools.
* **Our Solution**: A student-first, accessible lifestyle companion that turns every social outing into an active budgeting decision. By providing transparent minimum spends, valid day indicators, and real-time savings feedback, students never overspend their pocket allowance.
* **Merchant Win-Win**: Local Pakistani brands (e.g., Daily Deli, Cheezious, Chaaye Khana, Toni & Guy) gain consistent student footfall during off-peak weekday hours.

---

## 🚀 The Tech Stack: Why These Technologies?

| Layer | Technology | Rationale & Advantage |
| :--- | :--- | :--- |
| **Frontend Framework** | **React 18** | Declarative component architecture, robust reactive state management, seamless modal and filtering interactions. |
| **Build Tool** | **Vite 6** | Instant Cold Start (<300ms), lightning-fast Hot Module Replacement (HMR), optimized production asset bundling. |
| **Styling** | **Tailwind CSS 3** | Utility-first, responsive design, custom Pakistani Emerald & Gold design tokens, glassmorphism, and zero runtime CSS overhead. |
| **Icons & Visuals** | **Lucide React & Canvas Confetti** | Consistent, modern iconography and celebratory redemption animations. |
| **Backend API** | **Node.js & Express** | Lightweight, high-throughput REST API server, handling relational data joins, dynamic vouchers, and analytics. |
| **Data Engine** | **Normalized JSON Database** | Fast in-memory relational cache with atomic file persistence across merchants, offers, customers, and redemptions. |

---

## 🏛 Architecture & Data Schema

The platform relies on a strict relational data model in `/data`:
* **`merchants.json` (20 records)**: Brands across Lahore, Karachi, Islamabad, and Rawalpindi.
* **`offers.json` (50 records)**: Foreign key `merchant_id`, deal type (`bogo`, `percent_off`, `free_item`), value, tier, valid days, and minimum bill in PKR.
* **`customers.json` (40 records)**: Student personas with verified areas, membership tiers, and lifestyle interests.
* **`redemptions.json` (300+ records)**: 90-day historical logs tracking customer ID, merchant ID, offer ID, date/time, bill amount, and saved PKR.

---

## 🛠 REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | System health, record counts, and buildathon metadata |
| `GET` | `/api/merchants` | Filter merchants by `city`, `category`, `area`, `search` |
| `GET` | `/api/offers` | Enriched deals joined with merchant details; filter by `tier`, `type`, `max_min_bill`, `city` |
| `GET` | `/api/customers` | Student personas list |
| `GET` | `/api/customers/:id`| Detailed profile with personal redemption history & savings |
| `GET` | `/api/redemptions` | Live feed of recent redemptions across Pakistan |
| `POST`| `/api/redemptions` | Real-time voucher redemption, bill validation, and PKR savings calculation |
| `GET` | `/api/analytics` | Aggregate platform metrics, top merchants, category and city breakdowns |
| `POST`| `/api/buddy/assistant` | Natural language deal finder matching budget, location, and intent |

---

## 💻 How to Run the Project

### Production Mode (Recommended)
Builds the client assets and serves the full application via the Express server on port 5001:
```bash
npm install
npm run build
node server/index.js
```
Open **`http://localhost:5001`** in your browser.

### Development Mode
Runs both the backend API (port 5001) and the Vite frontend dev server (port 3000) with Hot Module Replacement:
```bash
npm install
npm run dev
```
Open **`http://localhost:3000`** in your browser.
