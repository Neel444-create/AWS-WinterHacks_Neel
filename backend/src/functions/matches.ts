// Matching functions: list vulnerable, list volunteers
import { APIGatewayProxyHandler } from "aws-lambda";
import { docClient } from "../utils/dynamodb";
import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { success, error } from "../utils/responses";

export const listVulnerable: APIGatewayProxyHandler = async (event) => {
  try {
    const result = await docClient.send(new QueryCommand({
      TableName: process.env.USERS_TABLE!,
      IndexName: "RoleIndex",
      KeyConditionExpression: "#userRole = :role",
      ExpressionAttributeNames: { "#userRole": "role" },
      ExpressionAttributeValues: { ":role": "vulnerable" },
      Limit: 100,
    }));

    return success(result.Items || []);
  } catch (err: any) {
    return error(err.message || "Failed to list vulnerable users", 500);
  }
};

export const listVolunteers: APIGatewayProxyHandler = async (event) => {
  try {
    const result = await docClient.send(new QueryCommand({
      TableName: process.env.USERS_TABLE!,
      IndexName: "RoleIndex",
      KeyConditionExpression: "#userRole = :role",
      ExpressionAttributeNames: { "#userRole": "role" },
      ExpressionAttributeValues: { ":role": "volunteer" },
      Limit: 100,
    }));

    return success(result.Items || []);
  } catch (err: any) {
    return error(err.message || "Failed to list volunteers", 500);
  }
};
