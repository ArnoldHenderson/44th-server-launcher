// Fetch the names and values of HOLDFAST_CONFIG_ environment variables set
/*
  Usage:
    const configs = fetchHFConfigNamesAndValues()
    const amount = fetchHFConfigAmount(); // number of HOLDFAST_CONFIG_ environment variables set

    const names = Object.keys(configs);    // just the variable names
    const files = Object.values(configs);  // just the values
*/

export const fetchHFConfigNamesAndValues = (
  prefix = "HOLDFAST_CONFIG_",
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(process.env).filter(
      (entry): entry is [string, string] =>
        entry[0].includes(prefix) && !!entry[1],
    ),
  );

// Fetch the number of HOLDFAST_CONFIG_ environment variables set
export const fetchHFConfigAmount = (prefix = "HOLDFAST_CONFIG_"): number =>
  Object.entries(process.env).filter(
    (entry): entry is [string, string] =>
      entry[0].includes(prefix) && !!entry[1],
  ).length;
