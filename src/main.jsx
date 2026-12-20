import { h, render } from "preact";
import { useState, useRef } from "preact/hooks";
import {
  Building2,
  ChevronDown,
  Check,
  Download,
  SlidersHorizontal,
  Search,
  Truck,
  X,
  FileText,
} from "lucide";
import "@fontsource-variable/inter";
import "./styles.css";
import order from "./order.json" with { type: "json" };
import { scenarios, stages, snapshot, money } from "./model";

function Icon({ shape, size = 18 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      {shape.map(([tag, props]) => h(tag, props))}
    </svg>
  );
}

function Header() {
  const dialog = useRef(null);
  const { payer } = order;
  return (
    <header>
      <div class="wrap bar">
        <div class="brand">
          <img src="./mark.svg" width="32" alt="" />
          Снабика
        </div>
        <span class="subtitle">Кабинет покупателя</span>
        <button
          class="company"
          onClick={() => dialog.current.showModal()}
          aria-haspopup="dialog"
        >
          <i>
            <Icon shape={Building2} />
          </i>
          <span>{payer.name}</span>
          <Icon shape={ChevronDown} size={16} />
        </button>
        <dialog
          ref={dialog}
          aria-labelledby="payer"
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current.close();
          }}
        >
          <div class="details">
            <div class="row">
              <h2 id="payer">Реквизиты плательщика</h2>
              <button
                aria-label="Закрыть"
                onClick={() => dialog.current.close()}
              >
                <Icon shape={X} />
              </button>
            </div>
            <h3>{payer.name}</h3>
            <dl>
              {Object.entries({
                ИНН: payer.inn,
                КПП: payer.kpp,
                Адрес: payer.address,
                "Эл. почта": payer.email,
              }).map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <small>{payer.note}</small>
          </div>
        </dialog>
      </div>
    </header>
  );
}

function Progress({ scenario }) {
  const { step, title, message } = scenario;
  return (
    <section class="progress">
      <div class="caption">Статус заявки</div>
      <h2>{title}</h2>
      <p>{message}</p>
      <ol>
        {stages.map((name, index) => (
          <li
            key={name}
            aria-current={index === step ? "step" : undefined}
            class={index < step ? "done" : index === step ? "current" : ""}
          >
            <b>{index < step ? <Icon shape={Check} size={16} /> : index + 1}</b>
            {name}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Invoice({ data: { total, count, payment }, step }) {
  const paid = payment === "paid";
  return (
    <section class="invoice">
      <div class="row">
        <div class="caption">
          <Icon shape={FileText} />
          Счёт
        </div>
        <span class={"badge " + (paid ? "green" : "")}>
          {!step ? "Не выставлен" : paid ? "Оплачен" : "Не оплачен"}
        </span>
      </div>
      <strong>{money(total)}</strong>
      <p>
        {!step
          ? "Сумма появится после подбора товаров."
          : step === 1
            ? "За 9 позиций. Сумма может измениться после подбора оставшегося товара."
            : "В счёт включено позиций: " +
              count +
              " из " +
              order.items.length +
              "."}
      </p>
      {step ? (
        <a
          class="download"
          href={"./" + order.invoice.filename}
          download={order.invoice.filename}
        >
          <Icon shape={Download} />
          Скачать счёт <span>PDF</span>
        </a>
      ) : (
        <button disabled class="download">
          Счёт ещё не готов
        </button>
      )}
    </section>
  );
}

function App() {
  const [index, setIndex] = useState(1);
  const scenario = scenarios[index];
  const data = snapshot(scenario);
  return (
    <>
      <Header />
      <main class="wrap">
        <div class="row heading">
          <h1>Заявка № {order.number}</h1>
          <label class="scenario">
            <Icon shape={SlidersHorizontal} size={16} />
            Демо <span>{stages[scenario.step]}</span>
            <Icon shape={ChevronDown} size={16} />
            <select
              aria-label="Демо-сценарий"
              value={index}
              onChange={(e) => setIndex(Number(e.target.value))}
            >
              {scenarios.map(({ title, step }) => (
                <option key={step} value={step}>
                  {title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div class="summary" aria-live="polite">
          <Progress scenario={scenario} />
          <Invoice data={data} step={scenario.step} />
        </div>
        <Products key={index} data={data} step={scenario.step} />
        <footer>
          {order.invoice.note} · № {order.invoice.number}
        </footer>
      </main>
    </>
  );
}

function Products({ data: { count, items, total }, step }) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const tabs = [
    ["all", "Все", items.length],
    ["matched", "Подобраны", count],
    step < 2
      ? ["pending", "В подборе", items.length - count]
      : ["unavailable", "Недоступны", items.length - count],
  ];
  const term = query.trim().toLowerCase();
  const visible = items.filter(
    (item) =>
      (filter === "all" || filter === item.status) &&
      [item.clientName, item.supplierName, item.supplierSku].some((text) =>
        text?.toLowerCase().includes(term),
      ),
  );
  return (
    <section class="products">
      <div class="tools">
        <h2>Позиции заявки</h2>
        <div class="tabs">
          {tabs.map(([value, name, n]) => (
            <button
              key={value}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {name} <span>{n}</span>
            </button>
          ))}
        </div>
        <label class="search">
          <Icon shape={Search} />
          <input
            type="search"
            placeholder="Поиск по товарам"
            aria-label="Поиск по названию или артикулу"
            value={query}
            onInput={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <table aria-label="Позиции заявки">
        <thead>
          <tr>
            {[
              "№",
              "Ваша заявка",
              "Предложение поставщика",
              "Кол-во",
              "Цена за ед.",
              "Сумма",
              "Отгрузка",
            ].map((name) => (
              <th key={name}>{name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((item) => (
            <Product key={item.id} item={item} step={step} />
          ))}
        </tbody>
      </table>
      {!visible.length && (
        <div class="empty">
          Нет подходящих позиций
          <button
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
          >
            Сбросить фильтры
          </button>
        </div>
      )}
      {total != null && (
        <div class="total">
          Итого по заявке за {count} позиций <strong>{money(total)}</strong>
        </div>
      )}
    </section>
  );
}

function Product({ item, step }) {
  const matched = item.status === "matched";
  const pending = item.status === "pending";
  return (
    <tr>
      <td>{item.id}</td>
      <td data-label="Ваша заявка">{item.clientName}</td>
      <td data-label="Предложение поставщика">
        {matched ? (
          <>
            {item.supplierName}
            <small>{item.supplierSku}</small>
          </>
        ) : (
          <>
            <span class={"badge " + (pending ? "" : "gray")}>
              {pending ? "В подборе" : "Недоступно"}
            </span>
            <small>
              {pending ? "Цена пока неизвестна" : "В счёт не входит"}
            </small>
          </>
        )}
      </td>
      <td data-label="Кол-во">
        {item.quantity} {item.unit}
      </td>
      <td data-label="Цена за ед.">{money(item.unitPriceKopecks)}</td>
      <td data-label="Сумма">{money(item.lineTotalKopecks)}</td>
      <td data-label="Отгрузка">
        {matched ? (
          <div class="shipping">
            <Icon shape={Truck} size={16} />
            <div>
              {step === 4
                ? "Отгружено"
                : item.shippingEta
                    ?.replace("-", "–")
                    .replace(" после оплаты", "") || "Уточняется"}
              {item.shippingEta && step !== 4 && <small>после оплаты</small>}
            </div>
          </div>
        ) : (
          "—"
        )}
      </td>
    </tr>
  );
}
render(<App />, document.querySelector("#app"));
