import { Logger } from "commandkit/logger";

export default async function getPsgRequest(
  url: string,
  serverUUID: string,
  endpoint: string,
  apiToken: string,
) {
  if (!url) throw new Error("PSG_API_URL is not defined");
  if (!serverUUID) throw new Error("Server UUID is not defined");
  if (!endpoint) throw new Error("Endpoint is not defined");
  if (!apiToken) throw new Error("Token is not defined");

  Logger.debug(`Making request to ${url}$${serverUUID}${endpoint}`);

  try {
    const response = await fetch(`${url}${serverUUID}${endpoint}`, {
      headers: {
        Authorization: `Bearer ${apiToken}`,
      },
    });
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    if (response.ok) {
      Logger.info(
        `[REST] Request to ${url}${serverUUID}${endpoint} succeeded with status ${response.status}`,
      );
    }
    return await response.json();
  } catch (error) {
    Logger.error(
      `Error making request to ${url}${serverUUID}${endpoint}: ${error}`,
    );
    throw error;
  }
}
