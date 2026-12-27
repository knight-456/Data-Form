import { EventEmitter } from "node:events";

export interface OrgRealtimeEvent {
  type:
    | "task.created"
    | "task.updated"
    | "task.deleted"
    | "document.created"
    | "document.updated"
    | "document.deleted";
  orgId: string;
  actorId?: string;
  payload: unknown;
  timestamp: string;
}

const emitter = new EventEmitter();
emitter.setMaxListeners(200);

export function emitOrgEvent(
  orgId: string,
  type: OrgRealtimeEvent["type"],
  payload: unknown,
  actorId?: string
): void {
  const event: OrgRealtimeEvent = {
    type,
    orgId,
    actorId,
    payload,
    timestamp: new Date().toISOString(),
  };
  emitter.emit(`org:${orgId}`, event);
}

export function subscribeOrg(
  orgId: string,
  listener: (event: OrgRealtimeEvent) => void
): () => void {
  const channel = `org:${orgId}`;
  emitter.on(channel, listener);
  return () => {
    emitter.off(channel, listener);
  };
}
