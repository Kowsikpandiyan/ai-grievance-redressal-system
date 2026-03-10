import { nanoid } from "nanoid";
export function makeTicketId() {
  return "TKT-" + nanoid(8).toUpperCase();
}
