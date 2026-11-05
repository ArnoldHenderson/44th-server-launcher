import dgram from "node:dgram";

export interface A2SInfo {
  name: string;
  map: string;
  game: string;
  players: number;
  maxPlayers: number;
}

const HEADER = Buffer.from([0xff, 0xff, 0xff, 0xff]);
const REQUEST = Buffer.concat([
  HEADER,
  Buffer.from([0x54]),
  Buffer.from("Source Engine Query\0", "latin1"),
]);

function readString(buf: Buffer, offset: number): [string, number] {
  const end = buf.indexOf(0, offset);
  return [buf.toString("utf8", offset, end), end + 1];
}

function parseInfo(buf: Buffer): A2SInfo {
  // Skip header (4 bytes), response type (0x49) and protocol (1 byte)
  let offset = 6;
  let name: string, map: string, folder: string, game: string;
  [name, offset] = readString(buf, offset);
  [map, offset] = readString(buf, offset);
  [folder, offset] = readString(buf, offset);
  [game, offset] = readString(buf, offset);
  offset += 2; // Steam app id
  return {
    name,
    map,
    game,
    players: buf.readUInt8(offset),
    maxPlayers: buf.readUInt8(offset + 1),
  };
}

/** Sends an A2S_INFO query over UDP. Rejects on timeout or socket error. */
export function queryA2SInfo(
  host: string,
  port: number,
  timeoutMs = 3000,
): Promise<A2SInfo> {
  return new Promise((resolve, reject) => {
    const socket = dgram.createSocket("udp4");
    let settled = false;

    const finish = (err: Error | null, info?: A2SInfo) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      socket.close();
      if (err) reject(err);
      else resolve(info!);
    };

    const timer = setTimeout(
      () => finish(new Error(`A2S query timed out for ${host}:${port}`)),
      timeoutMs,
    );

    socket.on("error", (err) => finish(err));
    socket.on("message", (msg) => {
      if (!msg.subarray(0, 4).equals(HEADER)) return;
      const type = msg[4];

      if (type === 0x41) {
        // Challenge: resend the request with the challenge appended
        const challenge = msg.subarray(5, 9);
        socket.send(Buffer.concat([REQUEST, challenge]), port, host);
      } else if (type === 0x49) {
        try {
          finish(null, parseInfo(msg));
        } catch (e) {
          finish(e as Error);
        }
      }
    });

    socket.send(REQUEST, port, host, (err) => {
      if (err) finish(err);
    });
  });
}
