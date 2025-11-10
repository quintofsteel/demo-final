
import React from 'react';
import { Card } from './ui/Card';

const CodeBlock: React.FC<{ children: React.ReactNode, lang?: string }> = ({ children, lang = 'bash' }) => (
    <div className="my-4">
        <pre className={`bg-slate-800 text-slate-200 p-4 rounded-lg overflow-x-auto text-sm font-mono language-${lang}`}>
            <code>{children}</code>
        </pre>
    </div>
);

export const ModelGuide: React.FC = () => {
  return (
    <Card className="max-w-4xl mx-auto">
      <div className="p-6 md:p-8 prose prose-slate max-w-none">
        <h2>Deploying to Google Cloud Platform (GCP)</h2>
        <p>
          To make your application accessible to your presentation panel, you need to host both the frontend (React app) and the backend (Python model server) on the cloud. This guide provides a complete walkthrough for deploying your entire project to GCP.
        </p>

        <hr className="my-6"/>
        
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg my-6">
            <h4 className="font-bold text-red-800">Step 0: Prerequisites (Fix for the `cv2` DLL Error)</h4>
            <p className="text-red-700">
                The error <code>ImportError: DLL load failed while importing cv2</code> is a common Windows issue. It means a required system library for OpenCV is missing.
            </p>
            <ol className="list-decimal pl-5 mt-2 space-y-2 text-red-700">
                <li>
                    Download and install the <strong>Microsoft Visual C++ Redistributable</strong>.
                    <a href="https://aka.ms/vs/17/release/vc_redist.x64.exe" target="_blank" rel="noopener noreferrer" className="text-sky-600 font-semibold underline"> Click here to download the x64 version directly from Microsoft.</a>
                </li>
                <li>Run the downloaded installer (<code>vc_redist.x64.exe</code>) and follow the prompts.</li>
                <li><strong>Restart your computer</strong> after the installation is complete to ensure the changes take effect. This step is crucial.</li>
            </ol>
        </div>

        <h3>Step 1: Backend File Structure</h3>
        <p>Create a directory named <code>backend</code>. Inside, you will create a <code>Dockerfile</code> and place your Python code and model file.</p>
        <CodeBlock>
{`my-app/
├── backend/
│   ├── Dockerfile           <-- Create this file
│   ├── fusion_best.pth
│   ├── requirements.txt
│   └── app.py
└── src/
    └── ... (frontend files)`}
        </CodeBlock>
        <p>Create the <code>backend/Dockerfile</code> file and paste in the following content. This file instructs GCP on how to package your Python server into a container.</p>
        <CodeBlock lang="dockerfile">
{`# Use an official Python runtime as a parent image
FROM python:3.11-slim

# Set the working directory in the container
WORKDIR /app

# Copy the dependencies file and install them
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the backend code into the container
COPY . .

# Run gunicorn when the container launches
# Cloud Run automatically sets the PORT environment variable
CMD exec gunicorn --bind :$PORT --workers 1 --threads 8 --timeout 0 app:app`}
        </CodeBlock>

        <hr className="my-6"/>

        <h3>Step 2: Deploy the Backend to Cloud Run</h3>
        <p>Now, you'll use the `gcloud` CLI to build your container and deploy it. Run these commands from your project's <strong>root directory</strong>.</p>
        <ol className="list-decimal pl-5 space-y-4">
            <li>
                <strong>Enable APIs & Authenticate Docker:</strong>
                <CodeBlock>{`gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
gcloud auth configure-docker`}</CodeBlock>
            </li>
            <li>
                <strong>Build the container image:</strong> Replace `your-gcp-project-id` with your actual GCP Project ID.
                <CodeBlock>gcloud builds submit --tag gcr.io/your-gcp-project-id/pneumonia-api ./backend</CodeBlock>
            </li>
            <li>
                <strong>Deploy to Cloud Run:</strong> This deploys the container as a public web service. We allocate more memory and CPU as PyTorch models can be resource-intensive.
                <CodeBlock>{`gcloud run deploy pneumonia-api-service \\
  --image gcr.io/your-gcp-project-id/pneumonia-api \\
  --platform managed \\
  --region us-central1 \\
  --allow-unauthenticated \\
  --memory 2Gi \\
  --cpu 2`}</CodeBlock>
                <p className="text-sm">When prompted, confirm the deployment. After it finishes, the terminal will display the public <strong>Service URL</strong>. It will look like <code>https://pneumonia-api-service-xyz-uc.a.run.app</code>. <strong>Copy this URL.</strong></p>
            </li>
        </ol>

        <hr className="my-6"/>

        <h3>Step 3: Connect the Frontend to the Deployed Backend</h3>
        <p>Your backend is now live. You need to tell your frontend where to send requests.</p>
        <ol className="list-decimal pl-5 space-y-2">
            <li>Open the file <code>services/localModelService.ts</code>.</li>
            <li>Find the `API_URL` constant at the top of the file.</li>
            <li>
                Paste the <strong>Service URL</strong> you copied from Cloud Run, making sure to append <code>/api/analyze</code> to the end.
                <CodeBlock lang="typescript">{`// Before
const API_URL = 'http://localhost:5000/api/analyze';

// After
const API_URL = 'https://pneumonia-api-service-xyz-uc.a.run.app/api/analyze';`}
                </CodeBlock>
            </li>
        </ol>

        <hr className="my-6"/>

        <h3>Step 4: Deploy the Frontend to Cloud Storage</h3>
        <p>The simplest way to host the static React frontend on GCP is with Cloud Storage.</p>
        <ol className="list-decimal pl-5 space-y-4">
            <li>
                <strong>Create a public bucket:</strong> Choose a globally unique name for your bucket.
                <CodeBlock>gsutil mb -p your-gcp-project-id gs://your-unique-bucket-name</CodeBlock>
            </li>
            <li>
                <strong>Upload ONLY the required frontend files:</strong> Run this command from your project's <strong>root directory</strong>. This copies only the necessary files, not the whole project.
                <CodeBlock>gsutil -m rsync -r -x "backend|node_modules" . gs://your-unique-bucket-name</CodeBlock>
            </li>
            <li>
                <strong>Make the bucket public:</strong> This allows visitors to view your website.
                <CodeBlock>gsutil iam ch allUsers:objectViewer gs://your-unique-bucket-name</CodeBlock>
            </li>
            <li>
                <strong>Set the main page:</strong> This tells Cloud Storage to serve `index.html` as the default page.
                <CodeBlock>gsutil web set -m index.html gs://your-unique-bucket-name</CodeBlock>
            </li>
        </ol>
        <p>Your application is now fully deployed! You can access it at the public URL for your bucket: <code>https://storage.googleapis.com/your-unique-bucket-name/index.html</code>.</p>
        <p>When you use the "Your Deployed Model" toggle, it will now make requests to your live Cloud Run service, and everything will work for your presentation panel.</p>
      </div>
    </Card>
  );
};
