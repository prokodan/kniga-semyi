// 2А (#1910): поле delivery в теле ручек оплаты и подарка. Здесь — только форма и потолок длины; что заполнено — checkDelivery.
import { z } from "zod";

const text = z.string().max(2_000).optional();
export const DeliveryInput = z.object({ name: text, phone: text, address: text }).optional();
