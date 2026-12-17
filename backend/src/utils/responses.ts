// Response utilities for API Gateway
export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Access-Control-Allow-Methods": "OPTIONS,POST,GET,PUT,DELETE",
};

export const success = (body: any, status = 200) => ({
  statusCode: status,
  headers: corsHeaders,
  body: JSON.stringify(body),
});

export const error = (message: string, status = 500) => ({
  statusCode: status,
  headers: corsHeaders,
  body: JSON.stringify({ error: message }),
});

// Validation helpers
export const validateBody = (body: any, required: string[]) => {
  const missing = required.filter((field) => !body?.[field]);
  if (missing.length > 0) {
    return { valid: false, error: `Missing required fields: ${missing.join(", ")}` };
  }
  return { valid: true };
};