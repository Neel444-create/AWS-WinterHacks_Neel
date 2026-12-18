// DynamoDB utility helpers for WinterWarden backend
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "us-west-2" });
export const docClient = DynamoDBDocumentClient.from(client);

export const TABLES = {
  USERS: process.env.USERS_TABLE!,
  CHECKINS: process.env.CHECKINS_TABLE!,
  RESOURCES: process.env.RESOURCES_TABLE!,
  MATCHES: process.env.MATCHES_TABLE!,
};

// Generic create
export async function createItem(table: string, item: any) {
  await docClient.send(new PutCommand({ TableName: table, Item: item }));
  return item;
}

// Generic get by key
export async function getItem(table: string, key: Record<string, any>) {
  return docClient.send(new GetCommand({ TableName: table, Key: key }));
}

// Query with GSIs
export async function queryItems(table: string, indexName: string, keyConditionExpression: string, expressionAttributeValues: any) {
  return docClient.send(
    new QueryCommand({
      TableName: table,
      IndexName: indexName,
      KeyConditionExpression: keyConditionExpression,
      ExpressionAttributeValues: expressionAttributeValues,
    })
  );
}

// Scan with filter
export async function scanItems(table: string, filterExpression: string, expressionAttributeNames: any, expressionAttributeValues: any, limit = 100) {
  return docClient.send(
    new ScanCommand({
      TableName: table,
      FilterExpression: filterExpression,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      Limit: limit,
    })
  );
}

// Update item
export async function updateItem(table: string, key: Record<string, any>, updateExpression: string, expressionAttributeValues: any) {
  return docClient.send(
    new UpdateCommand({
      TableName: table,
      Key: key,
      UpdateExpression: updateExpression,
      ExpressionAttributeValues: expressionAttributeValues,
    })
  );
}

// UUID helper
export const uuid = () => {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
};
