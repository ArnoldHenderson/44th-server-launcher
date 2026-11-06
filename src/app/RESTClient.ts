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

export async function postRequest(
  url: string,
  serverUUID: string,
  endpoint: string,
  apiToken: string,
  body: any,
) {
  if (!url) throw new Error("API URL is not defined");
  if (!serverUUID) throw new Error("Server UUID is not defined");
  if (!endpoint) throw new Error("Endpoint is not defined");
  if (!apiToken) throw new Error("Token is not defined");
  if (!body) throw new Error("Request body is not defined");

  Logger.debug(`Making POST request to ${url}${serverUUID}${endpoint}`);
  Logger.debug(`POST request body: ${JSON.stringify(body)}`);

  try {
    let response = await fetch(`${url}${serverUUID}${endpoint}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      redirect: "manual",
    });

    // Handle 307 redirects
    if (response.status === 307) {
      const redirectUrl = (await response.json()).attributes.url;
      Logger.info(`Following redirect to ${redirectUrl}`);
      response = await fetch(redirectUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
    }

    const responseText = await response.text();
    Logger.debug(`POST response: ${responseText}`);

    if (!response.ok) {
      throw new Error(
        `POST request failed with status ${response.status}: ${responseText}`,
      );
    }

    if (response.ok) {
      Logger.info(
        `[REST] POST request to ${url}${serverUUID}${endpoint} succeeded with status ${response.status}`,
      );
    }
    return responseText ? JSON.parse(responseText) : {};
  } catch (error) {
    Logger.error(
      `Error making POST request to ${url}${serverUUID}${endpoint}: ${error}`,
    );
    throw error;
  }
}

export async function putRequest(
  url: string,
  serverUUID: string,
  endpoint: string,
  apiToken: string,
  body: any,
) {
  if (!url) throw new Error("API URL is not defined");
  if (!serverUUID) throw new Error("Server UUID is not defined");
  if (!endpoint) throw new Error("Endpoint is not defined");
  if (!apiToken) throw new Error("Token is not defined");
  if (!body) throw new Error("Request body is not defined");

  Logger.debug(`Making PUT request to ${url}${serverUUID}${endpoint}`);
  Logger.debug(`PUT request body: ${JSON.stringify(body)}`);

  try {
    const response = await fetch(`${url}${serverUUID}${endpoint}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      redirect: "manual",
    });

    const responseText = await response.text();
    Logger.debug(`PUT response: ${responseText}`);

    if (!response.ok) {
      throw new Error(
        `PUT request failed with status ${response.status}: ${responseText}`,
      );
    }

    if (response.ok) {
      Logger.info(
        `[REST] PUT request to ${url}${serverUUID}${endpoint} succeeded with status ${response.status}`,
      );
    }
    return responseText ? JSON.parse(responseText) : {};
  } catch (error) {
    Logger.error(
      `Error making PUT request to ${url}${serverUUID}${endpoint}: ${error}`,
    );
    throw error;
  }
}

// DELETE is not required for this client
