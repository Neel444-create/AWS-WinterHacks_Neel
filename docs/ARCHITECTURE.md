# Architecture — WinterWarden

## Overview
WinterWarden is a serverless AI-powered community resilience platform for winter emergencies. Vulnerable residents register their location; volunteers sign up to check on them during cold waves. The system uses AI to generate wellness call scripts, analyzes check-in responses for risk, and alerts volunteers when someone hasn't checked in.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite + Tailwind CSS |
| Hosting | AWS Amplify Hosting (CI/CD from GitHub) |
| Auth | Amazon Cognito User Pools |
| API | Amazon API Gateway + AWS Lambda |
| Compute | AWS Lambda (Node.js 20.x, arm64) |
| Database | Amazon DynamoDB (PAY_PER_REQUEST) |
| AI | Amazon Bedrock (Claude 3 Haiku) |
| Notifications | Amazon SNS (SMS/Email) |
| Monitoring | Amazon CloudWatch |
| Container/Dev | Docker + Jest + Serverless Framework |

## System Architecture

```
┌─────────────────┐     ┌─────────────────────┐     ┌─────────────────┐
│   Amplify       │◀────▶│  API Gateway + Lambda│     │    Amazon SNS   │
│   (React UI)    │     │   (Node.js TS)       │─────▶│   SMS Alerts   │
└─────────────────┘     └─────────────────────┘     └─────────────────┘
           │                           │
           ▼                           ▼
    ┌─────────────────┐        ┌─────────────────┐
    │   DynamoDB      │        │   Bedrock       │
    │   (Users,        │        │   Claude Haiku  │
    │   Checkins,     │        │   AI Analysis   │
    │   Resources)    │        └─────────────────┘
    └─────────────────┘
           │
           ▼
    ┌─────────────────┐
    │ AWS Location    │ (optional geofencing)
    │   Service       │
    └─────────────────┘
```

## Data Model (DynamoDB Tables)

### Users Table
- PK: `userId` (email)
- Attributes: name, phone, role (volunteer/vulnerable), latitude, longitude, status, createdAt, lastCheckin
- GSI: RoleIndex on `role`

### Checkins Table
- PK: `checkinId`
- SK: `timestamp`
- GSI: UserTimeIndex on `(userId, timestamp)`
- Attributes: userId, vulnerableUserId, response, resourceNeed, aiSummary, createdAt

### Resources Table
- PK: `resourceId`
- GSI: StatusIndex on `status`
- Attributes: type, description, quantity, latitude, longitude, postedBy, claimedBy, expiry, status

### Matches Table
- PK: `matchId`
- GSI: VulnerableStatusIndex, VolunteerStatusIndex

## Lambda Functions

| Function | Purpose |
|----------|---------|
| auth.signup | Create Cognito user + DynamoDB profile |
| auth.login | Admin password auth |
| auth.getProfile | Get current user profile |
| checkins.create | Record a check-in |
| checkins.list | List check-ins for user |
| resources.create | Post a resource |
| resources.list | List available resources |
| matches.listVulnerable | List vulnerable residents |
| matches.listVolunteers | List volunteers |
| ai.wellnessCall | Generate AI call script via Bedrock |
| ai.analyzeCheckin | Risk analysis via Bedrock |
| scheduled.dailyCheckin | Daily check-in reminder |

## Security
- API Gateway protected by Cognito User Pools authorizer
- IAM least-privilege roles
- PAY_PER_REQUEST DynamoDB (no burst capacity issues)
- All input validated at Lambda level

## Cost Optimization
- Serverless → pay per invocation
- DynamoDB PAY_PER_REQUEST → no provisioned capacity
- Lambda arm64 → lower cost
- Bedrock Claude Haiku → most cost-effective LLM tier

## Deployment Regions
- Primary: us-west-2 (Oregon)
- Amplify: same region as backend
- DynamoDB global tables optional for multi-region
