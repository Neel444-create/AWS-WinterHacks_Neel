
// Scheduled functions: daily check-in trigger
import { docClient } from "../utils/dynamodb";
import {
  ScanCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";

const sns = new SNSClient({ region: "us-west-2" });

export const dailyCheckin = async (event: any) => {
  try {
    const usersResult = await docClient.send(
      new ScanCommand({
        TableName: process.env.USERS_TABLE!,
        FilterExpression: "#role = :vuln AND #status = :active",
        ExpressionAttributeNames: {
          "#role": "role",
          "#status": "status",
        },
        ExpressionAttributeValues: {
          ":vuln": "vulnerable",
          ":active": "active",
        },
      })
    );

    const today = new Date().toISOString().split("T")[0];
    let notified = 0;

    for (const user of usersResult.Items || []) {
      const checkins = await docClient.send(
        new QueryCommand({
          TableName: process.env.CHECKINS_TABLE!,
          IndexName: "UserTimeIndex",
          KeyConditionExpression: "userId = :uid AND begins_with(#ts, :today)",
          ExpressionAttributeNames: {
            "#ts": "timestamp",
          },
          ExpressionAttributeValues: {
            ":uid": user.userId,
            ":today": today,
          },
          Limit: 1,
        })
      );

      if (!checkins.Items?.length) {
        const volunteers = await docClient.send(
          new ScanCommand({
            TableName: process.env.USERS_TABLE!,
            FilterExpression: "#role = :vol AND #status = :active",
            ExpressionAttributeNames: {
              "#role": "role",
              "#status": "status",
            },
            ExpressionAttributeValues: {
              ":vol": "volunteer",
              ":active": "active",
            },
            Limit: 5,
          })
        );

        for (const vol of volunteers.Items || []) {
          await sns.send(
            new PublishCommand({
              TopicArn: process.env.ALERTS_TOPIC_ARN,
              Message: `WinterWarden Alert: ${user.name} (${user.phone}) hasn't checked in today. Please check on them.`,
              Subject: "WinterWarden: Daily Check-in Missed",
            })
          );
          notified++;
        }
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: `Notified ${notified} volunteers`,
      }),
    };
  } catch (err: any) {
    console.error("Daily check-in error:", err);

    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
