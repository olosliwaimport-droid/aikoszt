'use client';

import { useEffect, useState } from 'react';
import { collectionGroup, query, where, getDocs } from 'firebase/firestore';
import { firestore } from '@/firebase'; // Corrected path
import { Estimate, UserProfile, CompanyBranding, EstimateItem } from '@/lib/types';
import { useParams } from 'next/navigation';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { Loader2, Building, Mail, Phone, Calendar, Hash } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const ApplyBranding = ({ branding }: { branding: CompanyBranding }) => {
  useEffect(() => {
    const root = document.documentElement;
    if (branding.primaryColor) {
      root.style.setProperty('--brand-primary', branding.primaryColor);
    }
    // Add other branding applications here if needed
  }, [branding]);
  return null;
};

const ClientPreviewPage = () => {
  const params = useParams();
  const id = params.id as string;
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [owner, setOwner] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchEstimate = async () => {
      try {
        const estimatesRef = collectionGroup(firestore, 'estimates');
        const q = query(estimatesRef, where('clientPreviewId', '==', id));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          throw new Error('Proposal not found. The link may be invalid or has expired.');
        }

        const estimateDoc = querySnapshot.docs[0];
        const estimateData = { id: estimateDoc.id, ...estimateDoc.data() } as Estimate;
        setEstimate(estimateData);

        // Get owner info
        const userRef = estimateDoc.ref.parent.parent;
        if (userRef) {
            const userSnap = await getDocs(query(collectionGroup(firestore, 'users'), where('uid', '==', userRef.id)));
            if(!userSnap.empty) {
                setOwner(userSnap.docs[0].data() as UserProfile);
            }
        }

      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEstimate();
  }, [id]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen"><Loader2 className="h-12 w-12 animate-spin" /></div>;
  }

  if (error) {
    return <div className="flex items-center justify-center min-h-screen text-red-500">Error: {error}</div>;
  }
  
  const totalCost = estimate?.items.reduce((acc, item) => acc + item.total, 0) || 0;
  const costBreakdown = [
      { name: 'Workmanship', value: estimate?.items.reduce((acc, item) => acc + (item.workmanship || 0) * item.quantity, 0) },
      { name: 'Materials', value: estimate?.items.reduce((acc, item) => acc + (item.materials || 0) * item.quantity, 0) },
      { name: 'Equipment', value: estimate?.items.reduce((acc, item) => acc + (item.equipment || 0) * item.quantity, 0) },
  ].filter(d => d.value > 0);


  return (
    <>
      {owner?.branding && <ApplyBranding branding={owner.branding} />}
      <div className="font-inter bg-slate-50 min-h-screen">
        <header className="bg-white shadow-sm p-6">
            <div className="max-w-5xl mx-auto flex justify-between items-center">
                {owner?.branding?.logoUrl ? (
                    <img src={owner.branding.logoUrl} alt="Company Logo" className="h-12 max-w-48 object-contain"/>
                ) : (
                    <h1 className="font-playfair text-2xl font-bold">{owner?.displayName || 'Proposal'}</h1>
                )}
                <div className="text-right">
                    <h2 className="font-semibold text-lg" style={{ color: 'var(--brand-primary)' }}>Total Proposal Value</h2>
                    <p className="text-3xl font-bold">${totalCost.toFixed(2)}</p>
                </div>
            </div>
        </header>

        <main className="max-w-5xl mx-auto py-12 px-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2">
                    <h1 className="font-playfair text-4xl font-bold mb-2">Project Details: {estimate?.fileName}</h1>
                    <p className="text-muted-foreground mb-8">Prepared on: {new Date(estimate?.createdAt?.seconds * 1000).toLocaleDateString()}</p>
                    
                    <div className="space-y-4">
                        {estimate?.items.map(item => (
                            <div key={item.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                                <div className="p-6">
                                    <p className="text-sm text-gray-500">#{item.pos}</p>
                                    <h3 className="font-semibold text-xl mb-4">{item.description}</h3>
                                    <div className="grid grid-cols-3 gap-4 text-center border-t border-b py-4 my-4">
                                        <div>
                                            <p className="text-sm text-gray-500">Quantity</p>
                                            <p className="font-semibold">{item.quantity} {item.unit}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Unit Price</p>
                                            <p className="font-semibold">${item.price.toFixed(2)}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Total</p>
                                            <p className="font-bold text-lg" style={{color: 'var(--brand-primary)'}}>${item.total.toFixed(2)}</p>
                                        </div>
                                    </div>
                                    { (item.aiGeneratedImage || item.photoURLs) &&
                                        <div className="mt-4">
                                            <h4 className="font-semibold mb-2">Visuals</h4>
                                            <div className="flex flex-wrap gap-4">
                                                {item.aiGeneratedImage && <img src={item.aiGeneratedImage} className="h-32 w-auto rounded-md"/>}
                                                {item.photoURLs?.map(url => <img key={url} src={url} className="h-32 w-auto rounded-md"/>)}
                                            </div>
                                        </div>
                                    }
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <aside className="space-y-8">
                     <div className="bg-white p-6 rounded-lg shadow-md">
                        <h3 className="font-playfair text-2xl font-bold mb-4">Cost Breakdown</h3>
                        <div style={{width: '100%', height: 250}}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie data={costBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                    {costBreakdown.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                </Pie>
                                <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h3 className="font-playfair text-2xl font-bold mb-4">Prepared By</h3>
                        <div className="flex items-center gap-4 mb-4">
                            {owner?.photoURL && <img src={owner.photoURL} className="h-16 w-16 rounded-full"/>}
                            <div>
                                <h4 className="font-bold text-lg">{owner?.displayName}</h4>
                                {owner?.branding?.primaryColor && <p className="text-sm" style={{color: 'var(--brand-primary)'}}>Authorized Contractor</p>}
                            </div>
                        </div>
                         <ul className="space-y-2 text-sm text-gray-600">
                            {owner?.email && <li className="flex items-center"><Mail className="h-4 w-4 mr-3"/>{owner.email}</li>}
                        </ul>
                    </div>
                </aside>
            </div>
        </main>
      </div>
    </>
  );
};

export default ClientPreviewPage;
