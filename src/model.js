import order from "./order.json" with { type: "json" };

export const stages = [
  "Принята",
  "Подбор товаров",
  "Предложение готово",
  "К отгрузке",
  "Отгружена",
];
export const scenarios = [
  {
    step: 0,
    title: "Заявка принята",
    message:
      "Проверяем список товаров. Скоро начнём подбор у поставщиков. От вас пока ничего не требуется.",
  },
  {
    step: 1,
    title: "Подбираем товары",
    message:
      "Подобрано 9 из 10 позиций. Уточняем наличие тройника DN160/110. Дождитесь завершения подбора.",
  },
  {
    step: 2,
    title: "Предложение готово",
    message:
      "Тройник DN160/110 недоступен. Проверьте предложение на 9 позиций. Если оно подходит, следующий шаг — оплата счёта.",
  },
  {
    step: 3,
    title: "Готовим к отгрузке",
    paid: true,
    message:
      "Оплату получили. Комплектуем 9 позиций на складе. Дождитесь подтверждения отгрузки.",
  },
  {
    step: 4,
    title: "Товары отгружены",
    paid: true,
    message:
      "Передали перевозчику все 9 позиций из счёта. При получении сверьте товары с предложением.",
  },
];
export function snapshot({ step, paid }) {
  const items = order.items.map((item) => {
    if (step === 0)
      return {
        id: item.id,
        clientName: item.clientName,
        quantity: item.quantity,
        unit: item.unit,
        status: "pending",
      };
    if (step >= 2 && item.status === "pending")
      return { ...item, status: "unavailable" };
    return item;
  });
  const matched = items.filter((item) => item.status === "matched");
  const total = matched.length
    ? matched.reduce(
        (sum, item) => sum + item.quantity * item.unitPriceKopecks,
        0,
      )
    : null;
  return {
    items,
    total,
    count: matched.length,
    payment: paid ? "paid" : order.paymentStatus,
  };
}
const format = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: order.currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
export function money(value) {
  return value == null ? "—" : format.format(value / 100);
}
