/**
 * Backend API Configuration
 * 
 * Replace this placeholder with your actual backend API URL.
 * The backend should accept POST requests with IAM event JSON
 * and return analysis results.
 */
export const API_URL = "BACKEND_API_URL_PLACEHOLDER";

/**
 * Sample event for testing the analyzer
 */
export const SAMPLE_EVENT = {
  eventVersion: "1.08",
  userIdentity: {
    type: "IAMUser",
    principalId: "AIDAEXAMPLE123456",
    arn: "arn:aws:iam::123456789012:user/admin-user",
    accountId: "123456789012",
    accessKeyId: "AKIAIOSFODNN7EXAMPLE",
    userName: "admin-user"
  },
  eventTime: new Date().toISOString(),
  eventSource: "iam.amazonaws.com",
  eventName: "CreateAccessKey",
  awsRegion: "us-east-1",
  sourceIPAddress: "203.0.113.50",
  userAgent: "aws-cli/2.0.0 Python/3.8.0",
  requestParameters: {
    userName: "new-service-account"
  },
  responseElements: {
    accessKey: {
      accessKeyId: "AKIAIOSFODNN7EXAMPLE",
      status: "Active",
      userName: "new-service-account"
    }
  }
};
