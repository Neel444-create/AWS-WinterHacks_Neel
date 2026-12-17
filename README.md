# WinterWarden — AI Community Winter Resilience Platform

> **AWS Winter Hacks 2026 Submission** — Serverless platform connecting volunteers with vulnerable neighbors during winter emergencies.

## 🎯 The Problem
Every winter, elderly and vulnerable community members face isolation during cold waves, power outages, and extreme weather. There's no systematic way for communities to check on them — neighbors don't know who needs help, and vulnerable people have no way to signal distress easily.

## 💡 The Solution
**WinterWarden** is a serverless AI-powered platform that:
- **Registers** vulnerable residents and volunteers with location
- **Enables** one-tap wellness check-ins by volunteers
- **Generates** personalized AI wellness call scripts via Amazon Bedrock (Claude Haiku)
- **Analyzes** check-in responses for risk (low/medium/high)
- **Alerts** volunteers via SNS when someone hasn't checked in
- **Shares** community resources (blankets, food, medicine)

## 🏗️ Architecture

```
┌─────────────┐     ┌─────────────────┐     ┌─────────────┐
│  Amplify    │────▶│  API Gateway +  │────▶│  Bedrock    │
│  (React TS) │     │  Lambda (Node)  │     │  (Claude    │
└─────────────┘     └─────────────────┘     │   Haiku)    │
           │                 │              └─────────────┘
           ▼                 ▼
    ┌─────────────────┐     ┌─────────────┐
    │   DynamoDB      │     │     SNS     │
    │   (Users,       │     │   (Alerts)  │
    │   Checkins,     │     └─────────────┘
    │   Resources)    │
    └─────────────────┘
```

## ☁️ AWS Services Used
| Service | Purpose |
|---------|---------|
| **Amplify Hosting** | Frontend CI/CD + custom domain |
| **Cognito User Pools** | Auth with custom `custom:role` attribute |
| **API Gateway** | REST API with Cognito authorizer |
| **Lambda (arm64)** | 6 serverless functions |
| **DynamoDB** | 4 tables with GSIs (PAY_PER_REQUEST) |
| **Bedrock** | Claude 3 Haiku for AI scripts & risk analysis |
| **SNS** | SMS/Email alerts for missed check-ins |
| **EventBridge** | Daily 9 AM scheduled check-in reminder |
| **CloudWatch** | Logging & monitoring |

## 🚀 Quick Start

### Prerequisites
- AWS Account with `us-west-2` access
- Node.js ≥ 20.x
- `aws configure` set up
- Bedrock Claude Haiku access in us-west-2

### Deploy Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your Cognito/ARN values
npx serverless deploy --stage dev --region us-west-2
```

### Deploy Frontend
```bash
cd client
npm install
# Update src/amplify-config.ts with deployed values
amplify init --name winterwarden --env dev --platform web --yes
amplify add auth  # Add custom:role attribute
amplify push
```

## 🎬 Demo Flow (2 min)
1. **Sign up** as volunteer → shows map with nearby vulnerable users
2. **Check in** on vulnerable user → enter response
3. **AI generates** personalized wellness call script
4. **Risk analysis** detects high/medium/low risk
5. **Resources** tab shows available community resources
6. **Daily alerts** trigger via EventBridge + SNS

## 💰 Cost Estimate (Monthly, us-west-2)
| Component | Free Tier | Est. Production |
|-----------|-----------|-----------------|
| Lambda | 1M requests | <$1 |
| API Gateway | 1M requests | <$1 |
| DynamoDB | 25 GB storage | <$2 |
| Bedrock Haiku | 1M tokens | <$1 |
| SNS | 100 SMS | <$1 |
| Amplify | 15 GB build | <$1 |
| **Total** | **~$0** | **<$5/month** |

## 📁 Project Structure
```
WinterWarden/
├── backend/           # Serverless Framework API
│   ├── src/
│   │   ├── functions/ # 6 Lambda handlers
│   │   ├── utils/     # DynamoDB, Bedrock, SNS, responses
│   │   └── types/     # TypeScript interfaces
│   ├── serverless.yml
│   └── package.json
├── client/            # React + TypeScript + Vite
│   ├── src/
│   │   ├── components/ # Reusable UI
│   │   ├── pages/      # Dashboard, Map, Check-ins, Resources, Profile
│   │   ├── hooks/      # Custom React hooks
│   │   ├── services/   # API client
│   │   └── utils/      # Map helpers, formatters
│   ├── amplify-config.ts
│   └── package.json
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── DEPLOYMENT.md
│   ├── DEMO_SCRIPT.md
│   └── JUDGE_SUBMISSION.md
└── README.md
```

## 🎖️ Hackathon Submission
- **Repository:** https://github.com/Neel444-create/AWS-WinterHacks_Neel
- **Live Demo:** [Deployed Amplify URL]
- **Team:** Solo (Neel Prajapati)
- **Theme:** Winter + AWS services
- **Category:** Social Impact / Community Resilience

## 📄 License
MIT License — see [LICENSE](LICENSE)

---

*Built for AWS Winter Hacks 2026 by [Neel Prajapati](https://github.com/Neel444-create).*