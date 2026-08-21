'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import styles from './page.module.css';
import { getMenuItem, type MenuItem } from '../../data/menu';

export default function ConfirmPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const item = getMenuItem(params.id);
  const [quantity, setQuantity] = useState(1);

  if (!item) return <p className={styles.loading}>商品が見つかりません。</p>;

  const addToCart = () => {
    // localStorage から既存のカートを取得
    const saved = localStorage.getItem('cart');
    const cart: MenuItem[] = saved ? JSON.parse(saved) : [];
    // 同じ商品を quantity 回だけ追加
    const updated = [
      ...cart,
      ...Array.from({ length: quantity }, () => item),
    ];
    localStorage.setItem('cart', JSON.stringify(updated));
    router.push('/');  // 完了したらメニュー画面へ戻る
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>注文確認</h1>

      {item.image && (
        <Image
          src={item.image.url}
          alt={item.name}
          width={item.image.width}
          height={item.image.height}
          className={styles.image}
        />
      )}

      <p className={styles.name}>{item.name}</p>
      <p className={styles.price}>{item.price}円</p>
      {item.comment && <p className={styles.comment}>{item.comment}</p>}

      <div className={styles.counter}>
        <button
          className={styles.button}
          onClick={() => setQuantity(q => Math.max(1, q - 1))}
        >
        ー
        </button>
        <span className={styles.qty}>{quantity}</span>
        <button
          className={styles.button}
          onClick={() => setQuantity(q => q + 1)}
        >
        ＋
        </button>
      </div>

      <div className={styles.actions}>
        <button
          className={styles.cancel}
          onClick={() => router.back()}
        >
          キャンセル
        </button>
        <button
          className={styles.confirm}
          onClick={addToCart}
        >
          カートに追加
        </button>
      </div>
    </div>
  );
}
