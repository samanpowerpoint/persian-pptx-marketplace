/**
 * Every BullMQ queue this platform uses, named once, here.
 *
 * Phase 0 implements only `HEARTBEAT` (operational liveness signal).
 * Phase 1 will add the upload-processing pipeline queues described in
 * SRS §3.1 (pptx-preview, thumbnail, webp, metadata-extract,
 * search-index) and Phase 2 the commerce queues (watermark, invoice,
 * email) — each added here alongside its processor in the same PR,
 * never declared ahead of the processor that implements it.
 */
export const QUEUE_NAMES = {
  HEARTBEAT: "heartbeat",
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];
