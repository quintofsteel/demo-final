
import { ClinicalData, AnalysisResult } from '../types';

// =====================================================================================
// IMPORTANT FOR DEPLOYMENT
// =====================================================================================
// For local development, this should be 'http://localhost:5000/api/analyze'.
// BEFORE deploying the frontend, you MUST replace this with the public URL of your 
// deployed backend service from Google Cloud Run.
// It will look like: 'https://your-service-name-xyz-uc.a.run.app/api/analyze'
// See the "Deployment Guide" tab for full instructions.
// =====================================================================================
const API_URL = 'http://localhost:5000/api/analyze'; 

export const getLocalModelAnalysis = async (
  imageFile: File,
  clinicalData: ClinicalData
): Promise<AnalysisResult> => {
  if (!API_URL) {
      throw new Error("The API_URL for the deployed model is not set in 'services/localModelService.ts'.");
  }

  const formData = new FormData();
  formData.append('image', imageFile);
  
  if (clinicalData.age) formData.append('age', clinicalData.age);
  if (clinicalData.sex) formData.append('sex', clinicalData.sex);
  if (clinicalData.view_position) formData.append('view_position', clinicalData.view_position);

  const response = await fetch(API_URL, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    try {
        const errorData = JSON.parse(errorText);
        throw new Error(errorData.error || `Server responded with status ${response.status}`);
    } catch {
        throw new Error(errorText || `Server responded with status ${response.status}`);
    }
  }

  const result = await response.json();
  
  // The backend returns base64 strings for images. The frontend needs data URLs.
  return {
      ...result,
      gradCamImage: `data:image/png;base64,${result.gradCamImage}`
  };
};
