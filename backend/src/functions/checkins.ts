// Check-in functions: create, list
import { APIGatewayProxyHandler } from "aws-lambda";
import { docClient, uuid } from "../utils/dynamodb";
import {
  PutCommand,
  QueryCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { success, error } from "../utils/responses";

export const create: APIGatewayProxyHandler = async (event) => {
  try {
    const claims = event.requestContext?.authorizer?.claims || {};
    const userId = claims.email || claims["cognito:username"];
    if (!userId) return error("Unauthorized", 401);

    const body = JSON.parse(event.body || "{}");
    const { vulnerableUserId, response, resourceNeed, aiSummary } = body;

    const checkinId = uuid();
    const timestamp = new Date().toISOString();

    await docClient.send(new PutCommand({
      TableName: process.env.CHECKINS_TABLE!,
      Item: {
        checkinId,
        userId, // volunteer who performed check-in
        vulnerableUserId: vulnerableUserId || userId,
        timestamp,
        response: response || "",
        resourceNeed: resourceNeed || null,
        aiSummary: aiSummary || null,
        createdAt: timestamp,
      },
    }));

    // Update user's lastCheckin
    await docClient.send(new UpdateCommand({
      TableName: process.env.USERS_TABLE!,
      Key: { userId: vulnerableUserId || userId },
      UpdateExpression: "SET lastCheckin = :ts",
      ExpressionAttributeValues: { ":ts": timestamp },
    }));

    return success({ checkinId, message: "Check-in recorded" }, 201);
  } catch (err: any) {
    return error(err.message || "Failed to create check-in", 500);
  }
};

export const list: APIGatewayProxyHandler = async (event) => {
  try {
    const claims = event.requestContext?.authorizer?.claims || {};
    const userId = claims.email || claims["cognito:username"];
    if (!userId) return error("Unauthorized", 401);

    const result = await docClient.send(new QueryCommand({
      TableName: process.env.CHECKINS_TABLE!,
      IndexName: "UserTimeIndex",
      KeyConditionExpression: "userId = :uid",
      ExpressionAttributeValues: { ":uid": userId },
      ScanIndexForward: false,
      Limit: 50,
    }));

    return success(result.Items || []);
  } catch (err: any) {
    return error(err.message || "Failed to list check-ins", 500);
  }
};