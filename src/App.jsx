import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import DealsExplore from './components/DealsExplore';
import BudgetDashboard from './components/BudgetDashboard';
import BuddyAssistant from './components/BuddyAssistant';
import MerchantsDirectory from './components/MerchantsDirectory';
import RedeemModal from './components/RedeemModal';
import DigitalPassModal from './components/DigitalPassModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('deals');
  const [offers, setOffers] = useState([]);
  const [merchants, setMerchants] = useState([]);
  const [students, setStudents] = useState([]);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [recentRedemptions, setRecentRedemptions] = useState([]);
  const [activeRedeemOffer, setActiveRedeemOffer] = useState(null);
  const [showDigitalPass, setShowDigitalPass] = useState(false);
  const [merchantSearch, setMerchantSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [offersRes, merchantsRes, customersRes, analyticsRes, redemptionsRes] = await Promise.all([
        fetch('/api/offers').then((r) => r.json()),
        fetch('/api/merchants').then((r) => r.json()),
        fetch('/api/customers').then((r) => r.json()),
        fetch('/api/analytics').then((r) => r.json()),
        fetch('/api/redemptions?limit=25').then((r) => r.json()),
      ]);

      setOffers(offersRes);
      setMerchants(merchantsRes);
      setStudents(customersRes);
      setAnalytics(analyticsRes);
      setRecentRedemptions(redemptionsRes);

      if (customersRes.length > 0 && !currentStudent) {
        setCurrentStudent(customersRes[0]);
      }
    } catch (err) {
      console.error('Error fetching data from API:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!currentStudent?.id) return;
    fetch(`/api/customers/${currentStudent.id}`)
      .then((res) => res.json())
      .then((data) => setStudentProfile(data))
      .catch((err) => console.error('Error fetching student profile:', err));
  }, [currentStudent]);

  const handleRedemptionSuccess = () => {
    fetchData();
    if (currentStudent?.id) {
      fetch(`/api/customers/${currentStudent.id}`)
        .then((res) => res.json())
        .then((data) => setStudentProfile(data));
    }
  };

  const totalSavedPKR = studentProfile?.stats?.total_saved_pkr || 0;

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink relative">
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab !== 'deals') setMerchantSearch('');
          setActiveTab(tab);
        }}
        students={students}
        currentStudent={currentStudent}
        setCurrentStudent={setCurrentStudent}
        totalSavedPKR={totalSavedPKR}
        onOpenDigitalPass={() => setShowDigitalPass(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-3">
            <span className="font-serif italic text-2xl text-ink animate-pulse">
              Loading coupon book...
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-stone">
              PAF-IAST · Haripur
            </span>
          </div>
        ) : (
          <>
            {activeTab === 'deals' && (
              <DealsExplore
                offers={offers}
                analytics={analytics}
                currentStudent={currentStudent}
                onRedeemOffer={(offer) => setActiveRedeemOffer(offer)}
                initialSearch={merchantSearch}
                onClearInitialSearch={() => setMerchantSearch('')}
              />
            )}

            {activeTab === 'buddy' && (
              <BuddyAssistant
                currentStudent={currentStudent}
                onRedeemOffer={(offer) => setActiveRedeemOffer(offer)}
              />
            )}

            {activeTab === 'budget' && (
              <BudgetDashboard
                analytics={analytics}
                studentProfile={studentProfile}
                recentRedemptions={recentRedemptions}
              />
            )}

            {activeTab === 'merchants' && (
              <MerchantsDirectory
                merchants={merchants}
                onSelectMerchant={(merchant) => {
                  setMerchantSearch(merchant.name);
                  setActiveTab('deals');
                }}
              />
            )}
          </>
        )}
      </main>

      {activeRedeemOffer && currentStudent && (
        <RedeemModal
          offer={activeRedeemOffer}
          currentStudent={currentStudent}
          onClose={() => setActiveRedeemOffer(null)}
          onRedemptionSuccess={handleRedemptionSuccess}
        />
      )}

      {showDigitalPass && currentStudent && (
        <DigitalPassModal
          currentStudent={currentStudent}
          students={students}
          onSelectStudent={(s) => setCurrentStudent(s)}
          onClose={() => setShowDigitalPass(false)}
        />
      )}

      <footer className="border-t border-ink/20 mt-14 bg-paper-deep/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-baseline gap-2.5">
            <span className="font-serif italic font-bold text-lg text-ink">
              budget buddy<span className="text-terracotta not-italic">.</span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone">
              PAF-IAST Haripur · DevFest '26
            </span>
          </div>

          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>Khanpur Dam</span>
            <span className="text-rule">/</span>
            <span>Mang Campus</span>
            <span className="text-rule">/</span>
            <span>GT Road</span>
            <span className="text-rule">/</span>
            <span>Circular Rd</span>
            <span className="text-rule">/</span>
            <span>KTS</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
