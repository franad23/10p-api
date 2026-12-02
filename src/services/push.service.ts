import { setVapidDetails, sendNotification } from "web-push";
import { PushSubscriptionModel } from "../models/pushSubscription.model";

const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
const vapidSubject = process.env.VAPID_SUBJECT ?? "mailto:admin@example.com";

if (vapidPublicKey && vapidPrivateKey) {
  setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
}

const pushServices = {
  getPublicKey: () => vapidPublicKey,

  saveSubscription: async (
    userId: string,
    subscription: { endpoint: string; keys: { p256dh: string; auth: string } },
  ) => {
    await PushSubscriptionModel.findOneAndUpdate(
      { endpoint: subscription.endpoint },
      {
        user_id: userId,
        endpoint: subscription.endpoint,
        keys: subscription.keys,
      },
      { upsert: true, new: true },
    );
  },

  removeSubscription: async (endpoint: string) => {
    await PushSubscriptionModel.deleteOne({ endpoint });
  },

  notifyAll: async (payload: { title: string; body: string; url?: string }) => {
    const subscriptions = await PushSubscriptionModel.find();
    console.log(`[push] enviando a ${subscriptions.length} suscripción(es)`);

    await Promise.all(
      subscriptions.map(async (subscription) => {
        try {
          await sendNotification(
            {
              endpoint: subscription.endpoint,
              keys: subscription.keys,
            },
            JSON.stringify(payload),
          );
          console.log(`[push] OK -> ${subscription.endpoint}`);
        } catch (error: unknown) {
          const statusCode = (error as { statusCode?: number }).statusCode;
          console.error(`[push] ERROR (${statusCode}) -> ${subscription.endpoint}`, error);
          if (statusCode === 404 || statusCode === 410) {
            await PushSubscriptionModel.deleteOne({ _id: subscription._id });
          }
        }
      }),
    );
  },

  notifyUser: async (
    userId: string,
    payload: { title: string; body: string; url?: string },
  ) => {
    const subscriptions = await PushSubscriptionModel.find({ user_id: userId });

    await Promise.all(
      subscriptions.map(async (subscription) => {
        try {
          await sendNotification(
            {
              endpoint: subscription.endpoint,
              keys: subscription.keys,
            },
            JSON.stringify(payload),
          );
        } catch (error: unknown) {
          const statusCode = (error as { statusCode?: number }).statusCode;
          if (statusCode === 404 || statusCode === 410) {
            await PushSubscriptionModel.deleteOne({ _id: subscription._id });
          }
        }
      }),
    );
  },
};

export { pushServices };
