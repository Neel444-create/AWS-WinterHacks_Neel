# Demo Script — WinterWarden (2 minutes)

## Introduction (15 seconds)
"WinterWarden is an AI-powered community resilience platform for winter emergencies. Vulnerable residents register their location, and volunteers check on them daily. Our serverless system uses Amazon Cognito for auth, DynamoDB for data, Amazon Bedrock (Claude Haiku) to generate personalized wellness call scripts, and Amazon SNS to alert volunteers when someone hasn't checked in."

## Setup (15 seconds)
1. Go to the deployed Amplify URL
2. Sign up as a **volunteer** (name: Alex, email: alex@example.com, role: volunteer)
3. Sign up as a **vulnerable** user (name: Mrs. Gupta, email: gupta@example.com, role: vulnerable, location: Seattle)

## Core Features (60 seconds)

### 1. Map View
- Show the map with all users' locations
- Vulnerable users are red pins; volunteers are green pins
- Hover over pins to see name and last check-in status

### 2. Volunteer Check-in (30 seconds)
- Volunteer dashboard lists vulnerable residents
- Click "Check In" on a resident (Mrs. Gupta)
- Modal opens; enter response: "I'm okay, but it's very cold in my home"
- Click "Generate Care Call Script"
- AI generates a warm call script via Bedrock: "Hello Mrs. Gupta, this is WinterWarden checking in..."

### 3. AI Risk Analysis (30 seconds)
- Enter a concerning response: "I'm fine but I haven't eaten anything all day"
- Submit → Backend analyzes via Bedrock
- Risk level: HIGH → System flags for urgent follow-up
- Alert banner appears: "⚠️ High risk detected for Mrs. Gupta"

### 4. Resources (15 seconds)
- Show available resources: blankets, food, medicine
- Filter by type (blankets, food, medicine)
- Claim a resource (mock action)

### 5. Daily Check-in Reminder (15 seconds)
- Show EventBridge scheduled rule that runs at 9 AM daily
- Vulnerable users without today's check-in trigger SNS alert to volunteers
- "⚠️ WinterWarden Alert: Mrs. Gupta hasn't checked in today"

## Impact & Close (15 seconds)
"This serverless system costs under $5/month using free tier. It scales to any community. Top 10 finishers receive fast-track interviews at Amazon. Let's connect."

## Key AWS Services (30 seconds)
- Cognito: secure authentication with custom role attribute
- Lambda: serverless compute for auth, check-ins, AI, alerts
- API Gateway: REST API with Cognito authorizer
- DynamoDB: NoSQL database with GSIs for fast queries
- Bedrock: Claude Haiku for AI call scripts and risk analysis
- SNS: SMS/email alerts for missed check-ins
- Amplify: hosting, CI/CD, custom domain

## Backup Slides (Optional)
- Architecture diagram
- Cost breakdown
- Security measures
- Technology justification

## Key Metrics to Show
- Number of users registered
- Number of check-ins completed
- Resources available
- Alerts triggered (missed check-ins)
- AI calls generated
- Risk analyses performed

## Demo Data
Pre-register these users:
1. Volunteer: Alex (volunteer), location in Seattle
2. Vulnerable: Mrs. Gupta (vulnerable), location near Alex
3. Vulnerable: Mr. Chen (vulnerable), location near Alex

Resources:
- Blankets (5), Food (3), Medicine (1)