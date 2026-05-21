import { z } from "zod";

export const boardIdParam = z
  .string()
  .describe("Unique identifier (ID) of the board");

export const itemIdParam = z
  .string()
  .describe("Unique identifier (ID) of the item");

export const positionSchema = z
  .object({
    x: z.number().describe("X-axis coordinate, in dp"),
    y: z.number().describe("Y-axis coordinate, in dp"),
  })
  .optional()
  .describe("Position of the item on the board");

export const geometrySchema = z
  .object({
    width: z.number().optional().describe("Width of the item, in dp"),
    height: z.number().optional().describe("Height of the item, in dp"),
    rotation: z
      .number()
      .optional()
      .describe("Rotation angle in degrees, clockwise"),
  })
  .optional()
  .describe("Dimensions of the item");

export const parentSchema = z
  .object({
    id: z.string().describe("ID of the parent frame"),
  })
  .optional()
  .describe("Parent frame to nest this item in");
