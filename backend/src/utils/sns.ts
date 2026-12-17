// SNS utilities for alert notifications
import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";

const sns = new SNSClient({ region: "us-west-2" });

export async function sendAlert(
  message: string,
  subject: string = "WinterWarden Alert",
  topicArn?: string
) {
  if (!topicArn) return { error: "No SNS topic configured" };
  return sns.send(new PublishCommand({
    TopicArn: topicArn,
    Message: message,
    Subject: subject,
  }));
}

export async function sendSMS(phoneNumber: string, message: string) {
  return sns.send(new PublishCommand({
    PhoneNumber: phoneNumber,
    Message: message,
    MessageAttributes: {
      "AWS.SNS.SMS.SenderID": { StringValue: "WINWARD", DataType: "String" },
      "AWS.SNS.SMS.SMSType": { StringValue: "Promotional", DataType: "String" },
    },
  }));
}