"use client";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { menuItems, type Category, type MenuItem } from "./data/menu";
import s from "./page.module.css";

type Cart = Record<string, number>;
const categories = [
  "すべて",
  "クロワッサン",
  "菓子パン",
  "食事パン",
  "サンド",
] as const;
const slots = [
  "10:00–10:30",
  "11:00–11:30",
  "12:00–12:30",
  "14:00–14:30",
  "16:00–16:30",
  "18:00–18:30",
];
const today = () => new Date().toISOString().slice(0, 10);

export default function Page() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"すべて" | Category>("すべて");
  const [eggFree, setEggFree] = useState(false);
  const [cart, setCart] = useState<Cart>({});
  const [cartReady, setCartReady] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [giftItems, setGiftItems] = useState<string[]>([]);
  const [giftMessage, setGiftMessage] = useState("");
  const [pickup, setPickup] = useState(slots[1]);
  const [pickupDate, setPickupDate] = useState(today);
  const [payment, setPayment] = useState<"online" | "pickup">("pickup");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [card, setCard] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [coupon, setCoupon] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [orderNumber] = useState(
    () => `LU-${Math.floor(1000 + Math.random() * 9000)}`,
  );
  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem("lune-cart") || "{}"));
    } finally {
      setCartReady(true);
    }
  }, []);
  useEffect(() => {
    if (cartReady) localStorage.setItem("lune-cart", JSON.stringify(cart));
  }, [cart, cartReady]);
  const shown = useMemo(() => {
    const word = query.trim().toLowerCase();
    return menuItems.filter(
      (item) =>
        (category === "すべて" || item.category === category) &&
        (!eggFree || item.tags.includes("卵不使用")) &&
        `${item.name} ${item.category} ${item.tags.join(" ")}`
          .toLowerCase()
          .includes(word),
    );
  }, [query, category, eggFree]);
  const changeQty = (id: string, n: number) =>
    setCart((old) => ({ ...old, [id]: Math.max(0, (old[id] || 0) + n) }));
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const breadTotal = menuItems.reduce(
    (sum, item) => sum + item.price * (cart[item.id] || 0),
    0,
  );
  const giftPrice = giftItems.length
    ? giftItems.reduce(
        (sum, id) => sum + (menuItems.find((x) => x.id === id)?.price || 0),
        350,
      )
    : 0;
  const subtotal = breadTotal + giftPrice;
  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal - discount;
  const toggleGift = (id: string) =>
    setGiftItems((old) =>
      old.includes(id)
        ? old.filter((x) => x !== id)
        : old.length < 6
          ? [...old, id]
          : old,
    );
  const cancelAll = () => {
    setCart({});
    setGiftItems([]);
    setCouponApplied(false);
  };
  const downloadReminder = () => {
    const [start, end] = pickup.split("–");
    const compact = pickupDate.replaceAll("-", "");
    const asTime = (value: string) => value.replace(":", "") + "00";
    const calendar = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "BEGIN:VEVENT",
      `DTSTART:${compact}T${asTime(start)}`,
      `DTEND:${compact}T${asTime(end)}`,
      "SUMMARY:LUNE BAKERY パン受け取り",
      "DESCRIPTION:受取カウンターで注文番号を提示してください。",
      "LOCATION:LUNE BAKERY",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(
      new Blob([calendar], { type: "text/calendar" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "lune-pickup.ics";
    link.click();
    URL.revokeObjectURL(url);
  };
  const downloadReceipt = () => {
    const lines = menuItems
      .filter((item) => cart[item.id])
      .map(
        (item) =>
          `${item.name} × ${cart[item.id]}  ¥${item.price * cart[item.id]}`,
      );
    if (giftItems.length)
      lines.push(`ギフトボックス（${giftItems.length}個）  ¥${giftPrice}`);
    const receipt = [
      `LUNE BAKERY RECEIPT`,
      `注文番号: ${orderNumber}`,
      `受取: ${pickupDate} ${pickup}`,
      "",
      ...lines,
      "",
      `小計: ¥${subtotal}`,
      `割引: -¥${discount}`,
      `合計: ¥${total}`,
      payment === "online" ? "カード決済済み" : "店頭でお支払い",
    ].join("\n");
    const url = URL.createObjectURL(
      new Blob([receipt], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `LUNE-${orderNumber}-receipt.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };
  const confirm = () => {
    if (!pickupDate) return setError("受取日を選んでください。");
    if (!count && !giftItems.length)
      return setError("パンまたはギフトボックスを選んでください。");
    if (giftItems.length > 0 && giftItems.length < 3)
      return setError("ギフトボックスにはパンを3個以上選んでください。");
    if (!name.trim() || !/^0\d{9,10}$/.test(phone.replace(/-/g, "")))
      return setError("お名前と正しい電話番号を入力してください。");
    if (payment === "online" && card.replace(/\s/g, "").length < 12)
      return setError("カード番号を入力してください。");
    setError("");
    setDone(true);
  };
  if (done)
    return (
      <main className={s.complete}>
        <span>✓</span>
        <small>PICKUP ORDER</small>
        <h1>ご注文ありがとうございます</h1>
        <p className={s.orderNo}>
          受取番号 <b>{orderNumber}</b>
        </p>
        <div>
          <p>受取時間</p>
          <strong>
            {pickupDate} · {pickup}
          </strong>
          <p>{payment === "online" ? "カード決済済み" : "店頭でお支払い"}</p>
        </div>
        <p>店内飲食はありません。受取カウンターで番号をお見せください。</p>
        <button className={s.reminder} onClick={downloadReminder}>
          カレンダーに受取予定を保存
        </button>
        <button className={s.receipt} onClick={downloadReceipt}>
          領収書をダウンロード
        </button>
        <button onClick={() => location.reload()}>新しい注文</button>
      </main>
    );
  return (
    <>
      <header className={s.hero}>
        <div>
          <small>ORDER ONLINE · PICK UP FRESH</small>
          <h1>LUNE BAKERY</h1>
          <p>焼きたてを、待たずに受け取る。</p>
          <b>テイクアウト専門 · 店内飲食はありません</b>
        </div>
      </header>
      <main className={s.main}>
        <section className={s.tools}>
          <label className={s.search}>
            ⌕
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="パンの名前で検索"
            />
            {query && <button onClick={() => setQuery("")}>×</button>}
          </label>
          <div className={s.categories}>
            {categories.map((x) => (
              <button
                key={x}
                className={category === x ? s.active : ""}
                onClick={() => setCategory(x)}
              >
                {x}
              </button>
            ))}
          </div>
          <label className={s.switch}>
            <input
              type="checkbox"
              checked={eggFree}
              onChange={(e) => setEggFree(e.target.checked)}
            />{" "}
            卵不使用だけ表示
          </label>
        </section>
        <section className={s.heading}>
          <div>
            <small>FRESH MENU</small>
            <h2>本日のパン</h2>
          </div>
          <p>{shown.length}種類</p>
        </section>
        <div className={s.grid}>
          {shown.map((item) => (
            <Card
              key={item.id}
              item={item}
              qty={cart[item.id] || 0}
              change={changeQty}
            />
          ))}
        </div>
        {!shown.length && (
          <p className={s.empty}>条件に合うパンがありません。</p>
        )}
        <section className={s.gift}>
          <div>
            <small>MAKE IT SPECIAL</small>
            <h2>選べるギフトボックス</h2>
            <p>
              好きなパンを3〜6個選び、メッセージを添えられます。箱・リボン代
              ¥350
            </p>
          </div>
          <button onClick={() => setGiftOpen(!giftOpen)}>
            {giftOpen ? "閉じる" : "ギフトを作る"}
          </button>
          {giftOpen && (
            <div className={s.giftBuilder}>
              <p>
                <b>{giftItems.length}/6個 選択中</b>
              </p>
              <div>
                {menuItems.map((item) => (
                  <label
                    key={item.id}
                    className={
                      giftItems.includes(item.id) ? s.selectedGift : ""
                    }
                  >
                    <input
                      type="checkbox"
                      checked={giftItems.includes(item.id)}
                      onChange={() => toggleGift(item.id)}
                      disabled={
                        !giftItems.includes(item.id) && giftItems.length >= 6
                      }
                    />
                    {item.name}
                    <small>¥{item.price}</small>
                  </label>
                ))}
              </div>
              <input
                maxLength={40}
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                placeholder="ギフトメッセージ（任意）"
              />
            </div>
          )}
        </section>
        <section className={s.order}>
          <div className={s.form}>
            <small>QUICK PICKUP</small>
            <h2>受け取り情報</h2>
            <label>
              <b>1. 受取日</b>
              <input
                type="date"
                min={today()}
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
              />
            </label>
            <label>
              <b>2. 受取時間</b>
              <select
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
              >
                {slots.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <em>時間を選ぶだけ。待たずに受け取れます。</em>
            </label>
            <div className={s.payment}>
              <b>3. お支払い</b>
              <button
                className={payment === "pickup" ? s.chosen : ""}
                onClick={() => setPayment("pickup")}
              >
                受取時に支払う<small>現金・カード・電子マネー</small>
              </button>
              <button
                className={payment === "online" ? s.chosen : ""}
                onClick={() => setPayment("online")}
              >
                今すぐカード決済<small>受け取りがもっとスムーズ</small>
              </button>
            </div>
            {payment === "online" && (
              <label>
                <b>カード番号</b>
                <input
                  inputMode="numeric"
                  value={card}
                  onChange={(e) =>
                    setCard(e.target.value.replace(/[^0-9 ]/g, ""))
                  }
                  placeholder="1234 5678 9012 3456"
                />
                <em>デモのため実際の決済は行われません。</em>
              </label>
            )}
            <div className={s.customer}>
              <label>
                <b>4. お名前</b>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="受取人のお名前"
                />
              </label>
              <label>
                <b>電話番号</b>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="090-1234-5678"
                />
              </label>
            </div>
            <label>
              <b>5. お店へのメモ（任意）</b>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="紙袋を分けてください、など"
                maxLength={80}
              />
            </label>
          </div>
          <aside>
            <small>ORDER SUMMARY</small>
            <h2>注文内容</h2>
            <div className={s.summaryList}>
              {menuItems
                .filter((x) => cart[x.id])
                .map((x) => (
                  <div className={s.summaryItem} key={x.id}>
                    <span>
                      <b>{x.name}</b>
                      <small>¥{x.price * cart[x.id]}</small>
                    </span>
                    <div>
                      <button onClick={() => changeQty(x.id, -1)}>−</button>
                      <b>{cart[x.id]}</b>
                      <button onClick={() => changeQty(x.id, 1)}>＋</button>
                    </div>
                    <button
                      className={s.cancelItem}
                      onClick={() => setCart((old) => ({ ...old, [x.id]: 0 }))}
                    >
                      取消
                    </button>
                  </div>
                ))}
              {giftItems.length > 0 && (
                <div className={s.summaryItem}>
                  <span>
                    <b>ギフトボックス（{giftItems.length}個）</b>
                    <small>¥{giftPrice}</small>
                  </span>
                  <button
                    className={s.cancelItem}
                    onClick={() => setGiftItems([])}
                  >
                    取消
                  </button>
                </div>
              )}
            </div>
            {!count && !giftItems.length && (
              <p className={s.muted}>商品を選ぶとここに表示されます。</p>
            )}
            <p className={s.pickupLine}>
              受取{" "}
              <b>
                {pickupDate} · {pickup}
              </b>
            </p>
            <div className={s.coupon}>
              <input
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="クーポンコード"
              />
              <button
                onClick={() =>
                  setCouponApplied(coupon.trim().toUpperCase() === "LUNE10")
                }
              >
                適用
              </button>
            </div>
            {coupon && !couponApplied && (
              <small className={s.couponHint}>ヒント：LUNE10</small>
            )}
            {couponApplied && (
              <p className={s.discount}>10%割引 −¥{discount}</p>
            )}
            <div className={s.total}>
              <span>合計（税込）</span>
              <strong>¥{total.toLocaleString()}</strong>
            </div>
            {error && <p className={s.error}>{error}</p>}
            {!!count || !!giftItems.length ? (
              <button className={s.cancelAll} onClick={cancelAll}>
                注文をすべて取消
              </button>
            ) : null}
            <button className={s.confirm} onClick={confirm}>
              この内容で注文する
            </button>
          </aside>
        </section>
      </main>
    </>
  );
}

function Card({
  item,
  qty,
  change,
}: {
  item: MenuItem;
  qty: number;
  change: (id: string, n: number) => void;
}) {
  return (
    <article className={s.card}>
      <Image src={item.image.url} alt={item.name} width={1536} height={1024} />
      <div>
        <span>{item.tags[0]}</span>
        <small>{item.category}</small>
        <h3>{item.name}</h3>
        <p>{item.comment}</p>
        <footer>
          <b>¥{item.price}</b>
          <div>
            <button onClick={() => change(item.id, -1)} disabled={!qty}>
              −
            </button>
            <strong>{qty}</strong>
            <button onClick={() => change(item.id, 1)}>＋</button>
          </div>
        </footer>
      </div>
    </article>
  );
}
