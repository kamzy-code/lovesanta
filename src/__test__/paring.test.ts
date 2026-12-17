import { Activity, ActivityStatus, ActivityType } from "@prisma/client";
import { test, expect, vi } from "vitest";
import { matchParticipant } from "~/server/methods";

const db = {
  activity: {
    findFirst: vi.fn().mockResolvedValue({
      id: "1",
      eventId: "8",
      type: "GIFTING" as ActivityType,
      status: "ACTIVE" as ActivityStatus,
      settings: null,
      createdAt: new Date(),
    }),
  },

  match: {
    findMany: vi.fn().mockResolvedValue([]),
    create: vi.fn().mockResolvedValue({
      id: "1",
      activityId: "1",
      giverId: "4",
      receiverId: "9",
    }),
  },

  participant: {
    findMany: vi.fn().mockResolvedValue([
      {
        receivingFrom: [
          {
            id: "2",
            createdAt: new Date(),
            activityId: "1",
            giverId: "4",
            receiverId: "7",
            updatedAt: new Date(),
          },
        ],
        id: "7",
        eventId: "8",
        userId: "9",
        wishlist: "A shirt",
        joinedAt: new Date(),
      },

      {
        receivingFrom: [],
        id: "9",
        eventId: "8",
        userId: "9",
        wishlist: "A shirt",
        joinedAt: new Date(),
      },
    ]),
  },
};

test("generate a match for a participant", async () => {
  const result = await matchParticipant({
    db,
    eventId: "8",
    participant: {
      id: "4",
      eventId: "8",
      userId: "22",
      wishlist: "A shirt",
      joinedAt: new Date(),
    },
  });

  expect(result).toEqual({
    id: "1",
    activityId: "1",
    giverId: "4",
    receiverId: "9",
  });
  expect(db.match.create).toHaveBeenCalledWith({
    data: {
      activityId: "1",
      giverId: "4",
      receiverId: "9",
    },
  });
});
