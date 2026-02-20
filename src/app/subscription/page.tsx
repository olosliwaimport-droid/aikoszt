'use client';

import AppLayout from '@/components/layout/AppLayout';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const plans = [
  {
    name: 'Starter',
    price: 'Free',
    features: [
      '5 PDF imports per month',
      'Basic data extraction',
      'Standard PDF export',
    ],
    cta: 'Your Current Plan',
  },
  {
    name: 'Pro Solo',
    price: '$49/mo',
    features: [
      'Unlimited PDF/Excel imports',
      'Gemini 1.5 Pro deep parsing (R/M/S)',
      'Financial Validation AI',
      'AI Image Generation (100/mo)',
      'Auto-Branding Engine',
    ],
    cta: 'Upgrade to Pro',
  },
  {
    name: 'Team',
    price: '$99/mo',
    features: [
      'All Pro Solo features',
      'Shared Media Gallery (Gallery 2.0)',
      'Team collaboration (comments)',
      '3 user seats included',
    ],
    cta: 'Upgrade to Team',
  },
    {
    name: 'Enterprise',
    price: 'Contact Us',
    features: [
      'All Team features',
      'Full White-Labeling',
      'Custom domain (client-preview.yourdomain.com)',
      'Dedicated AI models & support',
    ],
    cta: 'Contact Sales',
  },
];

const SubscriptionPage = () => {
  return (
    <AppLayout title="Subscription Plans">
      <div className="w-full max-w-6xl mx-auto py-12 px-4 text-center">
        <h1 className="font-playfair text-5xl font-bold mb-4">Find the perfect plan</h1>
        <p className="text-lg text-muted-foreground mb-12 max-w-2xl mx-auto">
          From solo contractors to large-scale enterprises, EstiModern offers a tailored solution to elevate your proposals.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {plans.map((plan, index) => (
            <div 
              key={index}
              className="relative rounded-2xl p-8 border border-white/20 bg-white/10 shadow-lg backdrop-filter backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:border-white/50"
            >
              {plan.name === 'Pro Solo' && (
                 <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center px-4 py-1 rounded-full text-sm font-semibold tracking-wider text-white bg-blue-500">
                        MOST POPULAR
                    </span>
                </div>
              )}
              <h2 className="font-playfair text-3xl font-semibold mb-4">{plan.name}</h2>
              <p className="text-4xl font-bold mb-6">{plan.price}</p>
              <ul className="space-y-3 text-left mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 mr-3 text-blue-400 flex-shrink-0 mt-1" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Button 
                size="lg" 
                className="w-full font-bold" 
                disabled={plan.name === 'Starter'}
                variant={plan.name === 'Pro Solo' ? 'default' : 'outline'}
              >
                {plan.cta}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default SubscriptionPage;
