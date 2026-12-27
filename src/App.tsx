import { useState } from 'react';
import { AudienceSection } from './components/AudienceSection';
import { ComparisonSection } from './components/ComparisonSection';
import { CtaFooterSection } from './components/CtaFooterSection';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { ImpactSection } from './components/ImpactSection';
import { LiveScreeningWorkbench } from './components/LiveScreeningWorkbench';
import { DocModal, InquiryModal } from './components/Modals';
import { Navbar } from './components/Navbar';
import { PricingSection } from './components/PricingSection';
import { RoiCalculatorSection } from './components/RoiCalculatorSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { FooterDoc, PricingPlan } from './types';

export default function App() {
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [annualBilling, setAnnualBilling] = useState(false);
  const [activeDoc, setActiveDoc] = useState<FooterDoc | null>(null);

  const openTrialModal = () => {
    setSelectedPlan(null);
    setAnnualBilling(false);
    setInquiryOpen(true);
  };

  const handleSelectPlan = (plan: PricingPlan, annual: boolean) => {
    setSelectedPlan(plan);
    setAnnualBilling(annual);
    setInquiryOpen(true);
  };

  const scrollToWorkbench = () => {
    document.getElementById('live-workbench')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-surface-canvas text-navy-900 flex flex-col">
      <Navbar onOpenTrial={openTrialModal} />

      <main className="flex-1">
        <HeroSection onStartScreening={scrollToWorkbench} onOpenTrial={openTrialModal} />
        <HowItWorksSection />
        <LiveScreeningWorkbench />
        <ImpactSection />
        <RoiCalculatorSection />
        <ComparisonSection />
        <AudienceSection />
        <PricingSection onSelectPlan={handleSelectPlan} />
        <TestimonialsSection />
        <CtaFooterSection onOpenTrial={openTrialModal} onOpenDoc={setActiveDoc} />
      </main>

      <InquiryModal
        open={inquiryOpen}
        selectedPlan={selectedPlan}
        annual={annualBilling}
        onClose={() => setInquiryOpen(false)}
      />

      <DocModal
        doc={activeDoc}
        onClose={() => setActiveDoc(null)}
        onOpenTrial={openTrialModal}
      />
    </div>
  );
}
