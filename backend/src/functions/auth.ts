
import { APIGatewayProxyHandler } from "aws-lambda";
import {
  CognitoIdentityProviderClient,
  AdminCreateUserCommand,
  AdminSetUserPasswordCommand,
  AdminInitiateAuthCommand,
} from "@aws-sdk/client-cognito-identity-provider";

import { docClient, uuid } from "../utils/dynamodb";
import { PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { success, error } from "../utils/responses";

const cognito = new CognitoIdentityProviderClient({
  region: "us-west-2",
});

const USER_POOL_ID = process.env.COGNITO_USER_POOL_ID!;
const CLIENT_ID = process.env.COGNITO_CLIENT_ID!;

export const signup: APIGatewayProxyHandler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { name, email, password, phone, role, latitude, longitude } = body;

    if (!name || !email || !password || !role) {
      return error("name, email, password and role are required", 400);
    }

    if (!["volunteer", "vulnerable"].includes(role)) {
      return error("Invalid role", 400);
    }

    if (password.length < 8) {
      return error("Password must contain at least 8 characters", 400);
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const attributes = [
      { Name: "email", Value: normalizedEmail },
      { Name: "name", Value: name },
    ];

    if (phone && String(phone).trim()) {
      attributes.push({
        Name: "phone_number",
        Value: String(phone).trim(),
      });
    }

    await cognito.send(
      new AdminCreateUserCommand({
        UserPoolId: USER_POOL_ID,
        Username: normalizedEmail,
        UserAttributes: attributes,
        TemporaryPassword: password,
        MessageAction: "SUPPRESS",
      })
    );

    await cognito.send(
      new AdminSetUserPasswordCommand({
        UserPoolId: USER_POOL_ID,
        Username: normalizedEmail,
        Password: password,
        Permanent: true,
      })
    );

    const userId = normalizedEmail;

    await docClient.send(
      new PutCommand({
        TableName: process.env.USERS_TABLE!,
        Item: {
          userId,
          email: normalizedEmail,
          name,
          phone: phone || "",
          role,
          latitude: latitude ?? null,
          longitude: longitude ?? null,
          createdAt: new Date().toISOString(),
          lastCheckin: null,
          status: "active",
        },
        ConditionExpression: "attribute_not_exists(userId)",
      })
    );

    return success(
      { userId, message: "Account created successfully" },
      201
    );
  } catch (err: any) {
    console.error("Signup error:", err);

    if (err.name === "UsernameExistsException") {
      return error("An account with this email already exists", 409);
    }

    if (err.name === "ConditionalCheckFailedException") {
      return error("An account with this email already exists", 409);
    }

    return error(err.message || "Signup failed", 500);
  }
};

export const login: APIGatewayProxyHandler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { email, password } = body;

    if (!email || !password) {
      return error("Email and password are required", 400);
    }

    const authResult = await cognito.send(
      new AdminInitiateAuthCommand({
        UserPoolId: USER_POOL_ID,
        ClientId: CLIENT_ID,
        AuthFlow: "ADMIN_USER_PASSWORD_AUTH",
        AuthParameters: {
          USERNAME: String(email).trim().toLowerCase(),
          PASSWORD: password,
        },
      })
    );

    if (!authResult.AuthenticationResult?.IdToken) {
      return error(
        "Login requires an additional authentication step",
        401
      );
    }

    return success({
      accessToken: authResult.AuthenticationResult.AccessToken,
      idToken: authResult.AuthenticationResult.IdToken,
      refreshToken: authResult.AuthenticationResult.RefreshToken,
      expiresIn: authResult.AuthenticationResult.ExpiresIn,
    });
  } catch (err: any) {
    console.error("Login error:", err);
    return error("Invalid email or password", 401);
  }
};

export const getProfile: APIGatewayProxyHandler = async (event) => {
  try {
    const claims = event.requestContext?.authorizer?.claims || {};
    const email = claims.email || claims["cognito:username"];

    if (!email) {
      return error("Unauthorized", 401);
    }

    const result = await docClient.send(
      new GetCommand({
        TableName: process.env.USERS_TABLE!,
        Key: { userId: email },
      })
    );

    if (!result.Item) {
      return error("Profile not found", 404);
    }

    return success(result.Item);
  } catch (err: any) {
    console.error("Profile error:", err);
    return error("Failed to get profile", 500);
  }
};
