export function getPort() {
  const rawPort = process.env.PORT;

  if (rawPort === undefined || rawPort.trim() === "") {
    return 3000;
  }

  const parsedPort = Number(rawPort);

  if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
    throw new Error(
      `Invalid PORT value "${rawPort}". Please provide an integer between 1 and 65535.`
    );
  }

  return parsedPort;
}