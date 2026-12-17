# Deployment Guide — WinterWarden

## Prerequisites
- AWS Account with us-west-2 access
- AWS CLI configured (`aws configure`)
- Node.js >= 20.x
- npm or yarn
- Serverless Framework CLI: `npm install -g serverless`
- Amplify CLI: `npm install -g @aws-amplify/cli`
- Bedrock Claude Haiku access in us-west-2

## Step 1: Backend Deployment

```bash
# 1. Clone & setup
git clone https://github.com/Neel444-create/AWS-WinterHacks_Neel.git WinterWarden
cd WinterWarden
cd backend

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your values:
#   COGNITO_USER_POOL_ID, COGNITO_CLIENT_ID
#   ALERTS_TOPIC_ARN (SNS topic for alerts)

# 4. Deploy backend
npx serverless deploy --stage dev --region us-west-2

# 5. Save outputs
#   - API Gateway URL
#   - Cognito User Pool ID
#   - Cognito Client ID
#   - SNS Topic ARN
```

## Step 2: Frontend Deployment

```bash
# 1. Go to client directory
cd ../client

# 2. Install dependencies
npm install

# 3. Configure Amplify
cp ../backend/.env .env.local  # or just copy values

# 4. Update amplify-config.ts with your deployed values
#   - Replace YOUR_USER_POOL_ID with actual Cognito User Pool ID
#   - Replace YOUR_CLIENT_ID with actual Cognito Client ID
#   - Replace YOUR_API_GATEWAY_URL with actual API Gateway endpoint

# 5. Run Amplify init & push
amplify init --name winterwarden --env dev --platform web --yes
amplify add auth     # Select manual config, add custom:role attribute
amplify add storage   # For any static files
amplify push          # Deploy to Amplify Hosting
```

## Step 3: Custom Domain (Optional)

```bash
# In AWS Console:
# - Route53: Create hosted zone
# - Amplify: Add custom domain
# - SSL: Request ACM certificate for your domain

# In amplify-config.ts:
amplifyConfig.API["winterwarden-api"].endpoint = "https://api.yourdomain.com"
```

## Step 4: Verify Deployment

```bash
# Test the API endpoints
curl -X POST https://{api-id}.execute-api.us-west-2.amazonaws.com/dev/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","role":"volunteer"}'

# Access Amplify frontend at:
# https://{app-id}.amplifyapp.com
```

## Rollback
```bash
# Remove backend deployment
npx serverless remove --stage dev --region us-west-2

# Remove Amplify app (delete manually in console or)
amplify delete
```

## Environment Variables Reference

| Variable | Source | Description |
|----------|--------|-------------|
| `AWS_REGION` | aws configure | us-west-2 |
| `STAGE` | serverless.yml | dev |prod |
| `COGNITO_USER_POOL_ID` | Cognito Console | User pool ID |
| `COGNITO_CLIENT_ID` | Cognito Console | App client ID |
| `BEDROCK_MODEL_ID` | Bedrock | anthropic.claude-3-haiku... |
| `ALERTS_TOPIC_ARN` | SNS Console | SNS topic ARN |
| `USERS_TABLE` | CloudFormation | Auto-filled |
| `CHECKINS_TABLE` | CloudFormation | Auto-filled |
| `RESOURCES_TABLE` | CloudFormation | Auto-filled |
| `MATCHES_TABLE` | CloudFormation | Auto-filled |
| `FRONTEND_URL` | .env | Client URL |
