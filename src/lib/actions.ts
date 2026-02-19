
'use server';

import { revalidatePath } from 'next/cache';
import { estimateIntelligentImport, EstimateIntelligentImportOutput } from '@/ai/flows/estimate-intelligent-import';
import { db } from '@/lib/firebase'; // Assuming you have this set up
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Estimate } from './types';

// This is a simplified example. In a real app, you'd get the user ID from the session.
const getUserId = () => {
  // In a real app, you would use a library like next-auth or firebase auth to get the current user's ID
  // For this example, we'll use a hardcoded user ID
  return 'dummy-user-id';
};


export async function createEstimateFromImport(formData: FormData) {
  const file = formData.get('file') as File;
  const estimateName = formData.get('estimateName') as string;
  const userId = getUserId();

  if (!file || !estimateName) {
    throw new Error('File and estimate name are required');
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const dataUri = `data:${file.type};base64,${base64}`;

    const lineItems: EstimateIntelligentImportOutput = await estimateIntelligentImport({
      documentDataUri: dataUri,
      documentContentType: file.type,
    });
    
    const totalValue = lineItems.reduce((acc, item) => acc + (item.value || 0), 0);

    // This is a mock implementation. You'd replace this with your actual Firestore logic.
    // Note: Since we can't use a real Firebase backend here, we'll simulate the creation.
    const newEstimate: Estimate = {
      id: `mock-${Date.now()}`,
      name: estimateName,
      status: 'Draft',
      totalValue,
      createdAt: new Date().toISOString(),
      lineItems: lineItems.map((item, index) => ({ ...item, id: `${Date.now()}-${index}`, imageUrls: [] })),
      userId,
    };
    
    // In a real app:
    // const docRef = await addDoc(collection(db, 'estimates'), {
    //   ...newEstimate,
    //   createdAt: serverTimestamp(),
    // });
    // const newId = docRef.id;


    revalidatePath('/dashboard');
    return { success: true, estimateId: newEstimate.id, estimate: newEstimate };
  } catch (error) {
    console.error('Error during estimate import:', error);
    return { success: false, error: 'Failed to import and process the estimate.' };
  }
}

export async function saveEstimate(estimate: Estimate) {
  const userId = getUserId();
  const { id, ...estimateData } = estimate;

  if (!id) {
    throw new Error('Estimate ID is required for saving.');
  }

  try {
    // Mock implementation
    console.log('Saving estimate:', id, estimateData);
    
    // In a real app:
    // const estimateRef = doc(db, 'estimates', id);
    // await updateDoc(estimateRef, {
    //   ...estimateData,
    //   // Ensure you only update fields you want to change
    // });

    revalidatePath('/dashboard');
    revalidatePath(`/estimates/${id}`);
    return { success: true, message: 'Estimate saved successfully.' };

  } catch (error) {
    console.error('Error saving estimate:', error);
    return { success: false, error: 'Failed to save the estimate.' };
  }
}
