export function json(statusCode, bodyObj) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      // same-origin on Netlify, but this doesn't hurt:
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    },
    body: JSON.stringify(bodyObj),
  };
}

export function isOptions(event) {
  return event.httpMethod === "OPTIONS";
}
