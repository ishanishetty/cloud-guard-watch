/**
 * Backend API Configuration
 * 
 * Replace this placeholder with your actual backend API URL.
 * The backend should accept POST requests with IAM event JSON
 * and return analysis results.
 */
export const API_URL = "https://iam-anomaly-worker.jananisrikanth37.workers.dev/";

/**
 * Sample event for testing the analyzer
 */
export const SAMPLE_EVENT = {
  eventVersion: "1.08",
  userIdentity: {
    type: "IAMUser",
    principalId: "AIDACKCEVSQ6C2EXAMPLE",
    arn: "arn:aws:iam::123456789012:user/example-user",
    accountId: "123456789012",
    userName: "example-user",
  },
  eventTime: new Date().toISOString(),
  eventSource: "iam.amazonaws.com",
  eventName: "CreateUser",
  awsRegion: "us-east-1",
  sourceIPAddress: "203.0.113.0",
  userAgent: "aws-cli/2.0.0",
  requestParameters: {
    userName: "new-user",
    path: "/",
  },
  responseElements: {
    user: {
      path: "/",
      userName: "new-user",
      userId: "AIDACKCEVSQ6C2EXAMPLE",
      arn: "arn:aws:iam::123456789012:user/new-user",
      createDate: new Date().toISOString(),
    },
  },
};


