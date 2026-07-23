import { Purchase, Category } from "./types.js";

/**
 * アプリペイ等の購入履歴取得APIのクライアント。
 *
 * ⚠️ 実際のエンドポイントURL・認証方式・レスポンス形式が共有されたら、このファイル
 * （特に fetchUrl の組み立てと mapToPurchases）を実仕様に合わせて書き換えてください。
 * 現状は「環境変数が設定されていれば実APIを叩きに行く」という土台だけを用意した状態です。
 */

interface Credentials {
  baseUrl: string;
  apiKey: string;
}

function getCredentials(): Credentials | null {
  const baseUrl = process.env.PURCHASE_API_BASE_URL;
  const apiKey = process.env.PURCHASE_API_KEY;
  if (!baseUrl || !apiKey) return null;
  return { baseUrl, apiKey };
}

export function hasPurchaseApiCredentials(): boolean {
  return getCredentials() !== null;
}

interface RawPurchase {
  id: string;
  app_name: string;
  item_name: string;
  category?: string;
  amount: number;
  purchased_at: string;
}

function mapCategory(raw?: string): Category {
  const known: Category[] = ["ゲーム課金", "サブスクリプション", "電子書籍", "音楽・動画配信", "学習・自己投資", "その他"];
  return (known.find((c) => c === raw) ?? "その他") as Category;
}

function mapToPurchases(raw: RawPurchase[]): Purchase[] {
  return raw.map((r) => ({
    purchaseId: r.id,
    appName: r.app_name,
    itemName: r.item_name,
    category: mapCategory(r.category),
    amount: r.amount,
    purchasedAt: r.purchased_at,
  }));
}

export async function fetchPurchasesFromApi(): Promise<Purchase[] | null> {
  const credentials = getCredentials();
  if (!credentials) return null;

  try {
    // TODO: 実際のパス・クエリパラメータに合わせて修正する
    const res = await fetch(`${credentials.baseUrl}/v1/purchases`, {
      headers: {
        Authorization: `Bearer ${credentials.apiKey}`,
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      console.error(`[purchaseClient] APIエラー: status=${res.status}`);
      return null;
    }

    const json = (await res.json()) as { purchases?: RawPurchase[]; data?: RawPurchase[] } | RawPurchase[];
    const rawPurchases: RawPurchase[] = Array.isArray(json) ? json : json.purchases ?? json.data ?? [];
    return mapToPurchases(rawPurchases);
  } catch (error) {
    console.error("[purchaseClient] 実APIの呼び出しに失敗しました。モックデータにフォールバックします。", error);
    return null;
  }
}
