import { Logger } from "commandkit/logger";

export async function getRequest(
  url: string,
  serverUUID: string,
  endpoint: string,
  apiToken: string,
) {
  if (!url) throw new Error("API URL is not defined");
  if (!serverUUID) throw new Error("Server UUID is not defined");
  if (!endpoint) throw new Error("Endpoint is not defined");
  if (!apiToken) throw new Error("Token is not defined");

  Logger.debug(`Making GET request to ${url}${serverUUID}${endpoint}`);

  try {
    const response = await fetch(`${url}${serverUUID}${endpoint}`, {
      headers: {
        Authorization: `Bearer ${apiToken}`,
      },
    });
    if (!response.ok) {
      throw new Error(`GET request failed with status ${response.status}`);
    }

    if (response.ok) {
      Logger.info(
        `[REST] GET request to ${url}${serverUUID}${endpoint} succeeded with status ${response.status}`,
      );
    }
    return await response.json();
  } catch (error) {
    Logger.error(
      `Error making GET request to ${url}${serverUUID}${endpoint}: ${error}`,
    );
    throw error;
  }
}
