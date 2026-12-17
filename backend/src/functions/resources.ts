// Resource functions: create, list
import { APIGatewayProxyHandler } from "aws-lambda";
import { docClient, uuid } from "../utils/dynamodb";
import { PutCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { success, error } from "../utils/responses";

export const create: APIGatewayProxyHandler = async (event) => {
  try {
    const claims = event.requestContext?.authorizer?.claims || {};
    const userId = claims.email || claims["cognito:username"];
    if (!userId) return error("Unauthorized", 401);

    const body = JSON.parse(event.body || "{}");
    const { type, description, quantity, latitude, longitude, expiryHours } = body;

    if (!type || !description) {
      return error("type and description required", 400);
    }

    const resourceId = uuid();
    const expiry = new Date(Date.now() + (expiryHours || 24) * 3600 * 1000).toISOString();

    await docClient.send(new PutCommand({
      TableName: process.env.RESOURCES_TABLE!,
      Item: {
        resourceId,
        type,
        description,
        quantity: quantity || 1,
        latitude,
        longitude,
        postedBy: userId,
        claimedBy: null,
        expiry,
        status: "available",
        createdAt: new Date().toISOString(),
      },
    }));

    return success({ resourceId }, 201);
  } catch (err: any) {
    return error(err.message || "Failed to create resource", 500);
  }
};

export const list: APIGatewayProxyHandler = async (event) => {
  try {
    const result = await docClient.send(new ScanCommand({
      TableName: process.env.RESOURCES_TABLE!,
      FilterExpression: "#status = :avail AND expiry > :now",
      ExpressionAttributeNames: { "#status": "status" },
      ExpressionAttributeValues: { ":avail": "available", ":now": new Date().toISOString() },
      Limit: 100,
    }));

    return success(result.Items || []);
  } catch (err: any) {
    return error(err.message || "Failed to list resources", 500);
  }
};