import { Request, Response } from "express";
import { pushServices } from "../services/push.service";

const pushControllers = {
  getPublicKey: (_req: Request, res: Response) => {
    const publicKey = pushServices.getPublicKey();
    if (!publicKey) {
      return res
        .status(503)
        .json({ message: "Las notificaciones push no están configuradas" });
    }
    res.status(200).json({ publicKey });
  },

  subscribe: async (req: Request, res: Response) => {
    const { endpoint, keys } = req.body ?? {};
    if (!endpoint || !keys?.p256dh || !keys?.auth) {
      return res.status(400).json({ message: "Suscripción inválida" });
    }
    if (!req.user) {
      return res.status(401).json({ message: "Usuario no autenticado" });
    }

    await pushServices.saveSubscription(req.user.id, { endpoint, keys });
    res.status(201).json({ message: "Suscripción guardada" });
  },

  sendTest: async (_req: Request, res: Response) => {
    await pushServices.notifyAll({
      title: "Notificación de prueba",
      body: "Si ves esto, las notificaciones push funcionan 🎉",
      url: "/orders",
    });
    res.status(200).json({ message: "Notificación enviada" });
  },

  unsubscribe: async (req: Request, res: Response) => {
    const { endpoint } = req.body ?? {};
    if (!endpoint) {
      return res.status(400).json({ message: "endpoint es requerido" });
    }

    await pushServices.removeSubscription(endpoint);
    res.status(200).json({ message: "Suscripción eliminada" });
  },
};

export { pushControllers };
