import { model, Schema, Types } from "mongoose";

interface PushSubscription {
  user_id: Types.ObjectId;
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

const pushSubscriptionSchema = new Schema<PushSubscription>(
  {
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    endpoint: { type: String, required: true, unique: true },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true },
    },
  },
  { timestamps: true },
);

const PushSubscriptionModel = model<PushSubscription>(
  "PushSubscription",
  pushSubscriptionSchema,
);

export type { PushSubscription };
export { PushSubscriptionModel };
