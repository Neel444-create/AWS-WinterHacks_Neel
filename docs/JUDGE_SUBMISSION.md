# Judge Submission Guide — WinterWarden

## Submission Requirements

### 1. GitHub Repository
- **Required:** Private or public repo with complete code
- **Branch:** `main` with latest implementation
- **README:** Must exist and reference this project
- **License:** Included (MIT or Apache 2.0)

### 2. Live Demo URL
- **Required:** Amplify Hosting URL
- **Format:** `https://{app-id}.amplifyapp.com`
- **Must be functional:** Auth, check-ins, map, and AI features work

### 3. Judge Presentation
- **File:** `docs/DEMO_SCRIPT.md` (already included)
- **Duration:** 2-minute live demo + 1-minute Q&A
- **Focus areas:** Problem, solution, AWS usage, impact, scalability

### 4. Backend Repository
- **Required:** Complete Serverless Framework backend
- **Location:** `backend/` directory
- **Deployed:** All Lambda functions working in us-west-2

### 5. Submission Form (when announced)
- GitHub repo URL
- Live demo URL
- Team name/individual name
- Project name: WinterWarden
- One-sentence pitch

---

## What Judges Will Evaluate

| Category | Weight | What They Look For |
|----------|--------|-------------------|
| **Problem Fit** | 25% | Clear winter-themed problem; social impact; relatable scenario |
| **AWS Usage** | 25% | Number of AWS services used; proper integration; serverless best practices; cost efficiency |
| **Technical Implementation** | 20% | Code quality; error handling; security; scalability; testing |
| **AI/Innovation** | 15% | Bedrock integration quality; prompt engineering; risk analysis usefulness; wellness script relevance |
| **User Experience** | 15% | Frontend polish; ease of use; map functionality; check-in flow; mobile responsiveness |

---

## Scoring Checklist (Self-Assessment Before Submission)

### AWS Services Checklist
- [ ] Cognito User Pools with custom `custom:role` attribute
- [ ] API Gateway with Cognito authorizer
- [ ] DynamoDB tables with GSIs
- [ ] Lambda functions (6+ functions)
- [ ] EventBridge scheduled trigger
- [ ] Bedrock Claude Haiku integration
- [ ] SNS alerts for missed check-ins
- [ ] Amplify frontend hosting
- [ ] Free tier / PAY_PER_REQUEST cost model

### Feature Checklist
- [ ] User signup / login (volunteer + vulnerable roles)
- [ ] Map showing nearby residents
- [ ] Check-in submission with text response
- [ ] AI-generated wellness call script
- [ ] Risk analysis (low/medium/high)
- [ ] Resources listing
- [ ] Daily check-in reminder

### Demo Readiness Checklist
- [ ] GitHub repo accessible (link in submission form)
- [ ] Amplify live URL functional
- [ ] Can signup/login as both roles
- [ ] Map loads and shows user pins
- [ ] Check-in flow works end-to-end
- [ ] AI wellness script generates without errors
- [ ] Risk analysis returns valid JSON
- [ ] No 500 errors in demo flow
- [ ] Clear README.md in repo

---

## Submission Tips

### ✅ Do:
1. **Test the full flow** before submitting: signup → check-in → AI → risk analysis → alerts
2. **Show AWS services** in your demo: point to CloudWatch, DynamoDB console, Bedrock usage
3. **Highlight cost efficiency**: mention PAY_PER_REQUEST, <$5/month production cost
4. **Mention scalability**: serverless means no ops, auto-scales to any community size
5. **Show the "human" element**: AI wellness scripts are warm and empathetic
6. **Reference the Winter theme**: cold waves, elderly isolation, festive season connection

### ❌ Don't:
1. Leave any Lambda function throwing 500 errors
2. Forget to configure Cognito custom attributes (`custom:role`)
3. Use hardcoded credentials or non-serverless patterns
4. Submit without testing the AI endpoints
5. Omit the live demo URL
6. Forget to add `.gitignore` (no `.env`, `node_modules`, `.aws/`)

---

## Final Checklist Before Submission

```
□ GitHub repo pushed with all code (backend/, client/, docs/)
□ Live Amplify URL deployed and functional
□ All API endpoints tested (curl / Postman)
□ Auth works for both volunteer and vulnerable roles
□ Map shows user locations (manually set in DynamoDB)
□ Check-in flow: submit → stored in DynamoDB → displayed
□ AI wellness call script: Bedrock integration working
□ Risk analysis: returns {riskLevel, summary, actionNeeded} JSON
□ Resources: list and create working
□ Daily scheduled trigger: EventBridge configured
□ SNS alerts: configured (may need real topic ARN)
□ README.md includes project description + AWS services used
□ DEMO_SCRIPT.md reviewed and rehearsed (2 min)
□ Judge submission form data prepared
```

---

## Contact & Support
- **GitHub:** https://github.com/Neel444-create/AWS-WinterHacks_Neel
- **AWS Builder Center:** https://aws.amazon.com/builder/
- **Winter Hacks:** WeMakeDevs.org winter hackathon