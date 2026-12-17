// Amplify configuration - update with your deployed values
import { Amplify } from "aws-amplify";

const amplifyConfig = {
  Auth: {
    Cognito: {
      userPoolId: "YOUR_USER_POOL_ID",
      userPoolClientId: "YOUR_CLIENT_ID",
      region: "us-west-2",
    },
  },
  API: {
    REST: {
      "winterwarden-api": {
        endpoint: "YOUR_API_GATEWAY_URL",
        region: "us-west-2",
      },
    },
  },
};

export default amplifyConfig;