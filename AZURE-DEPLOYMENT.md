# =============================================================================
# AZURE-DEPLOYMENT.md — How to Deploy the Notes App on Microsoft Azure
# =============================================================================
#
# This guide explains THREE different ways to deploy the Notes App on Azure,
# from easiest to most advanced. Each approach has trade-offs between
# simplicity, cost, and control.
#
# PREREQUISITES:
#   1. An Azure account (free tier available at https://azure.microsoft.com/free)
#   2. Azure CLI installed (brew install azure-cli on macOS)
#   3. Docker installed and running
#   4. Logged into Azure CLI: az login
# =============================================================================

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# TABLE OF CONTENTS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
#
#   OPTION 1: Azure Container Apps (Recommended — Easiest)
#   OPTION 2: Azure App Service (Traditional — More Control)
#   OPTION 3: Azure Kubernetes Service (Advanced — Full Orchestration)
#
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━


# =============================================================================
# OPTION 1: AZURE CONTAINER APPS (Recommended for this project)
# =============================================================================
#
# Azure Container Apps is a SERVERLESS container hosting service.
# It's the easiest way to deploy Docker containers on Azure because:
#   - No infrastructure management (no VMs, no clusters)
#   - Built-in scaling (scales to zero when not in use = saves money)
#   - Built-in HTTPS and domain management
#   - Pay only for what you use
#
# ARCHITECTURE ON AZURE:
#   ┌──────────────────────────────────────────────────┐
#   │           Azure Container Apps Environment        │
#   │                                                    │
#   │  ┌─────────────┐       ┌──────────────────────┐  │
#   │  │  Frontend    │──────>│     Backend           │  │
#   │  │  (Nginx)     │ /api/ │  (.NET + SQLite)      │  │
#   │  │  Port 80     │       │  Port 8080            │  │
#   │  └─────────────┘       └──────────────────────┘  │
#   │        ↑                        ↑                  │
#   │        │ HTTPS                  │ Volume Mount      │
#   │        │                        │ (Persistent DB)    │
#   └──────────────────────────────────────────────────┘
#
# COST: ~$0-5/month with low traffic (can scale to zero)
# =============================================================================


# ─────────────────────────────────────────────────────────────────────────────
# STEP 1: Install Azure CLI & Login
# ─────────────────────────────────────────────────────────────────────────────
# Install the Azure CLI (command-line tool for managing Azure resources).
# Then log in to your Azure account.

brew install azure-cli     # macOS — installs the "az" command
az login                   # Opens a browser window to sign into your Azure account

# Verify your login was successful:
az account show            # Shows your subscription details


# ─────────────────────────────────────────────────────────────────────────────
# STEP 2: Create a Resource Group
# ─────────────────────────────────────────────────────────────────────────────
# A "Resource Group" is an Azure organizational container.
# Think of it like a folder — all related Azure resources (containers,
# databases, storage) go inside it. When you're done, you can delete
# the entire group to clean up everything at once.

az group create \
  --name notes-app-rg \
  --location eastus

# --name: A descriptive name for the resource group
# --location: The Azure datacenter region (eastus = Virginia, USA)
#   Choose a region close to your users for lower latency.
#   Other options: westus, canadacentral, westeurope, etc.
#   List all regions: az account list-locations --output table


# ─────────────────────────────────────────────────────────────────────────────
# STEP 3: Create an Azure Container Registry (ACR)
# ─────────────────────────────────────────────────────────────────────────────
# ACR is Azure's private Docker image registry — like Docker Hub, but private
# and hosted in Azure. We push our Docker images here so Azure Container Apps
# can pull and run them.
#
# WHY NOT DOCKER HUB?
#   - ACR is integrated with Azure (faster pulls, simpler auth)
#   - Images stay private by default
#   - Faster because it's in the same Azure region as your containers

az acr create \
  --resource-group notes-app-rg \
  --name notesappregistry \
  --sku Basic

# --name: Must be globally unique (only letters and numbers, no dashes)
# --sku Basic: The cheapest tier (~$5/month, 10GB storage)
#   Other tiers: Standard (~$20/month), Premium (~$50/month)

# Enable admin access so we can push images:
az acr update --name notesappregistry --admin-enabled true

# Log in to ACR from Docker (so "docker push" knows where to push):
az acr login --name notesappregistry


# ─────────────────────────────────────────────────────────────────────────────
# STEP 4: Build and Push Docker Images to ACR
# ─────────────────────────────────────────────────────────────────────────────
# We need to build our Docker images and push them to ACR.
# The image name format for ACR is: <registry-name>.azurecr.io/<image-name>:<tag>
#
# OPTION A: Build locally and push
# (Good if you're building on the same architecture as Azure's Linux servers)

# Build and tag the backend image:
docker build -t notesappregistry.azurecr.io/notes-backend:v1 ./backend

# Build and tag the frontend image:
docker build -t notesappregistry.azurecr.io/notes-frontend:v1 ./frontend

# Push both images to ACR:
docker push notesappregistry.azurecr.io/notes-backend:v1
docker push notesappregistry.azurecr.io/notes-frontend:v1

# OPTION B: Build in the cloud with ACR Tasks (recommended for M1/M2 Macs)
# ACR Tasks builds the image ON AZURE (Linux/amd64) — avoids architecture
# mismatches between Apple Silicon (ARM64) and Azure's servers (AMD64).

az acr build \
  --registry notesappregistry \
  --image notes-backend:v1 \
  ./backend

az acr build \
  --registry notesappregistry \
  --image notes-frontend:v1 \
  ./frontend

# Verify images were pushed:
az acr repository list --name notesappregistry --output table


# ─────────────────────────────────────────────────────────────────────────────
# STEP 5: Create a Container Apps Environment
# ─────────────────────────────────────────────────────────────────────────────
# A Container Apps "Environment" is a secure boundary around a group of
# container apps. Apps in the same environment:
#   - Share the same virtual network (can communicate internally)
#   - Share the same Log Analytics workspace (centralized logging)
#   - Are deployed to the same Azure region

az containerapp env create \
  --name notes-app-env \
  --resource-group notes-app-rg \
  --location eastus


# ─────────────────────────────────────────────────────────────────────────────
# STEP 6: Deploy the Backend Container App
# ─────────────────────────────────────────────────────────────────────────────
# Create a Container App for the backend API.

# First, get the ACR credentials for authentication:
ACR_PASSWORD=$(az acr credential show \
  --name notesappregistry \
  --query "passwords[0].value" \
  --output tsv)

az containerapp create \
  --name notes-backend \
  --resource-group notes-app-rg \
  --environment notes-app-env \
  --image notesappregistry.azurecr.io/notes-backend:v1 \
  --target-port 8080 \
  --ingress internal \
  --registry-server notesappregistry.azurecr.io \
  --registry-username notesappregistry \
  --registry-password "$ACR_PASSWORD" \
  --min-replicas 0 \
  --max-replicas 3

# Key flags explained:
# --target-port 8080:   The port the backend listens on inside the container
# --ingress internal:   Only accessible from WITHIN the Container Apps
#                        environment (not publicly accessible).
#                        The frontend will proxy requests to it internally.
# --min-replicas 0:     Scale to zero when no traffic (saves money!)
# --max-replicas 3:     Scale up to 3 instances under heavy load
# --registry-*:         Credentials to pull the image from ACR


# ─────────────────────────────────────────────────────────────────────────────
# STEP 7: Deploy the Frontend Container App
# ─────────────────────────────────────────────────────────────────────────────
# Create a Container App for the frontend (publicly accessible).

# Get the backend's internal URL for the Nginx proxy:
BACKEND_URL=$(az containerapp show \
  --name notes-backend \
  --resource-group notes-app-rg \
  --query "properties.configuration.ingress.fqdn" \
  --output tsv)

echo "Backend internal URL: $BACKEND_URL"
# NOTE: You will need to update the nginx.conf proxy_pass to use this URL
#       before building the frontend image, OR use environment variables.

az containerapp create \
  --name notes-frontend \
  --resource-group notes-app-rg \
  --environment notes-app-env \
  --image notesappregistry.azurecr.io/notes-frontend:v1 \
  --target-port 80 \
  --ingress external \
  --registry-server notesappregistry.azurecr.io \
  --registry-username notesappregistry \
  --registry-password "$ACR_PASSWORD" \
  --min-replicas 0 \
  --max-replicas 3

# Key flags:
# --ingress external:   Publicly accessible from the internet
# --target-port 80:     Nginx listens on port 80


# ─────────────────────────────────────────────────────────────────────────────
# STEP 8: Get the Public URL
# ─────────────────────────────────────────────────────────────────────────────

az containerapp show \
  --name notes-frontend \
  --resource-group notes-app-rg \
  --query "properties.configuration.ingress.fqdn" \
  --output tsv

# This outputs something like:
#   notes-frontend.nicedesert-abc123.eastus.azurecontainerapps.io
#
# Visit this URL in your browser — your app is live on Azure! 🎉


# ─────────────────────────────────────────────────────────────────────────────
# STEP 9: (Optional) Add a Custom Domain + HTTPS
# ─────────────────────────────────────────────────────────────────────────────
# If you have a custom domain (e.g., notes.yourdomain.com):

az containerapp hostname add \
  --name notes-frontend \
  --resource-group notes-app-rg \
  --hostname notes.yourdomain.com

# Azure will provide a DNS verification token.
# Add a CNAME record in your DNS provider pointing to the Azure URL.
# Azure Container Apps automatically provisions a free TLS/SSL certificate!


# ─────────────────────────────────────────────────────────────────────────────
# CLEANUP: Delete Everything When Done (IMPORTANT!)
# ─────────────────────────────────────────────────────────────────────────────
# Delete the entire resource group to remove ALL Azure resources at once.
# This prevents unexpected charges.

az group delete --name notes-app-rg --yes --no-wait

# --yes: Skip the "Are you sure?" confirmation
# --no-wait: Don't wait for deletion to complete (runs in background)



# =============================================================================
# OPTION 2: AZURE APP SERVICE (Traditional PaaS)
# =============================================================================
#
# Azure App Service is Microsoft's traditional Platform-as-a-Service (PaaS).
# It's been around longer than Container Apps and offers:
#   - Built-in CI/CD with GitHub Actions
#   - Deployment slots (staging + production)
#   - Custom domains and SSL certificates
#   - More configuration options
#
# BEST FOR: Teams that want more control over deployment pipelines
# COST: ~$13/month for the Basic (B1) tier
# =============================================================================

# Deploy the backend as an App Service Web App for Containers:
az webapp create \
  --resource-group notes-app-rg \
  --plan notes-app-plan \
  --name notes-backend-app \
  --deployment-container-image-name notesappregistry.azurecr.io/notes-backend:v1

# Deploy the frontend similarly:
az webapp create \
  --resource-group notes-app-rg \
  --plan notes-app-plan \
  --name notes-frontend-app \
  --deployment-container-image-name notesappregistry.azurecr.io/notes-frontend:v1

# NOTE: You'll need to create an App Service Plan first:
az appservice plan create \
  --name notes-app-plan \
  --resource-group notes-app-rg \
  --is-linux \
  --sku B1

# --is-linux: Required for Docker containers (Linux containers)
# --sku B1: Basic tier (~$13/month)
#   Free tier (F1) exists but doesn't support containers.



# =============================================================================
# OPTION 3: AZURE KUBERNETES SERVICE (AKS) — Advanced
# =============================================================================
#
# AKS is Azure's managed Kubernetes service. Kubernetes is an open-source
# container orchestration platform that handles:
#   - Automatic scaling
#   - Self-healing (restarts crashed containers)
#   - Load balancing
#   - Rolling updates (zero-downtime deployments)
#
# BEST FOR: Large, complex applications with many microservices
# COST: ~$60/month minimum (you pay for the VMs in the cluster)
# NOT RECOMMENDED FOR: This simple Notes app (overkill!)
# =============================================================================

# Create an AKS cluster:
az aks create \
  --resource-group notes-app-rg \
  --name notes-aks-cluster \
  --node-count 1 \
  --enable-addons monitoring \
  --generate-ssh-keys

# Connect to the cluster:
az aks get-credentials --resource-group notes-app-rg --name notes-aks-cluster

# Deploy using your docker-compose.yml converted to Kubernetes manifests,
# or directly apply Kubernetes YAML files:
# kubectl apply -f k8s/backend-deployment.yaml
# kubectl apply -f k8s/frontend-deployment.yaml

# NOTE: Using AKS requires knowledge of Kubernetes concepts like
# Deployments, Services, Pods, and Ingress. It's a deep topic — only
# use this if you need enterprise-grade orchestration.



# =============================================================================
# PRODUCTION CONSIDERATIONS (Important for ANY deployment option)
# =============================================================================
#
# 1. DATABASE: SQLite is NOT recommended for production on Azure because:
#    - Container file systems are ephemeral (data loss on restart)
#    - SQLite doesn't support concurrent writes from multiple instances
#    - No built-in backups or replication
#
#    ALTERNATIVES:
#    - Azure SQL Database (~$5/month for Basic tier)
#    - Azure Database for PostgreSQL (~$15/month for Flexible Server)
#    - Azure Cosmos DB (NoSQL, pay-per-request)
#
#    To switch: Update the connection string in the backend and change
#    the DatabaseInitializer to use the appropriate SQL dialect.
#
# 2. ENVIRONMENT VARIABLES: Never hardcode secrets! Use:
#    - Azure Key Vault for sensitive data (connection strings, API keys)
#    - Azure Container Apps secrets for simpler cases
#
# 3. HTTPS: Azure Container Apps provides free managed TLS certificates.
#    Always use HTTPS in production.
#
# 4. CORS: Update the backend's CORS policy to allow your Azure domain
#    instead of localhost:4200.
#
# 5. MONITORING: Enable Azure Application Insights for:
#    - Request tracking
#    - Error logging
#    - Performance monitoring
#    - Usage analytics
# =============================================================================
