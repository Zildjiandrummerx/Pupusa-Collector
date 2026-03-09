#!/bin/bash

# Configuration
PROJECT_ID="jgaldamez-dev"
SERVICE_NAME="pupusas-therian"
REGION="us-central1"
REPOSITORY="pupa-repo"
IMAGE="$REGION-docker.pkg.dev/$PROJECT_ID/$REPOSITORY/$SERVICE_NAME:latest"

echo "Step 1: Setting project to $PROJECT_ID..."
gcloud config set project $PROJECT_ID

echo "Step 2: Ensuring APIs are enabled..."
gcloud services enable run.googleapis.com \
    artifactregistry.googleapis.com \
    cloudbuild.googleapis.com

echo "Step 3: Creating Artifact Registry (if it doesn't exist)..."
gcloud artifacts repositories describe $REPOSITORY --location=$REGION > /dev/null 2>&1 || \
gcloud artifacts repositories create $REPOSITORY \
    --repository-format=docker \
    --location=$REGION \
    --quiet

echo "Step 4: Building and pushing image via Cloud Build..."
gcloud builds submit --tag $IMAGE .

echo "Step 5: Deploying to Cloud Run with IAM check disabled..."
gcloud run deploy $SERVICE_NAME \
    --image $IMAGE \
    --region $REGION \
    --platform managed \
    --ingress all \
    --port 8080 \
    --no-allow-unauthenticated \
    --quiet

echo "Step 6: Bypassing IAM restricted sharing (The 403 Fix)..."
gcloud run services update $SERVICE_NAME \
    --region=$REGION \
    --update-annotations run.googleapis.com/invoker-iam-disabled=true \
    --quiet

echo "------------------------------------------------"
echo "Deployment complete!"
echo "Service URL: $(gcloud run services describe $SERVICE_NAME --region $REGION --format='value(status.url)')"