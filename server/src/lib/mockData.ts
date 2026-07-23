import { Purchase, Category } from "./types.js";

/**
 * 本来はアプリペイ等の「購入履歴取得API」から取得するデータ。
 * このリポジトリではAPIキーがない状態でも異常検知の動きを確認できるよう、
 * 通常パターンの購入データに加えて、意図的な異常データをいくつか混ぜて生成する。
 */

interface ItemTemplate {
  appName: string;
  itemName: string;
  category: Category;
  typicalAmount: number;
}

const NORMAL_ITEMS: ItemTemplate[] = [
  { appName: "ゲームA", itemName: "スタミナ回復アイテム", category: "ゲーム課金", typicalAmount: 480 },
  { appName: "ゲームA", itemName: "ガチャチケット10連", category: "ゲーム課金", typicalAmount: 3000 },
  { appName: "電子書籍アプリB", itemName: "単行本1冊", category: "電子書籍", typicalAmount: 660 },
  { appName: "マンガ読み放題プラン", itemName: "月額プラン", category: "サブスクリプション", typicalAmount: 980 },
  { appName: "動画配信サービスC", itemName: "月額プラン", category: "音楽・動画配信", typicalAmount: 1490 },
  { appName: "学習アプリD", itemName: "月額プラン", category: "学習・自己投資", typicalAmount: 1200 },
];

// 「新規カテゴリ」異常デモ用：他の購入では一切登場しないカテゴリ・アプリ
const NEW_CATEGORY_ITEM: ItemTemplate = {
  appName: "占い・診断アプリ",
  itemName: "鑑定チケット",
  category: "その他",
  typicalAmount: 300,
};

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function dateAt(daysAgo: number, hour: number, now: Date): Date {
  const d = new Date(now);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, Math.floor(pseudoRandom(daysAgo * 31 + hour) * 60), 0, 0);
  return d;
}

/** 直近60日分の購入ダミーデータを生成する（意図的な異常を数件含む） */
export function generatePurchases(): Purchase[] {
  const now = new Date();
  const purchases: Purchase[] = [];
  let seed = 1;
  let idx = 0;

  // 通常パターン：直近60日、1日あたり0〜2件、9時〜23時台に発生
  for (let daysAgo = 59; daysAgo >= 1; daysAgo--) {
    const countToday = pseudoRandom(seed++) < 0.35 ? 0 : 1 + Math.floor(pseudoRandom(seed++) * 2);

    for (let i = 0; i < countToday; i++) {
      const item = NORMAL_ITEMS[Math.floor(pseudoRandom(seed++) * NORMAL_ITEMS.length)];
      const hour = 9 + Math.floor(pseudoRandom(seed++) * 14); // 9-22時
      const variance = 0.85 + pseudoRandom(seed++) * 0.3; // ±15%程度のばらつき
      const amount = Math.round((item.typicalAmount * variance) / 10) * 10;

      purchases.push({
        purchaseId: `p_${idx++}`,
        appName: item.appName,
        itemName: item.itemName,
        category: item.category,
        amount,
        purchasedAt: dateAt(daysAgo, hour, now).toISOString(),
      });
    }
  }

  // --- ここから意図的な異常データ ---

  // ① 金額の急増（通常の10倍近いガチャ課金）
  const spikeItem = NORMAL_ITEMS[1];
  purchases.push({
    purchaseId: `p_${idx++}`,
    appName: spikeItem.appName,
    itemName: "ガチャチケット100連",
    category: spikeItem.category,
    amount: 29800,
    purchasedAt: dateAt(3, 21, now).toISOString(),
  });

  // ② 深夜時間帯の購入（通常は日中〜夜にしか購入しないユーザーが深夜3時に購入）
  const nightItem = NORMAL_ITEMS[0];
  purchases.push({
    purchaseId: `p_${idx++}`,
    appName: nightItem.appName,
    itemName: nightItem.itemName,
    category: nightItem.category,
    amount: nightItem.typicalAmount,
    purchasedAt: dateAt(5, 3, now).toISOString(),
  });

  // ③ 初めて使うカテゴリでの購入
  purchases.push({
    purchaseId: `p_${idx++}`,
    appName: NEW_CATEGORY_ITEM.appName,
    itemName: NEW_CATEGORY_ITEM.itemName,
    category: NEW_CATEGORY_ITEM.category,
    amount: NEW_CATEGORY_ITEM.typicalAmount,
    purchasedAt: dateAt(1, 20, now).toISOString(),
  });

  // ④ 金額急増 ＋ 深夜時間帯の複合（最重度想定）
  purchases.push({
    purchaseId: `p_${idx++}`,
    appName: "動画配信サービスC",
    itemName: "年間プレミアムプラン",
    category: "音楽・動画配信",
    amount: 18000,
    purchasedAt: dateAt(7, 2, now).toISOString(),
  });

  return purchases.sort(
    (a, b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime()
  );
}
