// Auth functions: signup, login, getProfile
import { APIGatewayProxyHandler } from "aws-lambda";
import { CognitoIdentityProviderClient, AdminCreateUserCommand, AdminSetUserPasswordCommand, AdminGetUserCommand } from "@aws-sdk/client-cognito-identity-provider";
import { docClient, uuid } from "../utils/dynamodb";
import { PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { success, error, corsHeaders } from "../utils/responses";

const cognito = new CognitoIdentityProviderClient({ region: "us-west-2" });
const USER_POOL_ID = process.env.COGNITO_USER_POOL_ID!;
const CLIENT_ID = process.env.COGNITO_CLIENT_ID!;

// Accept existing users or create new ones
export const signup: APIGatewayProxyHandler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { name, email, phone, role, latitude, longitude } = body;

    if (!name || !email || !role || !["volunteer", "vulnerable"].includes(role)) {
      return error("name, email, role (volunteer|vulnerable) required", 400);
    }

    const userId = email; // Use email as userId for simplicity
    const tempPassword = "TempPass123!";

    try {
      await cognito.send(new AdminCreateUserCommand({
        UserPoolId: USER_POOL_ID,
        Username: email,
        UserAttributes: [
          { Name: "email", Value: email },
          { Name: "email_verified", Value: "true" },
          { Name: "phone_number", Value: phone || "" },
          { Name: "custom:role", Value: role },
          { Name: "name", Value: name },
        ],
        TemporaryPassword: tempPassword,
        MessageAction: "SUPPRESS",
      }));
    } catch (e: any) {
      if (e.name !== "UsernameExistsException") throw e;
    }

    await cognito.send(new AdminSetUserPasswordCommand({
      UserPoolId: USER_POOL_ID,
      Username: email,
      Password: tempPassword,
      Permanent: false,
    }));

    await docClient.send(new PutCommand({
      TableName: process.env.USERS_TABLE!,
      Item: {
        userId,
        email,
        name,
        phone: phone || "",
        role,
        latitude: latitude || null,
        longitude: longitude || null,
        createdAt: new Date().toISOString(),
        lastCheckin: null,
        status: "active",
      },
    }));

    return success({ userId, message: "User created successfully. Use temp password on first login." }, 201);
  } catch (err: any) {
    return error(err.message || "Signup failed", 500);
  }
};

export const login: APIGatewayProxyHandler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { email, password } = body;

    const authResult = await cognito.send(new AdminInitiateAuthCommand({
      UserPoolId: USER_POOL_ID,
      ClientId: CLIENT_ID,
      AuthFlow: "ADMIN_USER_PASSWORD_AUTH",
      AuthParameters: { USERNAME: email, PASSWORD: password },
    }));

    return success({
      accessToken: authResult.AuthenticationResult?.AccessToken,
      idToken: authResult.AuthenticationResult?.IdToken,
      refreshToken: authResult.AuthenticationResult?.RefreshToken,
      expiresIn: authResult.AuthenticationResult?.ExpiresIn,
    });
  } catch (err: any) {
    return error("Invalid credentials", 401);
  }
};

export const getProfile: APIGatewayProxyHandler = async (event) => {
  try {
    const claims = event.requestContext?.authorizer?.claims || {};
    const email = claims.email || claims["cognito:username"];
    if (!email) return error("Unauthorized", 401);

    const result = await docClient.send(new GetCommand({
      TableName: process.env.USERS_TABLE!,
      Key: { userId: email },
    }));

    if (!result.Item) return error("Profile not found", 404);
    return success(result.Item);
  } catch (err: any) {
    return error(err.message || "Failed to get profile", 500);
  }
};